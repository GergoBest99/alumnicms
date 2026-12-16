async function isLoggedIn() {
    const response = await apiGet('/api/get/is-logged-in');
    return response.ok;
}

function redirectTo(location) {
    window.location.replace(location);
}


/* ========================
   KÖZÖS NAVBAR
   ======================== */
document.addEventListener("DOMContentLoaded", async () => {
    const navbar = document.getElementById("navbar");
    if (navbar) {
        await setupNavbar(navbar);
    }
});

async function setupNavbar(navbar) {
    navbar.innerHTML = `
        <nav id="navContainer">
            <div id="navTopRow">
                <a href="/index.html" id="navLogo">
                    <img id="navLogoImg" src="/assets/images/logo_transparent.png" alt="Logo">
                    <span>Csány Alumni</span>
                </a>

                <button type="button" id="navToggle" aria-label="Menü megnyitása" aria-expanded="false">
                    <span></span>
                    <span></span>
                    <span></span>
                </button>
            </div>

            <div id="navInnerMenu">
                <div id="navMenuOverflow">
                    <div id="navMenuContent">
                        <div id="navLinks" class="hidden">
                            <a href="/index.html" class="navLink">Főoldal</a>
                            <a href="/articlesPage/articlesPage.html" class="navLink">Cikkek</a>
                            <a href="/adatTable/adatTable.html" class="navLink">Öregdiákok</a>
                            <a href="/adminPage/adminPage.html" id="adminNavLink" class="navLink hidden">Admin</a>
                        </div>

                        <div id="navGuestActions" class="hidden">
                            <a href="/loginPage/loginPage.html" class="btnSecondary navActionBtn">Bejelentkezés</a>
                            <a href="/registerPage/registerPage.html" class="btnPrimary navActionBtn">Regisztráció</a>
                        </div>

                        <div id="navUserActions" class="hidden">
                            <a href="/profilePage/profilePage.html" class="btnSecondary navActionBtn">Profil</a>
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    `;

    initNavbarToggle(navbar);
    setActiveNavLink(navbar);
    await updateNavbarAuthState(navbar);
}

function initNavbarToggle(navbar) {
    const navToggle = document.getElementById("navToggle");

    function closeMenu() {
        navbar.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
    }

    navToggle.addEventListener("click", () => {
        const isOpen = navbar.classList.toggle("open");
        navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    document.addEventListener("click", (e) => {
        if (!navbar.contains(e.target) && navbar.classList.contains("open")) {
            closeMenu();
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && navbar.classList.contains("open")) {
            closeMenu();
        }
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth >= 635) {
            closeMenu();
        }
    });
}

function setActiveNavLink(navbar) {
    const path = window.location.pathname;
    navbar.querySelectorAll(".navLink").forEach(link => link.classList.remove("active"));
    
    if (path === "/" || path === "/index.html") {
        navbar.querySelector('#navLinks a[href="/index.html"]')?.classList.add("active");
    } else if (path.startsWith("/articlesPage")) {
        navbar.querySelector('a[href^="/articlesPage"]')?.classList.add("active");
    } else if (path.startsWith("/adatTable") || path.startsWith("/userPage")) {
        navbar.querySelector('a[href^="/adatTable"]')?.classList.add("active");
    } else if (path.startsWith("/adminPage")) {
        navbar.querySelector("#adminNavLink")?.classList.add("active");
    }
}

async function updateNavbarAuthState(navbar) {
    const navLinks = navbar.querySelector("#navLinks");
    const adminNavLink = navbar.querySelector("#adminNavLink");
    const navGuestActions = navbar.querySelector("#navGuestActions");
    const navUserActions = navbar.querySelector("#navUserActions");

    const response = await apiGet("/api/get/is-logged-in");

    if (response.ok) {
        navLinks.classList.remove("hidden");
        navUserActions.classList.remove("hidden");
        navGuestActions.classList.add("hidden");

        if (response.data?.role === "admin") {
            adminNavLink.classList.remove("hidden");
        } else {
            adminNavLink.classList.add("hidden");
        }
    } else {
        navLinks.classList.add("hidden");
        adminNavLink.classList.add("hidden");
        navUserActions.classList.add("hidden");
        navGuestActions.classList.remove("hidden");
    }
}