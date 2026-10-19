document.addEventListener("DOMContentLoaded", () => {
    initFormFields();
    initPasswordToggle();
    initProfileSubmit();
});

async function initFormFields() {
    const errorText = document.getElementById("errorText");
    const response = await apiGet('/api/get/user-data');
    
    if (response.status === 401) {
        window.location.href = "../loginPage/loginPage.html";
        return;
    }

    if (!response.ok) {
        if (errorText) {
            errorText.textContent = response.data.message || "Nem sikerült betölteni az adatokat.";
        }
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

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        // TODO: Implement actually saving the profile settings
    });
}