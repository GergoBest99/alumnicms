let currentArticle = null;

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

    initEditModal(articleId);
    initDeleteModal(articleId);

    await renderArticleEnlarged(articleId);
});

async function renderArticleEnlarged(articleId) {
    const article = document.getElementById("article");
    const emptyStateCard = document.getElementById("emptyStateCard");
    const articleActions = document.getElementById("articleActions");

    const response = await apiGet(`/api/get/cikk?articleid=${encodeURIComponent(articleId)}`);

    if (response.ok) {
        currentArticle = response.data;

        const articleAuthorName = document.getElementById("articleAuthorName");
        const articlePublicationDate = document.getElementById("articlePublicationDate");
        const articleTitle = document.getElementById("articleTitle");
        const articleContent = document.getElementById("articleContent");

        articleAuthorName.textContent = currentArticle.SzerzoNev || "Ismeretlen felhasználó";
        articlePublicationDate.textContent = `🕒 ${formatDateToHU(currentArticle.KozzetetelDatum)}`;
        articleTitle.textContent = currentArticle.Cim;
        articleContent.textContent = currentArticle.Tartalom;

        if (currentArticle.canModify) {
            articleActions.classList.remove("hidden");
        }
    } else {
        currentArticle = null;
        article.classList.add("hidden");
        emptyStateCard.classList.remove("hidden");
    }
}

function initEditModal(articleId) {
    const modal = document.getElementById("editArticleModal");
    const openButton = document.getElementById("editArticleButton");
    const closeButton = document.getElementById("editArticleModalCloseButton");
    const cancelButton = document.getElementById("editArticleModalCancelButton");
    const form = document.getElementById("editArticleModalForm");
    const titleInput = document.getElementById("editArticleModalTitleInput");
    const contentInput = document.getElementById("editArticleModalContentInput");
    const titleCounter = document.getElementById("editTitleCharCount");
    const contentCounter = document.getElementById("editContentCharCount");
    const submitBtn = document.getElementById("editArticleModalSubmitButton");

    function updateCounter(input, counter, maxFormatted) {
        counter.textContent = `${input.value.length} / ${maxFormatted}`;
    }

    function openModal() {
        if (!currentArticle) return;

        titleInput.value = currentArticle.Cim || "";
        contentInput.value = currentArticle.Tartalom || "";
        updateCounter(titleInput, titleCounter, "128");
        updateCounter(contentInput, contentCounter, "10 000");

        modal.classList.add("open");
    }

    function closeModal() {
        modal.classList.remove("open");
    }

    titleInput.addEventListener("input", () => {
        updateCounter(titleInput, titleCounter, "128");
    });

    contentInput.addEventListener("input", () => {
        updateCounter(contentInput, contentCounter, "10 000");
    });

    openButton.addEventListener("click", openModal);
    closeButton.addEventListener("click", closeModal);
    cancelButton.addEventListener("click", closeModal);

    modal.addEventListener("click", (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal.classList.contains("open")) {
            closeModal();
        }
    });

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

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
        submitBtn.textContent = "Mentés...";

        const response = await apiPost('/api/post/update-cikk', {
            id: currentArticle?.Id || articleId,
            cim: title,
            tartalom: content
        });

        submitBtn.disabled = false;
        submitBtn.textContent = "Mentés";

        if (!response.ok) {
            alert(response.data.message || "Hiba történt a cikk módosításakor.");
            return;
        }

        closeModal();
        await renderArticleEnlarged(articleId);
    });
}

function initDeleteModal(articleId) {
    const modal = document.getElementById("deleteArticleModal");
    const openButton = document.getElementById("deleteArticleButton");
    const closeButton = document.getElementById("deleteArticleModalCloseButton");
    const cancelButton = document.getElementById("deleteArticleModalCancelButton");
    const confirmButton = document.getElementById("deleteArticleModalConfirmButton");

    function openModal() {
        modal.classList.add("open");
    }

    function closeModal() {
        modal.classList.remove("open");
    }

    openButton.addEventListener("click", openModal);
    closeButton.addEventListener("click", closeModal);
    cancelButton.addEventListener("click", closeModal);

    modal.addEventListener("click", (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal.classList.contains("open")) {
            closeModal();
        }
    });

    confirmButton.addEventListener("click", async () => {
        confirmButton.disabled = true;
        confirmButton.textContent = "Törlés...";

        const response = await apiPost('/api/post/delete-cikk', {
            id: currentArticle?.Id || articleId
        });

        if (!response.ok) {
            confirmButton.disabled = false;
            confirmButton.textContent = "Törlés";
            alert(response.data.message || "Hiba történt a cikk törlésekor.");
            return;
        }

        redirectTo("../articlesPage/articlesPage.html")
    });
}

function formatDateToHU(dateStr) {
    if (!dateStr) return "";

    return new Date(dateStr).toLocaleDateString("hu-HU", {
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}