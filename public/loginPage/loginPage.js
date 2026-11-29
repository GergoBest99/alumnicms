document.addEventListener('DOMContentLoaded', async function() {
    if (await isLoggedIn()) {
        redirectTo("/");
        return;
    }
    
    initLoginFunctionality();
});

function initLoginFunctionality() {
    const loginForm = document.getElementById("loginForm");
    const submitButton = loginForm.querySelector('button[type="submit"]');
    
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault(); // hogy ne töltsön újra az oldal amikor rányomsz
        
        const data = {
            email: document.getElementById("emailField").value,
            jelszo: document.getElementById("jelszoField").value,
            rememberMe: document.getElementById("rememberMeField").checked
        }
        
        submitButton.disabled = true;
        const response = await apiPost("/api/auth/login", data);
        submitButton.disabled = false;
        
        if (response.ok) {
            // TODO: Make logging in redirect to where it should
            alert("Egyelőre debug üzenet: Bejelentkezés sikeres!");
            redirectTo("/")
        } else {
            const errorText = document.getElementById("errorText");
            errorText.textContent = response.data.message;
        }
    });
}