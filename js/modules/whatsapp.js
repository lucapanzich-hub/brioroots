function initWhatsappOrder() {
  const sendBtn = document.getElementById("sendWhatsappBtn");

  sendBtn.addEventListener("click", async () => {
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

    sendBtn.disabled = true;
    const originalLabel = sendBtn.textContent;
    sendBtn.textContent = "GUARDANDO PEDIDO...";

    try {
      const dbResult = await saveOrderToDb({
        ...data,
        items: cart.map((item) => ({
          producto_id: item.id,
          flavor: item.flavor,
          qty: item.qty
        }))
      });

      if (!dbResult.ok && !dbResult.skipped && !dbResult.networkError) {
        showCheckoutError(null, dbResult.error);
        const reloaded = await loadCatalogFromDb();
        if (reloaded) {
          syncCartPricesWithCatalog();
          applyFilters();
        }
        return;
      }

      const pedidoId = dbResult.ok ? dbResult.pedidoId : null;
      let message = pedidoId
        ? `Hola *${STORE_CONFIG.brandName}*! Quiero solicitar el pedido *#${String(pedidoId).padStart(4, "0")}*:\n\n`
        : `Hola *${STORE_CONFIG.brandName}*! Quiero solicitar el siguiente pedido:\n\n`;

      let total = 0;

      if (dbResult.ok && dbResult.items.length > 0) {
        dbResult.items.forEach((item) => {
          message += `• ${item.qty}x *${item.producto}* — Sabor: _${item.sabor}_ (${formatPrice(item.subtotal)})\n`;
        });
        total = dbResult.total;
      } else {
        cart.forEach((item) => {
          const subtotal = item.price * item.qty;
          total += subtotal;
          message += `• ${item.qty}x *${item.name}* — Sabor: _${item.flavor}_ (${formatPrice(subtotal)})\n`;
        });
      }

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

      trackEvent("whatsapp_click", { pedido_id: pedidoId });
      showPostOrderBox({ pedidoId, whatsappUrl: url, showFallback: true });

      if (dbResult.networkError) {
        showToast("No se pudo registrar el pedido ahora, pero podés enviarlo por WhatsApp.");
      }
    } finally {
      sendBtn.disabled = false;
      sendBtn.textContent = originalLabel;
    }
  });
}