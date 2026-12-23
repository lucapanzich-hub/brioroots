let currentFilters = {
  brand: "ALL",
  type: "ALL",
  search: "",
  minPrice: null,
  maxPrice: null,
  sort: "default"
};
let searchTrackTimer = null;

function countActiveFilters() {
  let count = 0;
  if (currentFilters.brand !== "ALL") count += 1;
  if (currentFilters.type !== "ALL") count += 1;
  if (currentFilters.minPrice !== null || currentFilters.maxPrice !== null) count += 1;
  return count;
}

function updateMobileFiltersLabel() {
  const sidebar = document.getElementById("filtersSidebar");
  const label = document.getElementById("toggleFiltersLabel");
  if (!sidebar || !label) return;

  const isOpen = sidebar.classList.contains("mobile-open");
  const activeCount = countActiveFilters();

  if (isOpen) {
    label.textContent = "OCULTAR FILTROS";
  } else {
    label.textContent = activeCount > 0 ? `FILTROS (${activeCount})` : "FILTROS";
  }
}

function applyFilters() {
  let filtered = PRODUCTS_DATA.filter((prod) => {
    const matchBrand = currentFilters.brand === "ALL" || prod.brand === currentFilters.brand;
    const matchType = currentFilters.type === "ALL" || prod.type === currentFilters.type;
    const query = currentFilters.search.toLowerCase();
    const matchSearch =
      prod.name.toLowerCase().includes(query) ||
      prod.brand.toLowerCase().includes(query) ||
      prod.flavors.some((f) => {
        const flavorName = typeof f === "string" ? f : f.name;
        return flavorName.toLowerCase().includes(query);
      });
    const matchMin = currentFilters.minPrice === null || prod.price >= currentFilters.minPrice;
    const matchMax = currentFilters.maxPrice === null || prod.price <= currentFilters.maxPrice;
    return matchBrand && matchType && matchSearch && matchMin && matchMax;
  });

  if (currentFilters.sort === "price-asc") filtered.sort((a, b) => a.price - b.price);
  if (currentFilters.sort === "price-desc") filtered.sort((a, b) => b.price - a.price);

  updateMobileFiltersLabel();
  renderProducts(filtered);
}

function syncFilterButtons(selector, attr, value) {
  document.querySelectorAll(`${selector} .filter-chip`).forEach((btn) => {
    btn.classList.toggle("active", btn.dataset[attr] === value);
  });
}

function initFilters() {
  const toggleBtn = document.getElementById("toggleFiltersBtn");
  const sidebar = document.getElementById("filtersSidebar");

  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener("click", () => {
      const isOpen = sidebar.classList.toggle("mobile-open");
      toggleBtn.setAttribute("aria-expanded", String(isOpen));
      updateMobileFiltersLabel();
    });
  }

  document.querySelectorAll("#brandFilters .filter-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilters.brand = btn.dataset.brand;
      syncFilterButtons("#brandFilters", "brand", currentFilters.brand);
      applyFilters();
      trackEvent("filter_change", { filter: "brand", value: currentFilters.brand });
    });
  });

  document.querySelectorAll("#flavorTypeFilters .filter-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilters.type = btn.dataset.type;
      syncFilterButtons("#flavorTypeFilters", "type", currentFilters.type);
      applyFilters();
      trackEvent("filter_change", { filter: "type", value: currentFilters.type });
    });
  });

  document.getElementById("searchInput").addEventListener("input", (e) => {
    currentFilters.search = e.target.value;
    applyFilters();

    if (searchTrackTimer) clearTimeout(searchTrackTimer);
    const term = e.target.value.trim();
    if (term.length >= 2) {
      searchTrackTimer = setTimeout(() => {
        trackEvent("search", { query: term.slice(0, 80) });
      }, 800);
    }
  });

  document.getElementById("applyPriceBtn").addEventListener("click", () => {
    const minVal = document.getElementById("minPrice").value;
    const maxVal = document.getElementById("maxPrice").value;
    currentFilters.minPrice = minVal !== "" ? Number(minVal) : null;
    currentFilters.maxPrice = maxVal !== "" ? Number(maxVal) : null;
    applyFilters();
    trackEvent("filter_change", { filter: "price", min: currentFilters.minPrice, max: currentFilters.maxPrice });
  });

  document.getElementById("resetFiltersBtn").addEventListener("click", () => {
    currentFilters = { brand: "ALL", type: "ALL", search: "", minPrice: null, maxPrice: null, sort: "default" };
    document.getElementById("searchInput").value = "";
    document.getElementById("minPrice").value = "";
    document.getElementById("maxPrice").value = "";
    document.getElementById("sortSelect").value = "default";
    syncFilterButtons("#brandFilters", "brand", "ALL");
    syncFilterButtons("#flavorTypeFilters", "type", "ALL");
    applyFilters();
  });

  document.getElementById("sortSelect").addEventListener("change", (e) => {
    currentFilters.sort = e.target.value;
    applyFilters();
  });
}