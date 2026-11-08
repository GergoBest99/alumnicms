let articles = [];

document.addEventListener("DOMContentLoaded", function() {
    fetchArticles();
    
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

async function fetchArticles() {
    const listContainer = document.getElementById("articlesList");

    const response = await apiGet('/api/get/cikkek');

    if (!response.ok) {
        if (listContainer) {
            listContainer.innerHTML = `<p style="color: #ef4444; text-align: center;">${response.data.message || 'Nem sikerült betölteni a cikkeket.'}</p>`;
        }
        return;
    }

    articles = response.data;
    renderArticles(articles);
}

function renderArticles(articles) {
    const listContainer = document.getElementById("articlesList");
    if (!listContainer) 
        return;

    listContainer.innerHTML = "";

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
        author.textContent = article.SzerzoNev || "Névtelen szerző";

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
        content.textContent = truncateText(article.Tartalom, 180);
        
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