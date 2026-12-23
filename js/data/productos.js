const PRODUCTS_DATA = [
  {
    id: 1,
    brand: "ELFBAR",
    name: "Elfbar BC10000",
    puffs: "10.000 Puffs",
    type: "Frutal",
    price: 26000,
    image: "", // Ej: "assets/img/productos/elfbar-bc10000.png"
    description: "Pantalla LED indicadora de batería y líquido. Calada suave.",
    flavors: [
      { name: "Watermelon Ice", stock: false }, // Ejemplo agotado
      { name: "Strawberry Kiwi", stock: true },
      { name: "Blue Razz Ice", stock: true },
      { name: "Grape Ice", stock: true }
    ]
  },
  {
    id: 2,
    brand: "IGNITE",
    name: "Ignite V80",
    puffs: "8.000 Puffs",
    type: "Ice",
    price: 25000,
    image: "",
    description: "Diseño metálico compacto con sabor intenso hasta la última calada.",
    flavors: [
      { name: "Menthol", stock: true },
      { name: "Icy Mint", stock: true },
      { name: "Watermelon Ice", stock: true },
      { name: "Green Apple", stock: true }
    ]
  },
  {
    id: 3,
    brand: "ELFBAR",
    name: "Elfbar Ice King 30K",
    puffs: "30.000 Puffs",
    type: "Ice",
    price: 34000,
    image: "",
    description: "Control de nivel de frío regulable y batería recargable USB-C.",
    flavors: [
      { name: "Miami Mint", stock: true },
      { name: "Blue Razz Ice", stock: true },
      { name: "Sour Apple Ice", stock: true },
      { name: "Cherry Strazz", stock: true }
    ]
  },
  {
    id: 4,
    brand: "IGNITE",
    name: "Ignite V150",
    puffs: "15.000 Puffs",
    type: "Frutal",
    price: 31000,
    image: "",
    description: "Pantalla inteligente y flujo de aire ajustable de alto rendimiento.",
    flavors: [
      { name: "Strawberry Banana", stock: true },
      { name: "Dragon Fruit Lemonade", stock: true },
      { name: "Berry Blast", stock: true },
      { name: "Peach Ice", stock: true }
    ]
  },
  {
    id: 5,
    brand: "ELFBAR",
    name: "Elfbar TE6000",
    puffs: "6.000 Puffs",
    type: "Dulce",
    price: 22000,
    image: "",
    description: "Ultra silencioso, liviano y recargable.",
    flavors: [
      { name: "Strawberry Ice Cream", stock: true },
      { name: "Vanilla Ice Cream", stock: true },
      { name: "Cotton Candy", stock: false },
      { name: "Juicy Peach", stock: true }
    ]
  },
  {
    id: 6,
    brand: "IGNITE",
    name: "Ignite V50",
    puffs: "5.000 Puffs",
    type: "Dulce",
    price: 21000,
    image: "",
    description: "Clásico ergonómico de Ignite, práctico y de gran duración.",
    // Si todos están en false, la tarjeta se marca "SIN STOCK" y se bloquea el botón
    flavors: [
      { name: "Banana Ice", stock: true },
      { name: "Strawberry Cheesecake", stock: true },
      { name: "Watermelon Bubblegum", stock: true },
      { name: "Aloe Grape", stock: true }
    ]
  }
];