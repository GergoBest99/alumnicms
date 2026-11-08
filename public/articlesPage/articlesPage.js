// TODO: Add the ability for users to delete/modify their own posts
// TODO: Add the ability for admins to delete/modify all posts
// TODO: Add the ability to enlarge an article by clicking on it

let articles = [];

document.addEventListener("DOMContentLoaded", async function() {
    if (!await isLoggedIn()) {
        redirectTo("/loginPage/loginPage.html");
        return;
    }
    
    initModal();
    await fetchArticles();
    
    const searchInput = document.getElementById("searchInput");
    
    if (searchInput) {
        searchInput.addEventListener("input", function(e) {
            const query = e.target.value.toLowerCase().trim();

            const filteredArticles = articles.filter(article => {
                const title = (article.Cim || "").toLowerCase();
                const content = (article.Tartalom || "").toLowerCase();
                const author = (article.SzerzoNev || "").toLowerCase();

                return title.includes(query) || content.includes(query) || author.includes(query);
            });

            renderArticles(filteredArticles);
        });
    }
});

function initModal() {
    const modal = document.getElementById("newArticleModal");
    const openButton = document.getElementById("newArticleButton");
    const closeButton = document.getElementById("newArticleModalCloseButton");
    const cancelButton = document.getElementById("newArticleModalCancelButton");
    const form = document.getElementById("newArticleModalForm");
    const titleInput = document.getElementById("newArticleModalTitleInput");
    const contentInput = document.getElementById("newArticleModalContentInput");
    const titleCounter = document.getElementById("titleCharCount");
    const contentCounter = document.getElementById("contentCharCount");
        
    function openModal() {
        modal.classList.add("open");
    }

    function closeModal() {
        modal.classList.remove("open");
        setTimeout(() => {
            form.reset();
            titleCounter.textContent = "0 / 128";
            contentCounter.textContent = "0 / 10 000";
        }, 200);
    }

    function updateCounter(input, counter, maxFormatted) {
        counter.textContent = `${input.value.length} / ${maxFormatted}`;
    }
    
    titleInput.addEventListener("input", () => {
        updateCounter(titleInput, titleCounter, "128");
    });

    contentInput.addEventListener("input", () => {
        updateCounter(contentInput, contentCounter, "10000");
    });

    openButton.addEventListener("click", openModal);
    closeButton.addEventListener("click", closeModal);
    cancelButton.addEventListener("click", closeModal);

    // ha a modalon kívül kattintasz bezárul
    modal.addEventListener("click", function(e) {
        if (e.target === modal) {
            closeModal();
        }
    });

    // Escape billentyűvel bezárás
    document.addEventListener("keydown", function(e) {
        if (e.key === "Escape" && modal.classList.contains("open")) {
            closeModal();
        }
    });
    
    form.addEventListener("submit", async function(e) {
        e.preventDefault(); // hogy ne töltsön újra az oldal amikor rányomsz

        const titleInput = document.getElementById("newArticleModalTitleInput");
        const contentInput = document.getElementById("newArticleModalContentInput");
        const submitBtn = document.getElementById("newArticleModalSubmitButton");

        const title = titleInput.value.trim();
        const content = contentInput.value.trim();
        
        if (title.length > 128) {
            alert("A cím maximum 128 karakter lehet!");
            titleInput.focus();
            return;
        }

        if (content.length > 10000) {
            alert("A tartalom maximum 10 000 karakter lehet!");
            contentInput.focus();
            return;
        }
        
        submitBtn.disabled = true;
        submitBtn.textContent = "Beküldés...";
        
        const response = await apiPost('/api/post/cikk', {
            cim: title,
            tartalom: content
        });
        
        submitBtn.disabled = false;
        submitBtn.textContent = "Beküldés";

        if (!response.ok) {
            alert(response.data.message || "Hiba történt a cikk beküldésekor.");
            return;
        }
        
        closeModal();
        await fetchArticles();
    });
}

async function fetchArticles() {
    const response = await apiGet('/api/get/cikkek');

    articles = response.data;
    renderArticles(articles);
}

function renderArticles(articles) {
    const listContainer = document.getElementById("articlesList");

    listContainer.innerHTML = "";

    // ha nincsen találat (mert nincsen cikk, vagy nincsen a keresésre semmi)
    if (!articles || articles.length === 0) {
        listContainer.innerHTML = `
            <div class="emptyState">
                <div class="emptyStateIcon">📰</div>
                <h3 class="emptyStateTitle">Nincsenek megjeleníthető cikkek</h3>
                <p class="emptyStateDescription">
                    Jelenleg még nem található cikk az oldalon, vagy a keresési feltételeknek egyetlen cikk sem felel meg.
                </p>
            </div>
        `;
        return;
    }

    articles.forEach(article => {
        const articleCard = document.createElement("div");
        articleCard.className = "article";
        articleCard.dataset.id = article.Id;
        
        articleCard.addEventListener("click", () => {
            console.log("Megnyitott cikk ID:", article.Id);
            // window.location.href = ``;
        });
        
        const header = document.createElement("div");
        header.className = "articleHeader";

        const author = document.createElement("div");
        author.className = "articleAuthorName";
        author.textContent = article.SzerzoNev || "Ismeretlen felhasználó";

        const date = document.createElement("div");
        date.className = "articlePublicationDate";
        date.textContent = `🕒 ${formatDateToHU(article.KozzetetelDatum)}`;

        header.appendChild(author);
        header.appendChild(date);
        
        const title = document.createElement("div");
        title.className = "articleTitle";
        title.textContent = article.Cim;
        
        const content = document.createElement("div");
        content.className = "articleContentShort";
        content.textContent = truncateText(article.Tartalom, 210);
        
        articleCard.appendChild(header);
        articleCard.appendChild(title);
        articleCard.appendChild(content);

        listContainer.appendChild(articleCard);
    });
}

// dátum formázása magyar formátumra
function formatDateToHU(dateStr) {
    if (!dateStr) 
        return "";
    
    const date = new Date(dateStr);
    
    return date.toLocaleDateString("hu-HU", {
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}

// hosszú szöveg levágása hogy '...'-tal védződjön
function truncateText(text, maxLength) {
    if (!text) 
        return "";
    
    return text.length > maxLength ? text.substring(0, maxLength) + "..." : text;
}