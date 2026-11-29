document.addEventListener("DOMContentLoaded", async function() {
    const token = new URLSearchParams(window.location.search).get("token");
    const resetFormBody = document.getElementById("resetFormBody");
    const invalidTokenBox = document.getElementById("invalidTokenBox");
    const invalidTokenText = document.getElementById("invalidTokenText");

    function showInvalidToken(message) {
        resetFormBody.classList.add("hidden");
        invalidTokenText.textContent = message;
        invalidTokenBox.classList.remove("hidden");
    }

    if (!token) {
        showInvalidToken("Hiányzó jelszó-visszaállító link.");
        return;
    }

    const verifyRes = await apiGet(`/api/auth/verify-reset-token?token=${encodeURIComponent(token)}`);
    if (!verifyRes.ok) {
        showInvalidToken(verifyRes.data.message || "A jelszó-visszaállító link érvénytelen vagy lejárt.");
        return;
    }

    const form = document.getElementById("resetPasswordForm");
    const submitButton = form.querySelector('button[type="submit"]');
    const errorText = document.getElementById("errorText");
    const statusText = document.getElementById("statusText");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        errorText.textContent = "";
        statusText.textContent = "";

        const jelszo = document.getElementById("jelszoField").value;
        const jelszoUjra = document.getElementById("jelszoUjraField").value;

        if (jelszo !== jelszoUjra) {
            errorText.textContent = "A megadott jelszavak nem egyeznek!";
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Mentés...";

        const response = await apiPost("/api/auth/reset-password", {
            token,
            jelszo
        });

        if (!response.ok) {
            submitButton.disabled = false;
            submitButton.textContent = "Jelszó mentése";
            errorText.textContent = response.data.message || "Hiba történt a jelszó mentése során.";
            return;
        }

        statusText.textContent = response.data.message;
        submitButton.textContent = "Sikeres mentés!";

        setTimeout(() => {
            window.location.replace("../loginPage/loginPage.html");
        }, 2000);
    });
});