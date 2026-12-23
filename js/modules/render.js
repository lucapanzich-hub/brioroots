let toastTimer = null;

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizeFlavor(flavor) {
  if (typeof flavor === "string") {
    return { name: flavor, stock: true, stockQty: null };
  }
  const hasQty = typeof flavor.stockQty === "number" && !Number.isNaN(flavor.stockQty);
  return {
    id: flavor.id ?? null,
    name: flavor.name,
    stock: hasQty ? flavor.stockQty > 0 : Boolean(flavor.stock),
    stockQty: hasQty ? flavor.stockQty : null
  };
}

function renderProducts(list) {
  const grid = document.getElementById("productsGrid");
  const resultsCount = document.getElementById("resultsCount");

  resultsCount.textContent = `Mostrando ${list.length} producto${list.length !== 1 ? "s" : ""}`;

  if (list.length === 0) {
    grid.innerHTML = `<p class="empty-catalog-msg">No se encontraron productos con esos filtros.</p>`;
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
          let label = f.name;
          if (!f.stock) {
            label = `${f.name} — Sin stock`;
          } else if (f.stockQty !== null && f.stockQty <= 2) {
            label = `${f.name} (últimas ${f.stockQty})`;
          }
          return `<option value="${escapeHtml(f.name)}" ${f.stock ? "" : "disabled"} ${isSelected ? "selected" : ""}>${escapeHtml(label)}</option>`;
        })
        .join("");

      const visualHtml = prod.image
        ? `<img src="${escapeHtml(prod.image)}" alt="${escapeHtml(prod.name)}" class="product-img" />`
        : `<div class="device-silhouette">${escapeHtml(prod.brand)}</div>`;

      return `
        <article class="product-card ${hasStock ? "" : "out-of-stock"}">
          <div class="product-visual">
            <span class="brand-tag">${escapeHtml(prod.brand)}</span>
            <span class="puffs-tag">${escapeHtml(prod.puffs)}</span>
            ${visualHtml}
            ${hasStock ? "" : `<span class="stock-badge">SIN STOCK</span>`}
          </div>
          <div class="product-body">
            <h3 class="product-title">${escapeHtml(prod.name)}</h3>
            <p class="product-desc">${escapeHtml(prod.description)}</p>
            <div class="flavor-selector">
              <label for="flavor-${prod.id}">Elegí tu sabor:</label>
              <select id="flavor-${prod.id}" ${hasStock ? "" : "disabled"}>
                ${optionsHtml}
              </select>
            </div>
            <div class="product-price">${formatPrice(prod.price)}</div>
            <button
              type="button"
              class="btn-buy"
              data-action="add-to-cart"
              data-id="${prod.id}"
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

function initProductGridEvents() {
  document.getElementById("productsGrid").addEventListener("click", (e) => {
    const btn = e.target.closest('button[data-action="add-to-cart"]');
    if (!btn || btn.disabled) return;
    addToCart(Number(btn.dataset.id));
  });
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