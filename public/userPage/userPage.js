document.addEventListener("DOMContentLoaded", async function() {
    if (!await isLoggedIn()) {
        redirectToLogin();
        return;
    }
    
    const urlParams = new URLSearchParams(window.location.search);
    const userId = urlParams.get("id");
    
    if (!userId) {
        alert("Nincs megadva felhasználói azonosító!");
        window.location.href = "adatTable.html";
        return;
    }
    
    fetchUserProfile(userId);
    
    document.getElementById("backBtn").addEventListener("click", () => {
        window.location.href = "../adatTable/adatTable.html";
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
            window.location.href = "../adatTable/adatTable.html";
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
    const initials = (v + k).toUpperCase();
    
    document.getElementById("profileAvatar").textContent = initials;
    document.getElementById("profileName").textContent = fullName;
    document.getElementById("profileRole").textContent = user.Szerepkor === 'tanar' ? 'Tanár' : 'Diák';
    
    const emailElem = document.getElementById("profileEmail");
    if (user.EmailPublikus === 1 && user.Email) {
        emailElem.textContent = user.Email;
        emailElem.style.color = "";
    } else {
        emailElem.textContent = "-";
        emailElem.style.color = "";
    }
    
    const phoneElem = document.getElementById("profilePhone");
    if (user.TelefonszamPublikus === 1 && user.Telefonszam) {
        phoneElem.textContent = `06 ${user.Telefonszam}`;
        phoneElem.style.color = "";
    } else {
        phoneElem.textContent = "-";
        phoneElem.style.color = "";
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
        iranyitoszamElem.textContent = "-";
        iranyitoszamElem.style.color = "";
    }
    
    const varosElem = document.getElementById("profileVaros");
    if (user.VarosPublikus === 1 && user.Varos) {
        varosElem.textContent = user.Varos;
        varosElem.style.color = "";
    } else {
        varosElem.textContent = "-";
        varosElem.style.color = "";
    }
    
    const lakcimElem = document.getElementById("profileLakcim");

    if (user.LakcimPublikus === 1 && user.Lakcim) {
        lakcimElem.textContent = user.Lakcim;
        lakcimElem.style.color = "";
    } else {
        lakcimElem.textContent = "-";
        lakcimElem.style.color = "";
    }
    
    document.getElementById("profileOrszag").textContent = user.Orszag || '-';
}