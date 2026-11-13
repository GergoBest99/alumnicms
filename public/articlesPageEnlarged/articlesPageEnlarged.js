document.addEventListener("DOMContentLoaded", async function() {
    if (!await isLoggedIn()) {
        redirectTo("/loginPage/loginPage.html");
        return;
    }
});