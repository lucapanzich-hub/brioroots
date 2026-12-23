const STORE_CONFIG = {
  brandName: "𝑏𝑟𝑖𝑜𝑟𝑜𝑜𝑡𝑠",
  whatsappNumber: "5493644543061"
};

function formatPrice(value) {
  return "$" + value.toLocaleString("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}