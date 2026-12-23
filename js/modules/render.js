let toastTimer = null;

function normalizeFlavor(flavor) {
  return typeof flavor === "string" ? { name: flavor, stock: true } : flavor;
}

function renderProducts(list) {
  const grid = document.getElementById("productsGrid");
  const resultsCount = document.getElementById("resultsCount");

  resultsCount.textContent = `Mostrando ${list.length} producto${list.length !== 1 ? "s" : ""}`;

  if (list.length === 0) {
    grid.innerHTML = `<p style="color: var(--text-muted); grid-column: 1/-1;">No se encontraron productos con esos filtros.</p>`;
    return;
  }

  grid.innerHTML = list
    .map((prod) => {
      const normalizedFlavors = prod.flavors.map(normalizeFlavor);
      const firstAvailableIndex = normalizedFlavors.findIndex((f) => f.stock);
      const hasStock = firstAvailableIndex !== -1;

      const optionsHtml = normalizedFlavors
        .map((f, idx) => {
          const isSelected = hasStock && idx === firstAvailableIndex;
          const label = f.stock ? f.name : `${f.name} — Sin stock`;
          return `<option value="${f.name}" ${f.stock ? "" : "disabled"} ${isSelected ? "selected" : ""}>${label}</option>`;
        })
        .join("");

      const visualHtml = prod.image
        ? `<img src="${prod.image}" alt="${prod.name}" class="product-img" />`
        : `<div class="device-silhouette">${prod.brand}</div>`;

      return `
        <article class="product-card ${hasStock ? "" : "out-of-stock"}">
          <div class="product-visual">
            <span class="brand-tag">${prod.brand}</span>
            <span class="puffs-tag">${prod.puffs}</span>
            ${visualHtml}
            ${hasStock ? "" : `<span class="stock-badge">SIN STOCK</span>`}
          </div>
          <div class="product-body">
            <h3 class="product-title">${prod.name}</h3>
            <p class="product-desc">${prod.description}</p>
            <div class="flavor-selector">
              <label for="flavor-${prod.id}">Elegí tu sabor:</label>
              <select id="flavor-${prod.id}" ${hasStock ? "" : "disabled"}>
                ${optionsHtml}
              </select>
            </div>
            <div class="product-price">${formatPrice(prod.price)}</div>
            <button
              class="btn-buy"
              onclick="addToCart(${prod.id})"
              ${hasStock ? "" : "disabled"}
            >
              ${hasStock ? "AGREGAR AL PEDIDO" : "SIN STOCK"}
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

function showToast(text) {
  const toastEl = document.getElementById("toast");
  toastEl.textContent = text;
  toastEl.classList.add("show");

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2400);
}