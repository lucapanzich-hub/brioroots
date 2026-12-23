const STORE_CONFIG = {
  brandName: "brioroots",
  whatsappNumber: "5493644543061",
  supabaseUrl: "https://jrsmnhqicosiceubysqy.supabase.co",
  supabaseAnonKey: "sb_publishable_rMqjCpsmlNZuwk3fxdcFxw_b6-D9DWl"
};

function formatPrice(value) {
  return "$" + Number(value).toLocaleString("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}