const CART_STORAGE_KEY = "brioroots_cart";
const CHECKOUT_STORAGE_KEY = "brioroots_checkout";

function safeParseStorage(key, fallback) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key));
    return parsed ?? fallback;
  } catch (_) {
    return fallback;
  }
}

let cart = safeParseStorage(CART_STORAGE_KEY, []);
if (!Array.isArray(cart)) cart = [];

function saveCart() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function getFlavorStockInfo(productId, flavorName) {
  const product = PRODUCTS_DATA.find((p) => p.id === productId);
  if (!product) return null;
  const flavors = product.flavors.map(normalizeFlavor);
  return flavors.find((f) => f.name === flavorName) || null;
}

function syncCartPricesWithCatalog() {
  let changed = false;
  cart = cart.map((item) => {
    const product = PRODUCTS_DATA.find((p) => p.id === item.id);
    if (!product) return item;
    if (item.price !== product.price || item.name !== product.name) {
      changed = true;
      return { ...item, price: product.price, name: product.name, brand: product.brand };
    }
    return item;
  });
  if (changed) {
    saveCart();
    updateCartUI();
  }
}

function getCheckoutData() {
  return {
    name: document.getElementById("customerName").value.trim(),
    delivery: document.getElementById("deliveryMethod").value,
    address: document.getElementById("customerAddress").value.trim(),
    payment: document.getElementById("paymentMethod").value
  };
}

function saveCheckoutData() {
  localStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify(getCheckoutData()));
}

function toggleAddressField() {
  const delivery = document.getElementById("deliveryMethod").value;
  document.getElementById("addressField").hidden = delivery !== "Envío a domicilio";
}

function clearCheckoutErrors() {
  document.getElementById("nameField").classList.remove("has-error");
  document.getElementById("addressField").classList.remove("has-error");
  const errorEl = document.getElementById("checkoutError");
  errorEl.textContent = "";
  errorEl.hidden = true;
}

function showCheckoutError(fieldId, message) {
  clearCheckoutErrors();
  if (fieldId) {
    const fieldEl = document.getElementById(fieldId);
    if (fieldEl) fieldEl.classList.add("has-error");
  }
  const errorEl = document.getElementById("checkoutError");
  errorEl.textContent = message;
  errorEl.hidden = false;
}

function loadCheckoutData() {
  const saved = safeParseStorage(CHECKOUT_STORAGE_KEY, {});
  if (saved.name) document.getElementById("customerName").value = saved.name;
  if (saved.delivery) document.getElementById("deliveryMethod").value = saved.delivery;
  if (saved.address) document.getElementById("customerAddress").value = saved.address;
  if (saved.payment) document.getElementById("paymentMethod").value = saved.payment;
  toggleAddressField();
}

function showPostOrderBox({ pedidoId = null, whatsappUrl = "", showFallback = false } = {}) {
  const msgEl = document.getElementById("postOrderMessage");
  const linkEl = document.getElementById("whatsappFallbackLink");

  msgEl.textContent = pedidoId
    ? `Pedido #${String(pedidoId).padStart(4, "0")} guardado. ¿Ya lo enviaste por WhatsApp?`
    : "¿Ya enviaste el pedido por WhatsApp?";

  if (whatsappUrl && showFallback) {
    linkEl.href = whatsappUrl;
    linkEl.hidden = false;
  } else {
    linkEl.hidden = true;
  }

  document.getElementById("postOrderBox").hidden = false;
}

function hidePostOrderBox() {
  document.getElementById("postOrderBox").hidden = true;
  document.getElementById("whatsappFallbackLink").hidden = true;
}

function addToCart(productId) {
  const product = PRODUCTS_DATA.find((p) => p.id === productId);
  if (!product) return;

  const flavors = product.flavors.map(normalizeFlavor);
  const flavorSelect = document.getElementById(`flavor-${productId}`);
  const selectedName = flavorSelect ? flavorSelect.value : (flavors.find((f) => f.stock)?.name || "");
  const flavorObj = flavors.find((f) => f.name === selectedName);

  if (!flavorObj || !flavorObj.stock) {
    showToast("Ese sabor está sin stock por el momento.");
    return;
  }

  const existing = cart.find((item) => item.id === productId && item.flavor === selectedName);
  if (existing) {
    if (flavorObj.stockQty !== null && existing.qty >= flavorObj.stockQty) {
      showToast(`Solo quedan ${flavorObj.stockQty} unidades de ${selectedName}.`);
      return;
    }
    existing.qty += 1;
  } else {
    cart.push({
      id: product.id,
      brand: product.brand,
      name: product.name,
      flavor: selectedName,
      price: product.price,
      qty: 1
    });
  }

  hidePostOrderBox();
  saveCart();
  updateCartUI();
  showToast(`Agregado: ${product.name} (${selectedName})`);
  trackEvent("add_to_cart", { producto_id: product.id, name: product.name, flavor: selectedName });
}

function changeQty(index, delta) {
  const item = cart[index];
  if (!item) return;

  if (delta > 0) {
    const flavorInfo = getFlavorStockInfo(item.id, item.flavor);
    if (flavorInfo && flavorInfo.stockQty !== null && item.qty >= flavorInfo.stockQty) {
      showToast(`Máximo disponible: ${flavorInfo.stockQty} unidades.`);
      return;
    }
  }

  item.qty += delta;
  if (item.qty <= 0) cart.splice(index, 1);
  hidePostOrderBox();
  saveCart();
  updateCartUI();
}

function removeItem(index) {
  const removed = cart[index];
  if (!removed) return;
  cart.splice(index, 1);
  hidePostOrderBox();
  saveCart();
  updateCartUI();
  trackEvent("remove_from_cart", { producto_id: removed.id, flavor: removed.flavor });
}

function clearCart(showFeedback = true) {
  cart = [];
  saveCart();
  hidePostOrderBox();
  clearCheckoutErrors();
  updateCartUI();
  if (showFeedback) {
    showToast("Carrito vaciado.");
    trackEvent("clear_cart");
  }
}

function updateCartUI() {
  const container = document.getElementById("cartItemsContainer");
  const checkoutSection = document.getElementById("checkoutSection");
  const clearCartBtn = document.getElementById("clearCartBtn");
  const totalItems = cart.reduce((acc, item) => acc + item.qty, 0);
  const totalAmount = cart.reduce((acc, item) => acc + item.price * item.qty, 0);

  document.getElementById("cartCount").textContent = totalItems;
  document.getElementById("cartTotal").textContent = formatPrice(totalAmount);

  const isEmpty = cart.length === 0;
  checkoutSection.hidden = isEmpty;
  clearCartBtn.hidden = isEmpty;

  if (isEmpty) {
    container.innerHTML = `<p class="empty-cart-msg">Tu carrito está vacío.</p>`;
    hidePostOrderBox();
    return;
  }

  container.innerHTML = cart
    .map(
      (item, index) => `
      <div class="cart-item">
        <div class="cart-item-top">
          <div>
            <div class="cart-item-name">${escapeHtml(item.name)}</div>
            <div class="cart-item-flavor">Sabor: ${escapeHtml(item.flavor)}</div>
          </div>
          <button type="button" class="remove-item-btn" data-action="remove" data-index="${index}" aria-label="Quitar producto">&times;</button>
        </div>
        <div class="cart-item-bottom">
          <div class="qty-controls">
            <button type="button" data-action="dec" data-index="${index}" aria-label="Restar cantidad">-</button>
            <span>${item.qty}</span>
            <button type="button" data-action="inc" data-index="${index}" aria-label="Sumar cantidad">+</button>
          </div>
          <strong>${formatPrice(item.price * item.qty)}</strong>
        </div>
      </div>
    `
    )
    .join("");
}

function initCartEvents() {
  const drawer = document.getElementById("cartDrawer");
  const overlay = document.getElementById("cartOverlay");

  document.getElementById("openCartBtn").addEventListener("click", () => {
    drawer.classList.add("open");
    overlay.classList.add("open");
  });

  const closeCart = () => {
    drawer.classList.remove("open");
    overlay.classList.remove("open");
  };

  document.getElementById("closeCartBtn").addEventListener("click", closeCart);
  overlay.addEventListener("click", closeCart);

  document.getElementById("cartItemsContainer").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const index = Number(btn.dataset.index);
    const action = btn.dataset.action;
    if (action === "remove") removeItem(index);
    if (action === "dec") changeQty(index, -1);
    if (action === "inc") changeQty(index, 1);
  });

  document.getElementById("clearCartBtn").addEventListener("click", () => clearCart(true));
  document.getElementById("confirmClearAfterOrderBtn").addEventListener("click", () => clearCart(true));
  document.getElementById("dismissPostOrderBtn").addEventListener("click", hidePostOrderBox);

  document.getElementById("deliveryMethod").addEventListener("change", () => {
    toggleAddressField();
    clearCheckoutErrors();
    saveCheckoutData();
  });

  ["customerName", "customerAddress", "paymentMethod"].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener("input", () => {
      clearCheckoutErrors();
      saveCheckoutData();
    });
    el.addEventListener("change", saveCheckoutData);
  });

  loadCheckoutData();
}