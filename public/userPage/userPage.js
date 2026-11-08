document.addEventListener("DOMContentLoaded", () => {
    // URL-ben szereplő id beolvasása
    const urlParams = new URLSearchParams(window.location.search);
    const userId = urlParams.get("id");

    // Ha az id hiányzik hibaüzenet és visszadobjuk a táblázathoz
    if (!userId) {
        alert("Nincs megadva felhasználói azonosító!");
        window.location.href = "adatTable.html";
        return;
    }

    // Adatok lekérése a megadott id alapján
    fetchUserProfile(userId);

    // Vissza gomb eseménykezelőjének beállítása
    document.getElementById("backBtn").addEventListener("click", () => {
        window.location.href = "../adatTable/adatTable.html";
    });
});

// Lekéri az összes felhasználót a szerver api-n keresztül és megkeresi a kért felhasználót
async function fetchUserProfile(id) {
    // api hívás a szerver felé
    const response = await apiGet("/api/get/felhasznalok");

    // Ellenőrizzük, hogy sikeres a válasz
    if (response.ok && response.data.rows) {
        // Keresés a tömbben id alapján
        const user = response.data.rows.find(u => String(u.Id) === String(id));

        if (user) {
            renderUserData(user);
        } else {
            // Ha nincs ilyen id figyelmeztet és visszaléptet
            alert("A felhasználó nem található az adatbázisban!");
            window.location.href = "../adatTable/adatTable.html";
        }
    } else {
        console.error("Hiba történt a felhasználói adatok lekérése közben.");
    }
}

//Megjeleníti a felhasználó adatait a html felületen, figyelembe véve a privatadatok tábla publikus/rejtett jelzőit (0 vagy 1).
function renderUserData(user) {
    // Teljes név összeállítása a vezetéknévből és keresztnévből
    const fullName = `${user.Vezeteknev || ''} ${user.Keresztnev || ''}`;

    // Kezdőbetűk generálása a profilképhez
    const v = user.Vezeteknev ? user.Vezeteknev[0] : "";
    const k = user.Keresztnev ? user.Keresztnev[0] : "";
    const initials = (v + k).toUpperCase();

    // Alapvető adatok beillesztése
    document.getElementById("profileAvatar").textContent = initials;
    document.getElementById("profileName").textContent = fullName;
    document.getElementById("profileRole").textContent = user.Szerepkor === 'tanar' ? 'Tanár' : 'Diák';

    // E-mail publikusság vizsgálata (1 = publikus, 0 = rejtett)
    const emailElem = document.getElementById("profileEmail");
    if (user.EmailPublikus === 1 && user.Email) {
        emailElem.textContent = user.Email;
        emailElem.style.color = "";
    } else {
        emailElem.textContent = "-";
        emailElem.style.color = "";
    }

    // Telefonszám publikusság vizsgálata
    const phoneElem = document.getElementById("profilePhone");
    if (user.TelefonszamPublikus === 1 && user.Telefonszam) {
        phoneElem.textContent = `06 ${user.Telefonszam}`;
        phoneElem.style.color = "";
    } else {
        phoneElem.textContent = "-";
        phoneElem.style.color = "";
    }

    // Szak és végzés évének kiírása (ezek alapértelmezetten látszódnak)
    document.getElementById("profileSzak").textContent = user.SzakNev || '-';
    document.getElementById("profileVegzes").textContent = user.VegzesEve || '-';

    // Születési idő formázása
    let szuletesiIdo = "-";
    if (user.SzuletesiIdo) {
        szuletesiIdo = user.SzuletesiIdo.split("T")[0];
    }
    document.getElementById("profileSzuletes").textContent = szuletesiIdo;

    // Irányítószám publikusság vizsgálata
    const iranyitoszamElem = document.getElementById("profileIranyitoszam");
    if (user.IranyitoszamPublikus === 1 && user.Iranyitoszam) {
        iranyitoszamElem.textContent = user.Iranyitoszam;
        iranyitoszamElem.style.color = "";
    } else {
        iranyitoszamElem.textContent = "-";
        iranyitoszamElem.style.color = "";
    }

    // Város publikusság vizsgálata
    const varosElem = document.getElementById("profileVaros");
    if (user.VarosPublikus === 1 && user.Varos) {
        varosElem.textContent = user.Varos;
        varosElem.style.color = "";
    } else {
        varosElem.textContent = "-";
        varosElem.style.color = "";
    }

    // Lakcím(utca, házszám) publikusság vizsgálata
    const lakcimElem = document.getElementById("profileLakcim");

    if (user.LakcimPublikus === 1 && user.Lakcim) {
        lakcimElem.textContent = user.Lakcim;
        lakcimElem.style.color = "";
    } else {
        lakcimElem.textContent = "-";
        lakcimElem.style.color = "";
    }

    // Ország megjelenítése
    document.getElementById("profileOrszag").textContent = user.Orszag || '-';
}