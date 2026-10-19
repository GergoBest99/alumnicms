//TODO: szülidő ország megjelenítése
//TODO: szűrők(mindenre)
// Változók a lapozáshoz és adatok tárolásához
let globalSzemelyek = [];
let filteredSzemelyek = [];
let currentPage = 1;
const rowsPerPage = 15; // 15-ös lapozási limit

document.addEventListener("DOMContentLoaded", () => {
    // Adatbázis adatok lekérése az oldal betöltésekor
    fetchSzemelyekFromDatabase();

    // Kereső és lapozó gombok eseményei
    initTableControls();
});

// Adatok lekérése a szerveroldali API-n keresztül
async function fetchSzemelyekFromDatabase() {
    const response = await apiGet("/api/get/felhasznalok");

    if (response.ok && response.data.rows) {
        globalSzemelyek = response.data.rows;
        filteredSzemelyek = globalSzemelyek; // Alapértelmezetten minden adat megjelenik
        currentPage = 1;
        updateTableDisplay();
    } else {
        console.error("Nem sikerült lekérni a felhasználókat az adatbázisból.");
        document.getElementById("recordCount").textContent = "Hiba történt az adatok betöltése közben!";
    }
}

// Kezdőbetűk generálása a profilképhez
function getInitials(vezeteknev, keresztnev) {
    const v = vezeteknev ? vezeteknev[0] : "";
    const k = keresztnev ? keresztnev[0] : "";
    return (v + k).toUpperCase();
}

// Táblázat és lapozás frissítése
function updateTableDisplay() {
    const tbody = document.getElementById("tableBody");
    tbody.innerHTML = "";

    if (filteredSzemelyek.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: #64748b;">Nincs találat.</td></tr>`;
        document.getElementById("recordCount").textContent = "Megjelenítve: 0 elem";
        document.getElementById("currentPage").textContent = "1";
        return;
    }

    // Lapozás számítása (15-ösével)
    const startIndex = (currentPage - 1) * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;
    const paginatedData = filteredSzemelyek.slice(startIndex, endIndex);

    // Sorok generálása
    paginatedData.forEach(row => {
        const tr = document.createElement("tr");
        const initials = getInitials(row.Vezeteknev, row.Keresztnev);
        const szakNev = row.SzakNev ? row.SzakNev : "-";
        const vegzesEve = row.VegzesEve ? row.VegzesEve : "-";

        tr.innerHTML = `
            <td>
                <div class="avatar">${initials}</div>
            </td>
            <td>
                <div class="personInfo">
                    <span class="personName">${row.Vezeteknev || ''} ${row.Keresztnev || ''}</span>
                </div>
            </td>
            <td>${szakNev}</td>
            <td>${vegzesEve}</td>
        `;
        tbody.appendChild(tr);
    });

    // Infó szöveg és oldalszám frissítése
    const startDisplay = startIndex + 1;
    const endDisplay = Math.min(endIndex, filteredSzemelyek.length);
    document.getElementById("recordCount").textContent = `Megjelenítve: ${startDisplay}–${endDisplay} / ${filteredSzemelyek.length} elem`;
    document.getElementById("currentPage").textContent = currentPage;

    // Gombok állapotának frissítése
    document.getElementById("prevBtn").disabled = currentPage === 1;
    document.getElementById("nextBtn").disabled = endIndex >= filteredSzemelyek.length;
}

// Kereső és lapozó gombok eseménykezelői
function initTableControls() {
    const searchInput = document.getElementById("searchInput");
    const prevBtn = document.getElementById("prevBtn");
    const nextBtn = document.getElementById("nextBtn");

    // Keresés név alapján
    searchInput.addEventListener("input", () => {
        const query = searchInput.value.toLowerCase().trim();

        filteredSzemelyek = globalSzemelyek.filter(item => {
            const fullName = `${item.Vezeteknev || ''} ${item.Keresztnev || ''}`.toLowerCase();
            return fullName.includes(query);
        });

        currentPage = 1; // Kereséskor visszaugrunk az első oldalra
        updateTableDisplay();
    });

    // Lapozó gombok
    prevBtn.addEventListener("click", () => {
        if (currentPage > 1) {
            currentPage--;
            updateTableDisplay();
        }
    });

    nextBtn.addEventListener("click", () => {
        const maxPage = Math.ceil(filteredSzemelyek.length / rowsPerPage);
        if (currentPage < maxPage) {
            currentPage++;
            updateTableDisplay();
        }
    });
}