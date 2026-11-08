async function isLoggedIn() {
    const response = await apiGet('/api/get/is-logged-in');
    return response.ok;
}

function redirectToLogin() {
    window.location.replace("/loginPage/loginPage.html");
}