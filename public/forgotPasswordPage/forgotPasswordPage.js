document.addEventListener("DOMContentLoaded", async function() {
    if (await isLoggedIn()) {
        redirectTo("/");
        return;
    }

    const form = document.getElementById("forgotPasswordForm");
    const submitButton = form.querySelector('button[type="submit"]');
    const errorText = document.getElementById("errorText");
    const statusText = document.getElementById("statusText");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        errorText.textContent = "";
        statusText.textContent = "";

        const email = document.getElementById("emailField").value.trim();

        submitButton.disabled = true;
        submitButton.textContent = "Küldés...";

        const response = await apiPost("/api/auth/forgot-password", { email });

        submitButton.disabled = false;
        submitButton.textContent = "Küldés";

        if (response.ok) {
            statusText.textContent = response.data.message;
            form.reset();
        } else {
            errorText.textContent = response.data.message || "Hiba történt a kérés során.";
        }
    });
});