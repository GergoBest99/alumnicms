document.addEventListener("DOMContentLoaded", async function() {
    if (!await isLoggedIn()) {
        redirectTo("/loginPage/loginPage.html");
        return;
    }
    
    const urlParams = new URLSearchParams(window.location.search);
    const userId = urlParams.get("id");
    
    if (!userId) {
        alert("Nincs megadva felhasználói azonosító!");
        redirectTo("/adatTable/adatTable.html")
        return;
    }
    
    await fetchUserProfile(userId);
    
    document.getElementById("backBtn").addEventListener("click", () => {
        window.location.href = "../adatTable/adatTable.html";
    });

    // adatok kijelölésének törlése, ha kikattintasz
    document.addEventListener("mousedown", (e) => {
        if (!e.target.closest(".detailRow > span:last-child")) {
            window.getSelection().removeAllRanges();
        }
    });
});

// Lekéri az összes felhasználót a szerver api-on keresztül és megkeresi a kért felhasználót
async function fetchUserProfile(id) {
    const response = await apiGet("/api/get/felhasznalok");
    
    if (response.ok && response.data.rows) {
        const user = response.data.rows.find(u => String(u.Id) === String(id));

        if (user) {
            renderUserData(user);
        } else {
            alert("A felhasználó nem található az adatbázisban!");
            redirectTo("/adatTable/adatTable.html")
        }
    } else {
        console.error("Hiba történt a felhasználói adatok lekérése közben.");
    }
}

// Megjeleníti a felhasználó adatait a html felületen, figyelembe véve a privatadatok tábla publikus/rejtett jelzőit.
function renderUserData(user) {
    const fullName = `${user.Vezeteknev || ''} ${user.Keresztnev || ''}`;

    // Kezdőbetűk generálása a profilképhez
    const v = user.Vezeteknev ? user.Vezeteknev[0] : "";
    const k = user.Keresztnev ? user.Keresztnev[0] : "";
    
    document.getElementById("profileAvatar").textContent = (v + k).toUpperCase();
    document.getElementById("profileName").textContent = fullName;
    document.getElementById("profileRole").textContent = user.Szerepkor === 'tanar' ? 'Tanár' : 'Diák';
    
    const emailElem = document.getElementById("profileEmail");
    if (user.EmailPublikus === 1 && user.Email) {
        emailElem.textContent = user.Email;
        emailElem.style.color = "";
    } else {
        emailElem.textContent = "Privát adat";
        emailElem.style.color = "#94a3b8";
    }
    
    const phoneElem = document.getElementById("profilePhone");
    if (user.TelefonszamPublikus === 1 && user.Telefonszam) {
        phoneElem.textContent = `06 ${user.Telefonszam}`;
        phoneElem.style.color = "";
    } else {
        phoneElem.textContent = "Privát adat";
        phoneElem.style.color = "#94a3b8";
    }
    
    document.getElementById("profileSzak").textContent = user.SzakNev || '-';
    document.getElementById("profileVegzes").textContent = user.VegzesEve || '-';
    
    let szuletesiIdo = "-";
    if (user.SzuletesiIdo) {
        szuletesiIdo = user.SzuletesiIdo.split("T")[0];
    }
    document.getElementById("profileSzuletes").textContent = szuletesiIdo;
    
    const iranyitoszamElem = document.getElementById("profileIranyitoszam");
    if (user.IranyitoszamPublikus === 1 && user.Iranyitoszam) {
        iranyitoszamElem.textContent = user.Iranyitoszam;
        iranyitoszamElem.style.color = "";
    } else {
        iranyitoszamElem.textContent = "Privát adat";
        iranyitoszamElem.style.color = "#94a3b8";
    }
    
    const varosElem = document.getElementById("profileVaros");
    if (user.VarosPublikus === 1 && user.Varos) {
        varosElem.textContent = user.Varos;
        varosElem.style.color = "";
    } else {
        varosElem.textContent = "Privát adat";
        varosElem.style.color = "#94a3b8";
    }
    
    const lakcimElem = document.getElementById("profileLakcim");

    if (user.LakcimPublikus === 1 && user.Lakcim) {
        lakcimElem.textContent = user.Lakcim;
        lakcimElem.style.color = "";
    } else {
        lakcimElem.textContent = "Privát adat";
        lakcimElem.style.color = "#94a3b8";
    }
    
    document.getElementById("profileOrszag").textContent = user.Orszag || '-';
}