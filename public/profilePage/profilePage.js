document.addEventListener("DOMContentLoaded", () => {
    initFormFields();
    initPasswordToggle();
    initProfileSubmit();
});

// TODO: Implement initFormFields
function initFormFields() {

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