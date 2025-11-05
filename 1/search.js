document.addEventListener("DOMContentLoaded", function () {
    const searchBtn = document.getElementById("librarySearchBtn");
    const searchInput = document.getElementById("librarySearchInput");
    const libraryItems = document.querySelectorAll(".library-item");

    if (searchBtn && searchInput) {
        searchBtn.addEventListener("click", function () {
            if (searchInput.style.display === "none" || !searchInput.style.display) {
                searchInput.style.display = "inline-block";
                searchInput.focus();
            } else {
                searchInput.value = "";
                searchInput.style.display = "none";
                libraryItems.forEach(item => item.style.display = "");
            }
        });

        searchInput.addEventListener("input", function () {
            const keyword = searchInput.value.trim().toLowerCase();
            libraryItems.forEach(item => {
                const title = item.querySelector(".item-title")?.textContent.toLowerCase() || "";
                const subtitle = item.querySelector(".item-subtitle")?.textContent.toLowerCase() || "";
                if (title.includes(keyword) || subtitle.includes(keyword)) {
                    item.style.display = "";
                } else {
                    item.style.display = "none";
                }
            });
        });
    }
});