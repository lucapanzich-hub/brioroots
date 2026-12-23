function initWhatsappOrder() {
  document.getElementById("sendWhatsappBtn").addEventListener("click", () => {
    if (cart.length === 0) {
      showToast("Agregá al menos un producto antes de enviar el pedido.");
      return;
    }

    const data = getCheckoutData();

    if (!data.name) {
      showCheckoutError("nameField", "Ingresá tu nombre para armar el pedido.");
      document.getElementById("customerName").focus();
      return;
    }

    if (data.delivery === "Envío a domicilio" && !data.address) {
      showCheckoutError("addressField", "Indicá tu dirección o barrio para el envío.");
      document.getElementById("customerAddress").focus();
      return;
    }

    clearCheckoutErrors();
    saveCheckoutData();

    let message = `Hola *${STORE_CONFIG.brandName}*! Quiero solicitar el siguiente pedido:\n\n`;
    let total = 0;

    cart.forEach((item) => {
      const subtotal = item.price * item.qty;
      total += subtotal;
      message += `• ${item.qty}x *${item.name}* — Sabor: _${item.flavor}_ (${formatPrice(subtotal)})\n`;
    });

    const deliveryLine =
      data.delivery === "Envío a domicilio"
        ? `${data.delivery} (${data.address})`
        : data.delivery;

    message += `\n*Total estimado:* ${formatPrice(total)}`;
    message += `\n\n*Datos del pedido:*`;
    message += `\n• Nombre: ${data.name}`;
    message += `\n• Entrega: ${deliveryLine}`;
    message += `\n• Pago: ${data.payment}`;
    message += `\n\nQuedo atento a confirmación de stock y entrega. Gracias!`;

    const url = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    showPostOrderBox();
  });
}