const VISITOR_STORAGE_KEY = "brioroots_visitor_id";
let dbClient = null;

function getVisitorId() {
  let id = localStorage.getItem(VISITOR_STORAGE_KEY);
  if (!id || !/^vis_[A-Za-z0-9_-]{8,64}$/.test(id)) {
    const raw = (typeof crypto !== "undefined" && crypto.randomUUID)
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
    id = `vis_${raw}`.slice(0, 68);
    localStorage.setItem(VISITOR_STORAGE_KEY, id);
  }
  return id;
}

function detectDevice() {
  const ua = navigator.userAgent || "";
  if (/iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua)) return "tablet";
  if (navigator.userAgentData?.mobile || /Mobi|Android|iPhone|iPod|IEMobile|Opera Mini/i.test(ua)) return "celular";
  return "pc";
}

function detectBrowserName() {
  const ua = navigator.userAgent || "";
  if (/Instagram/i.test(ua)) return "Instagram App";
  if (/WhatsApp/i.test(ua)) return "WhatsApp App";
  if (/Edg\//i.test(ua)) return "Edge";
  if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) return "Chrome";
  if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) return "Safari";
  if (/Firefox\//i.test(ua)) return "Firefox";
  return "Otro";
}

function detectOrigin() {
  const params = new URLSearchParams(window.location.search);
  const tag = (params.get("origen") || params.get("utm_source") || "").toLowerCase().trim();
  const allowed = ["instagram", "whatsapp", "facebook", "tiktok", "google"];
  if (allowed.includes(tag)) return tag;
  if (tag === "ig") return "instagram";
  if (tag === "wsp" || tag === "wa") return "whatsapp";

  const ua = navigator.userAgent || "";
  if (/Instagram/i.test(ua)) return "instagram";
  if (/WhatsApp/i.test(ua)) return "whatsapp";
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return "facebook";
  if (/TikTok|BytedanceWebview/i.test(ua)) return "tiktok";

  const ref = (document.referrer || "").toLowerCase();
  if (!ref) return "directo";
  if (ref.includes("instagram.com")) return "instagram";
  if (ref.includes("whatsapp.com") || ref.includes("wa.me")) return "whatsapp";
  if (ref.includes("facebook.com") || ref.includes("fb.com")) return "facebook";
  if (ref.includes("tiktok.com")) return "tiktok";
  if (ref.includes("google.")) return "google";
  return "otro";
}

function initDb() {
  const url = (STORE_CONFIG.supabaseUrl || "").trim();
  const key = (STORE_CONFIG.supabaseAnonKey || "").trim();

  if (!url || !key || !window.supabase || typeof window.supabase.createClient !== "function") {
    dbClient = null;
    return false;
  }

  try {
    // Sin sesiones de Auth en el navegador (arquitectura espejo sin login)
    dbClient = window.supabase.createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false
      }
    });
    return true;
  } catch (err) {
    console.warn("No se pudo inicializar Supabase:", err);
    dbClient = null;
    return false;
  }
}

function isDbEnabled() {
  return Boolean(dbClient);
}

async function loadCatalogFromDb() {
  if (!isDbEnabled()) return false;

  try {
    const { data, error } = await dbClient
      .from("productos")
      .select("id, brand, name, puffs, type, price, image, description, sabores(id, name, stock_qty, active)")
      .eq("active", true)
      .order("id", { ascending: true });

    if (error || !Array.isArray(data) || data.length === 0) {
      if (error) console.warn("Error leyendo catálogo desde Supabase:", error.message);
      return false;
    }

    const mapped = data.map((row) => ({
      id: Number(row.id),
      brand: row.brand,
      name: row.name,
      puffs: row.puffs || "",
      type: row.type,
      price: Number(row.price),
      image: row.image || "",
      description: row.description || "",
      flavors: (row.sabores || [])
        .filter((s) => s.active !== false)
        .sort((a, b) => a.id - b.id)
        .map((s) => ({
          id: Number(s.id),
          name: s.name,
          stock: Number(s.stock_qty) > 0,
          stockQty: Number(s.stock_qty)
        }))
    }));

    PRODUCTS_DATA.splice(0, PRODUCTS_DATA.length, ...mapped);
    return true;
  } catch (err) {
    console.warn("Sin conexión con Supabase, usando catálogo local:", err);
    return false;
  }
}

async function registerVisit() {
  if (!isDbEnabled()) return;
  try {
    await dbClient.rpc("registrar_visita", {
      p_visitor_id: getVisitorId(),
      p_dispositivo: detectDevice(),
      p_origen: detectOrigin(),
      p_navegador: detectBrowserName()
    });
  } catch (_) {
    // Registro silencioso para no afectar la navegación
  }
}

async function saveOrderToDb(orderPayload) {
  if (!isDbEnabled()) return { ok: false, skipped: true };

  try {
    const { data, error } = await dbClient.rpc("crear_pedido", {
      p_customer_name: orderPayload.name,
      p_delivery_method: orderPayload.delivery,
      p_customer_address: orderPayload.address,
      p_payment_method: orderPayload.payment,
      p_items: orderPayload.items,
      p_visitor_id: getVisitorId()
    });

    if (error) {
      const msg = error.message || "Error al guardar el pedido";
      const isNetwork = /failed to fetch|networkerror|load failed/i.test(msg);
      return {
        ok: false,
        skipped: false,
        networkError: isNetwork,
        error: msg
      };
    }

    return {
      ok: true,
      pedidoId: data.pedido_id,
      total: Number(data.total),
      items: data.items || []
    };
  } catch (err) {
    return { ok: false, skipped: false, networkError: true, error: String(err) };
  }
}

async function trackEvent(eventType, payload = {}) {
  if (!isDbEnabled()) return;
  try {
    await dbClient.rpc("registrar_evento", {
      p_visitor_id: getVisitorId(),
      p_event_type: eventType,
      p_payload: payload
    });
  } catch (_) {
    // Registro silencioso
  }
}