function initMegaMenu() {
  const toggle = document.getElementById("categoriesToggle");
  const menu = document.getElementById("megaMenu");

  toggle.addEventListener("click", (e) => {
    e.stopPropagation();
    menu.classList.toggle("open");
  });

  document.addEventListener("click", () => menu.classList.remove("open"));

  menu.querySelectorAll("a[data-brand]").forEach((link) => {
    link.addEventListener("click", () => {
      currentFilters.brand = link.dataset.brand;
      syncFilterButtons("#brandFilters", "brand", currentFilters.brand);
      applyFilters();
    });
  });

  menu.querySelectorAll("a[data-category]").forEach((link) => {
    link.addEventListener("click", () => {
      currentFilters.type = link.dataset.category;
      syncFilterButtons("#flavorTypeFilters", "type", currentFilters.type);
      applyFilters();
    });
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  initDb();
  initMegaMenu();
  initFilters();
  initProductGridEvents();
  initCartEvents();
  initWhatsappOrder();
  updateCartUI();
  applyFilters();

  registerVisit();

  const loadedFromDb = await loadCatalogFromDb();
  if (loadedFromDb) {
    syncCartPricesWithCatalog();
    applyFilters();
  }
});