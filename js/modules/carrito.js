const CART_STORAGE_KEY = "brioroots_cart";
const CHECKOUT_STORAGE_KEY = "brioroots_checkout";

let cart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || [];

function saveCart() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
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
  const addressField = document.getElementById("addressField");
  addressField.hidden = delivery !== "Envío a domicilio";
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
  const fieldEl = document.getElementById(fieldId);
  if (fieldEl) fieldEl.classList.add("has-error");
  const errorEl = document.getElementById("checkoutError");
  errorEl.textContent = message;
  errorEl.hidden = false;
}

function loadCheckoutData() {
  const saved = JSON.parse(localStorage.getItem(CHECKOUT_STORAGE_KEY)) || {};
  if (saved.name) document.getElementById("customerName").value = saved.name;
  if (saved.delivery) document.getElementById("deliveryMethod").value = saved.delivery;
  if (saved.address) document.getElementById("customerAddress").value = saved.address;
  if (saved.payment) document.getElementById("paymentMethod").value = saved.payment;
  toggleAddressField();
}

function showPostOrderBox() {
  document.getElementById("postOrderBox").hidden = false;
}

function hidePostOrderBox() {
  document.getElementById("postOrderBox").hidden = true;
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
}

function changeQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  hidePostOrderBox();
  saveCart();
  updateCartUI();
}

function removeItem(index) {
  cart.splice(index, 1);
  hidePostOrderBox();
  saveCart();
  updateCartUI();
}

function clearCart(showFeedback = true) {
  cart = [];
  saveCart();
  hidePostOrderBox();
  clearCheckoutErrors();
  updateCartUI();
  if (showFeedback) showToast("Carrito vaciado.");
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
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-flavor">Sabor: ${item.flavor}</div>
          </div>
          <button class="remove-item-btn" onclick="removeItem(${index})">&times;</button>
        </div>
        <div class="cart-item-bottom">
          <div class="qty-controls">
            <button onclick="changeQty(${index}, -1)">-</button>
            <span>${item.qty}</span>
            <button onclick="changeQty(${index}, 1)">+</button>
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