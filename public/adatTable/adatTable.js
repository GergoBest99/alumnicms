let globalSzemelyek = [];
let filteredSzemelyek = [];
let currentPage = 1;
const rowsPerPage = 15;

document.addEventListener("DOMContentLoaded", async function() {
    if (!await isLoggedIn()) {
        redirectTo("/loginPage/loginPage.html");
        return;
    }
    
    await fetchSzemelyekFromDatabase();
    initTableControls();
});

// Adatok lekérése a szerveroldali api-n keresztül
async function fetchSzemelyekFromDatabase() {
    const response = await apiGet("/api/get/felhasznalok");

    if (response.ok && response.data.rows) {
        // Szürés a fiók aktivitására
        globalSzemelyek = response.data.rows.filter(item => Number(item.Aktiv) === 1);
        filteredSzemelyek = [...globalSzemelyek];

        // Szűrő lenyílók feltöltése a szűrt adatok alapján
        populateFilterDropdowns(globalSzemelyek);

        currentPage = 1;
        updateTableDisplay();
    } else {
        console.error("Nem sikerült lekérni a felhasználókat az adatbázisból.");
        document.getElementById("recordCount").textContent = "Hiba történt az adatok betöltése közben!";
    }
}

// Szűrő mezők feltöltése az aktív adatokból
function populateFilterDropdowns(data) {
    const szakSet = new Set();
    const vegzesSet = new Set();
    const orszagSet = new Set();

    data.forEach(item => {
        if (item.SzakNev) szakSet.add(item.SzakNev);
        if (item.VegzesEve) vegzesSet.add(item.VegzesEve);
        if (item.Orszag) orszagSet.add(item.Orszag);
    });

    const szakSelect = document.getElementById("szakSelect");
    const vegzesSelect = document.getElementById("vegzesSelect");
    const orszagSelect = document.getElementById("orszagSelect");

    szakSet.forEach(szak => {
        szakSelect.innerHTML += `<option value="${szak}">${szak}</option>`;
    });

    Array.from(vegzesSet).sort().forEach(vegzes => {
        vegzesSelect.innerHTML += `<option value="${vegzes}">${vegzes}</option>`;
    });

    Array.from(orszagSet).sort().forEach(orszag => {
        orszagSelect.innerHTML += `<option value="${orszag}">${orszag}</option>`;
    });
}

// Kezdőbetűk generálása a nevek alapján a profilképhez
function getInitials(vezeteknev, keresztnev) {
    const v = vezeteknev ? vezeteknev[0] : "";
    const k = keresztnev ? keresztnev[0] : "";
    return (v + k).toUpperCase();
}

// Táblázat megjelenítésének frissítése az aktuális lapozás alapján
function updateTableDisplay() {
    const tbody = document.getElementById("tableBody");
    tbody.innerHTML = "";

    if (filteredSzemelyek.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: #64748b;">Nincs találat.</td></tr>`;
        document.getElementById("recordCount").textContent = "Megjelenítve: 0 elem";
        document.getElementById("currentPage").textContent = "1";
        document.getElementById("prevBtn").disabled = true;
        document.getElementById("nextBtn").disabled = true;
        return;
    }

    // Lapozási indexek kiszámítása
    const startIndex = (currentPage - 1) * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;
    const displayedSzemelyek = filteredSzemelyek.slice(startIndex, endIndex);

    displayedSzemelyek.forEach(row => {
        const tr = document.createElement("tr");
        const initials = getInitials(row.Vezeteknev, row.Keresztnev);
        const szakNev = row.SzakNev ? row.SzakNev : "-";
        const vegzesEve = row.VegzesEve ? row.VegzesEve : "-";

        let szuletesiIdo = "-";
        if (row.SzuletesiIdo) {
            szuletesiIdo = row.SzuletesiIdo.split("T")[0];
        }

        const orszag = row.Orszag ? row.Orszag : "-";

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
            <td>${szuletesiIdo}</td>
            <td>${orszag}</td>
        `;

        // Kattintás esemény a sorra átirányítás a userPage oldalra az id-val
        tr.style.cursor = "pointer";
        tr.addEventListener("click", () => {
            window.location.href = `../userPage/userPage.html?id=${row.Id}`;
        });
        tbody.appendChild(tr);
    });

    const startDisplay = startIndex + 1;
    const endDisplay = Math.min(endIndex, filteredSzemelyek.length);
    document.getElementById("recordCount").textContent = `Megjelenítve: ${startDisplay}–${endDisplay} / ${filteredSzemelyek.length} elem`;
    document.getElementById("currentPage").textContent = currentPage;

    document.getElementById("prevBtn").disabled = currentPage === 1;
    document.getElementById("nextBtn").disabled = endIndex >= filteredSzemelyek.length;
}

// Szűrés és rendezés alkalmazása
function filterAndSortUsers() {
    const query = document.getElementById("searchInput").value.toLowerCase().trim();
    const selectedSzak = document.getElementById("szakSelect").value;
    const selectedVegzes = document.getElementById("vegzesSelect").value;
    const selectedOrszag = document.getElementById("orszagSelect").value;
    const sortNameOrder = document.getElementById("sortNameSelect").value;
    const sortSzuletesi = document.getElementById("szuletesiSelect").value;

    // Teljes adatsor szűrése (a globalSzemelyek már csak az aktívakat tartalmazza ez eleve biztosítva van)
    filteredSzemelyek = globalSzemelyek.filter(item => {
        const fullName = `${item.Vezeteknev || ''} ${item.Keresztnev || ''}`.toLowerCase();
        const matchesQuery = fullName.includes(query);
        const matchesSzak = selectedSzak === "" || item.SzakNev === selectedSzak;
        const matchesVegzes = selectedVegzes === "" || String(item.VegzesEve) === selectedVegzes;
        const matchesOrszag = selectedOrszag === "" || item.Orszag === selectedOrszag;

        return matchesQuery && matchesSzak && matchesVegzes && matchesOrszag;
    });

    // Név szerinti rendezés
    if (sortNameOrder === "asc") {
        filteredSzemelyek.sort((a, b) => `${a.Vezeteknev} ${a.Keresztnev}`.localeCompare(`${b.Vezeteknev} ${b.Keresztnev}`));
    } else if (sortNameOrder === "desc") {
        filteredSzemelyek.sort((a, b) => `${b.Vezeteknev} ${b.Keresztnev}`.localeCompare(`${a.Vezeteknev} ${a.Keresztnev}`));
    }

    // Születési idő szerinti rendezés
    if (sortSzuletesi === "youngest") {
        filteredSzemelyek.sort((a, b) => new Date(b.SzuletesiIdo || 0) - new Date(a.SzuletesiIdo || 0));
    } else if (sortSzuletesi === "oldest") {
        filteredSzemelyek.sort((a, b) => new Date(a.SzuletesiIdo || 0) - new Date(b.SzuletesiIdo || 0));
    }

    currentPage = 1;
    updateTableDisplay();
}

// Táblázat eseménykezelőinek és vezérlőinek inicializálása
function initTableControls() {
    document.getElementById("searchInput").addEventListener("input", filterAndSortUsers);
    document.getElementById("sortNameSelect").addEventListener("change", filterAndSortUsers);
    document.getElementById("szakSelect").addEventListener("change", filterAndSortUsers);
    document.getElementById("vegzesSelect").addEventListener("change", filterAndSortUsers);
    document.getElementById("orszagSelect").addEventListener("change", filterAndSortUsers);
    document.getElementById("szuletesiSelect").addEventListener("change", filterAndSortUsers);

    document.getElementById("prevBtn").addEventListener("click", () => {
        if (currentPage > 1) {
            currentPage--;
            updateTableDisplay();
        }
    });

    document.getElementById("nextBtn").addEventListener("click", () => {
        const maxPage = Math.ceil(filteredSzemelyek.length / rowsPerPage);
        if (currentPage < maxPage) {
            currentPage++;
            updateTableDisplay();
        }
    });
}