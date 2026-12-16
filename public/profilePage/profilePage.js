document.addEventListener("DOMContentLoaded", async function() {
    await initFormFields();
    initPasswordToggle();
    initProfileSubmit();
    initDeleteAccount();
});

async function initFormFields() {
    const errorText = document.getElementById("errorText");
    const response = await apiGet('/api/get/user-data');
    
    if (response.status === 401) {
        window.location.replace("../loginPage/loginPage.html");
        return;
    }

    if (!response.ok) {
        errorText.textContent = response.data.message || "Nem sikerült betölteni az adatokat.";
        return;
    }

    const user = response.data;
    
    document.getElementById("vezeteknevField").value = user.Vezeteknev ?? '';
    document.getElementById("keresztnevField").value = user.Keresztnev ?? '';
    document.getElementById("emailField").value = user.Email ?? '';
    document.getElementById("telefonszamField").value = user.Telefonszam ?? '';
    document.getElementById("szuletesiIdoField").value = user.SzuletesiIdo ?? '';
    document.getElementById("lakcimField").value = user.Lakcim ?? '';
    document.getElementById("iranyitoszamField").value = user.Iranyitoszam ?? '';
    document.getElementById("varosField").value = user.Varos ?? '';
    document.getElementById("orszagField").value = user.Orszag ?? '';
    document.getElementById("szakNeveField").value = user.SzakNev ?? 'Nincs megadva';
    document.getElementById("vegzesEveField").value = user.VegzesEve ?? '';
    document.getElementById("emailPublikusField").checked = user.EmailPublikus === 1;
    document.getElementById("telefonszamPublikusField").checked = user.TelefonszamPublikus === 1;
    document.getElementById("lakcimPublikusField").checked = user.LakcimPublikus === 1;
    document.getElementById("iranyitoszamPublikusField").checked = user.IranyitoszamPublikus === 1;
    document.getElementById("varosPublikusField").checked = user.VarosPublikus === 1;
}

function initPasswordToggle() {
    const form = document.getElementById("profileInfoForm");
    const jelszoInput = document.getElementById("jelszoField");
    const jelszoUjraGroup = document.getElementById("jelszoUjraGroup");
    const jelszoUjraInput = document.getElementById("jelszoUjraField");
    let closeTimer = null;

    jelszoInput.addEventListener("input", () => {
        const hasText = jelszoInput.value.trim().length > 0;

        if (hasText) {
            clearTimeout(closeTimer);
            form.classList.add("password-active");
            jelszoUjraGroup.classList.remove("hidden", "slideAnimationOut");
            jelszoUjraGroup.classList.add("slideAnimationIn");
            jelszoUjraInput.required = true;
        } else {
            jelszoUjraGroup.classList.remove("slideAnimationIn");
            jelszoUjraGroup.classList.add("slideAnimationOut");
            jelszoUjraInput.required = false;
            
            closeTimer = setTimeout(() => {
                form.classList.remove("password-active");
                jelszoUjraGroup.classList.add("hidden");
                jelszoUjraInput.value = "";
            }, 200);
        }
    });
}

function initProfileSubmit() {
    const form = document.getElementById("profileInfoForm");
    const submitBtn = form.querySelector('button[type="submit"]');
    const errorText = document.getElementById("errorText");
    const originalSubmitButtonText = submitBtn.textContent;
    let submitButtonTimer = null;

    form.addEventListener("submit", async (e) => {
        e.preventDefault(); // hogy ne töltsön újra az oldal amikor rányomsz
        
        errorText.textContent = "";
        

        const jelszo = document.getElementById("jelszoField").value;
        const jelszoUjra = document.getElementById("jelszoUjraField").value;

        if (jelszo && jelszo !== jelszoUjra) {
            errorText.textContent = "A megadott jelszavak nem egyeznek!";
            return;
        }

        const data = {
            email: document.getElementById("emailField").value.trim(),
            telefonszam: document.getElementById("telefonszamField").value.trim(),
            lakcim: document.getElementById("lakcimField").value.trim(),
            iranyitoszam: document.getElementById("iranyitoszamField").value.trim(),
            varos: document.getElementById("varosField").value.trim(),
            orszag: document.getElementById("orszagField").value.trim(),
            jelszo: jelszo.trim(),
            emailPublikus: document.getElementById("emailPublikusField").checked,
            telefonszamPublikus: document.getElementById("telefonszamPublikusField").checked,
            lakcimPublikus: document.getElementById("lakcimPublikusField").checked,
            iranyitoszamPublikus: document.getElementById("iranyitoszamPublikusField").checked,
            varosPublikus: document.getElementById("varosPublikusField").checked
        };

        submitBtn.disabled = true;

        try {
            const response = await apiPost("/api/post/update-profile", data);

            if (response.ok) {
                submitBtn.textContent = "Sikeres mentés!";
                clearTimeout(submitButtonTimer);
                submitButtonTimer = setTimeout(() => {
                    submitBtn.textContent = originalSubmitButtonText;
                }, 2000);

                if (jelszo) {
                    document.getElementById("jelszoField").value = "";
                    document.getElementById("jelszoUjraField").value = "";
                    // input "szimulálás", hogy a jelszó újra mező eltűnjön
                    document.getElementById("jelszoField").dispatchEvent(new Event("input"));
                }
            } else {
                errorText.textContent = response.data.message || "Hiba történt a mentés során.";
                
            }
        } catch (err) {
            console.error("Profile update error:", err);
            errorText.textContent = "Hálózati hiba történt.";
        } finally {
            submitBtn.disabled = false;
        }
    });
}

function initDeleteAccount() {
    const form = document.getElementById("deleteAccountForm");
    const deleteBtn = document.getElementById("deleteAccountBtn");
    const errorText = document.getElementById("deleteErrorText");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        errorText.textContent = "";

        const jelszo = document.getElementById("deleteJelszoField").value;

        if (!jelszo.trim()) {
            errorText.textContent = "A fiók törléséhez meg kell adnia a jelszavát!";
            return;
        }

        if (!window.confirm("Biztosan törölni szeretné a fiókját? Ez a művelet nem vonható vissza.")) {
            return;
        }

        deleteBtn.disabled = true;

        try {
            const response = await apiPost("/api/post/delete-account", { jelszo });

            if (response.ok) {
                window.location.replace("../loginPage/loginPage.html");
            } else {
                errorText.textContent = response.data.message || "Hiba történt a fiók törlése során.";
                deleteBtn.disabled = false;
            }
        } catch (err) {
            console.error("Account deletion error:", err);
            errorText.textContent = "Hálózati hiba történt.";
            deleteBtn.disabled = false;
        }
    });
}