document.addEventListener("DOMContentLoaded", () => {
    const status = new URLSearchParams(window.location.search).get("status");

    const icon = document.getElementById("statusIcon");
    const title = document.getElementById("statusTitle");
    const description = document.getElementById("statusDescription");
    const actionLink = document.getElementById("actionLink");

    if (status === "success") {
        icon.textContent = "✅";
        title.textContent = "Sikeres e-mail-megerősítés!";
        description.textContent = "A fiókja elkészült, és adminisztrátori jóváhagyásra vár. Nyugodtan bezárhatja ezt az ablakot, és visszatérhet az eredeti oldalra.";
        actionLink.textContent = "Tovább a főoldalra";
        actionLink.href = "/";
    } else if (status === "expired") {
        icon.textContent = "⏳";
        title.textContent = "A megerősítő link lejárt";
        description.textContent = "A link érvényességi ideje (30 perc) lejárt. Kérjük, regisztráljon újra.";
        actionLink.textContent = "Vissza a regisztrációhoz";
        actionLink.href = "../registerPage/registerPage.html";
    } else if (status === "already_exists") {
        icon.textContent = "ℹ️";
        title.textContent = "Már regisztrált e-mail-cím";
        description.textContent = "Ezzel az e-mail-címmel már létezik regisztráció.";
        actionLink.textContent = "Bejelentkezés";
        actionLink.href = "../loginPage/loginPage.html";
    } else {
        icon.textContent = "❌";
        title.textContent = "Érvénytelen megerősítő link";
        description.textContent = "A link hibás, vagy már korábban fel lett használva.";
        actionLink.textContent = "Vissza a regisztrációhoz";
        actionLink.href = "../registerPage/registerPage.html";
    }
});