document.addEventListener('DOMContentLoaded', () => {
    initLoginFunctionality();
});

function initLoginFunctionality() {
    const loginForm = document.getElementById("loginForm");
    const submitButton = loginForm.querySelector('button[type="submit"]');
    
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault(); // hogy ne töltsön újra az oldal amikor rányomsz
        
        const data = {
            email: document.getElementById("emailField").value,
            jelszo: document.getElementById("jelszoField").value
        }
        
        submitButton.disabled = true;
        const response = await apiPost("/api/auth/login", data);
        submitButton.disabled = false;
        
        if (response.ok) {
            // TODO: Make logging in redirect to where it should
            alert("Egyelőre debug üzenet: Bejelentkezés sikeres!");
            // window.location.href = "/";
        } else {
            // TODO: Remove the alerts in login and actually make an error message (just a simple text) 
            //  pop up below the fields or above the button
            alert(response.data.message);
        }
    });
}