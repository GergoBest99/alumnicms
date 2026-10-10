document.addEventListener("DOMContentLoaded", () => {
    registratonTypeSwitcher();
});

function registratonTypeSwitcher() {
    const diakButton = document.getElementById("diakButton");
    const tanarButton = document.getElementById("tanarButton");
    const diakFields = document.getElementById("diakFields");

    diakButton.addEventListener("click", () => {
        diakButton.classList.add("selectedRegistrationType");
        tanarButton.classList.remove("selectedRegistrationType");
        diakFields.classList.remove("hidden");
        diakFields.querySelectorAll("input, select").forEach(el => el.disabled = false);
    });

    tanarButton.addEventListener("click", () => {
        tanarButton.classList.add("selectedRegistrationType");
        diakButton.classList.remove("selectedRegistrationType");
        diakFields.classList.add("hidden");
        diakFields.querySelectorAll("input, select").forEach(el => el.disabled = true);
    });
}

// TODO: Implement fillSzakNeveSelect
function fillSzakNeveSelect() {
    
}