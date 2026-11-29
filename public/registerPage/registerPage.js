document.addEventListener("DOMContentLoaded", async function() {
    if (await isLoggedIn()) {
        redirectTo("/");
        return;
    }
    
    initRoleSwitcher();
    await initSzakNeveSelect();
    initRegistrationFunctionality();
});

function initRoleSwitcher() {
    const diakButton = document.getElementById("diakButton");
    const tanarButton = document.getElementById("tanarButton");
    const diakFields = document.getElementById("diakFields");

    diakButton.addEventListener("click", () => {
        diakButton.classList.add("selectedRegistrationType");
        tanarButton.classList.remove("selectedRegistrationType");
        diakFields.classList.remove("collapsed");
        diakFields.querySelectorAll("input, select").forEach(el => el.disabled = false);
    });

    tanarButton.addEventListener("click", () => {
        tanarButton.classList.add("selectedRegistrationType");
        diakButton.classList.remove("selectedRegistrationType");
        diakFields.classList.add("collapsed");
        diakFields.querySelectorAll("input, select").forEach(el => el.disabled = true);
    });
}

async function initSzakNeveSelect() {
    const szakNeveSelect = document.getElementById("szakNeveField");

    const response = await apiGet("/api/get/szakok");

    if (response.ok && response.data.rows) {
        response.data.rows.forEach(szak => {
            const option = document.createElement("option");
            option.value = szak.Id;
            option.textContent = szak.Nev;
            szakNeveSelect.appendChild(option);
        });
    } else {
        console.error("Nem sikerült betölteni a szakokat.");
    }
}

function initRegistrationFunctionality() {
    const registerForm = document.getElementById("registerForm");
    const submitButton = registerForm.querySelector('button[type="submit"]');
    const errorText = document.getElementById("errorText");
    const statusText = document.getElementById("statusText");
    let pollTimer = null;

    registerForm.addEventListener("submit", async (e) => {
        e.preventDefault(); // hogy ne töltsön újra az oldal amikor rányomsz

        clearInterval(pollTimer);
        errorText.textContent = "";
        statusText.textContent = "";

        const isDiak = document.getElementById("diakButton").classList.contains("selectedRegistrationType");
        const szerepkor = isDiak ? "diak" : "tanar";

        const data = {
            email: document.getElementById("emailField").value.trim(),
            jelszo: document.getElementById("jelszoField").value.trim(),
            vezeteknev: document.getElementById("vezeteknevField").value.trim(),
            keresztnev: document.getElementById("keresztnevField").value.trim(),
            telefonszam: document.getElementById("telefonszamField").value.trim(),
            szuletesiIdo: document.getElementById("szuletesiIdoField").value.trim(),
            lakcim: document.getElementById("lakcimField").value.trim(),
            iranyitoszam: document.getElementById("iranyitoszamField").value.trim(),
            varos: document.getElementById("varosField").value.trim(),
            orszag: document.getElementById("orszagField").value.trim(),
            szerepkor: szerepkor,
            vegzesEve: isDiak ? document.getElementById("vegzesEveField").value.trim() : null,
            szakId: isDiak ? document.getElementById("szakNeveField").value.trim() : null
        };

        submitButton.disabled = true;
        submitButton.textContent = "Küldés...";

        const response = await apiPost("/api/auth/register", data);

        if (!response.ok) {
            submitButton.disabled = false;
            submitButton.textContent = "Regisztráció";
            errorText.textContent = response.data.message;
            return;
        }
        
        submitButton.textContent = "Várakozás a megerősítésre...";
        statusText.textContent = response.data.message;

        const statusId = response.data.statusId;
        pollTimer = setInterval(async () => {
            const statusRes = await apiGet(`/api/auth/register-status?id=${encodeURIComponent(statusId)}`);
            if (!statusRes.ok)
                return;

            const status = statusRes.data.status;
            
            if (status === "verified") {
                // TODO: Make registering redirect to where it should
                clearInterval(pollTimer);
                window.location.href = "/";
            } else if (status === "expired" || status === "invalid" || status === "already_exists") {
                clearInterval(pollTimer);
                statusText.textContent = "";
                errorText.textContent = "A megerősítő link lejárt vagy érvénytelen. Kérjük, próbálja újra!";
                submitButton.disabled = false;
                submitButton.textContent = "Regisztráció";
            }
        }, 2000);
    });
}