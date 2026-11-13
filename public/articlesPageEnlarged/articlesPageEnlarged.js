document.addEventListener("DOMContentLoaded", async function() {
    if (!await isLoggedIn()) {
        redirectTo("/loginPage/loginPage.html");
        return;
    }

    document.getElementById("backButton").addEventListener("click", () => {
        window.location.href = "../articlesPage/articlesPage.html";
    });

    const params = new URLSearchParams(window.location.search);
    const articleId = params.get("articleid");
    
    await renderArticleEnlarged(articleId);
});

async function renderArticleEnlarged(articleId) {
    const article = document.getElementById("article");
    const emptyStateCard = document.getElementById("emptyStateCard");

    const response = await apiGet(`/api/get/cikk?articleid=${encodeURIComponent(articleId)}`);

    if (response.ok) {
        const articleAuthorName = document.getElementById("articleAuthorName");
        const articlePublicationDate = document.getElementById("articlePublicationDate");
        const articleTitle = document.getElementById("articleTitle");
        const articleContent = document.getElementById("articleContent");

        articleAuthorName.textContent = response.data.SzerzoNev || "Ismeretlen felhasználó";
        articlePublicationDate.textContent = `🕒 ${formatDateToHU(response.data.KozzetetelDatum)}`;
        articleTitle.textContent = response.data.Cim;
        articleContent.textContent = response.data.Tartalom;
    } else {
        article.classList.add("hidden");
        emptyStateCard.classList.remove("hidden");
    }
}

function formatDateToHU(dateStr) {
    if (!dateStr) return "";

    return new Date(dateStr).toLocaleDateString("hu-HU", {
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}