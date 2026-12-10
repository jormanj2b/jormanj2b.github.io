'use strict';

// The screen palettes and subjects come from each project's published demo.
const portfolioProjects = [
  {
    index: "01",
    id: "reborde",
    title: { es: "Reborde", en: "Reborde" },
    category: { es: "Comercio & Alimentación", en: "Retail & Food" },
    filterKey: "comercio",
    description: { es: "Marca conceptual de masa para galletas con catálogo interactivo, dos sabores y seis recetas.", en: "Concept cookie dough brand with an interactive catalog, two flavors and six recipes. Demo in Spanish." },
    highlights: [
      { es: "Catálogo interactivo", en: "Interactive catalog" },
      { es: "Recetario dinámico", en: "Dynamic recipe collection" },
      { es: "Mobile-first", en: "Mobile-first" }
    ],
    demoUrl: { es: "https://jormanbravo.com/reborde/", en: "https://jormanbravo.com/reborde/" },
    caseStudyUrl: "#case-reborde",
    panelUrl: null,
    storeImage: "/reborde/assets/hero-768.webp",
    storeImageRetina: "/reborde/assets/hero.webp",
    deviceTheme: {
      phoneChassis: "#281432",
      phoneTrim: "#B48BD6",
      ambientGlow: "#B48BD6"
    },
    preview: {
      eyebrow: { es: "Masa artesanal para hornear", en: "Artisan cookie dough" },
      headline: { es: "El centro se derrite.", en: "The center melts." },
      lead: { es: "Masa artesanal para hornear en casa.", en: "Artisan cookie dough to bake at home." },
      section: { es: "La masa", en: "Cookie dough" },
      action: { es: "Ver la masa", en: "Explore the dough" },
      heroBg: "#FFF5DF",
      inkColor: "#281432",
      accentColor: "#281432",
      accentInk: "#FFCA62",
      photoPosition: "66% center"
    }
  },
  {
    index: "02",
    id: "atelier-trazo",
    title: { es: "ATELIER TRAZO", en: "ATELIER TRAZO" },
    category: { es: "Arquitectura & Interiorismo", en: "Architecture & Interiors" },
    filterKey: "servicios",
    description: { es: "Demo de interiorismo: recorrido SVG, visualizaciones y simulador de espacios.", en: "An interior design site with an interactive floor plan, room visualizations, and a materials simulator. Demo in Spanish." },
    highlights: [
      { es: "Plano SVG interactivo", en: "Interactive SVG floor plan" },
      { es: "Simulador de materiales", en: "Materials simulator" },
      { es: "Diseño editorial", en: "Editorial design" }
    ],
    demoUrl: { es: "https://jormanbravo.com/atelier-trazo/", en: "https://jormanbravo.com/atelier-trazo/" },
    caseStudyUrl: "#case-atelier-trazo",
    panelUrl: "https://jormanbravo.com/atelier-trazo/#admin-demo",
    storeImage: "/img/project-showcase/atelier-trazo-640.webp",
    storeImageRetina: "/atelier-trazo/renders/casa-oliva-general.webp",
    deviceTheme: {
      phoneChassis: "#16171A",
      phoneTrim: "#C8A97E",
      ambientGlow: "#9E6B4B"
    },
    preview: {
      eyebrow: { es: "El plano que cobra vida", en: "The floor plan comes to life" },
      headline: { es: "Del trazo a la materia.", en: "From sketch to material." },
      lead: { es: "Diseñamos espacios para vivir.", en: "We design spaces to live in." },
      section: { es: "Los proyectos", en: "Projects" },
      action: { es: "Ver proyectos", en: "Explore projects" },
      heroBg: "#0D0E10",
      inkColor: "#F4F3EF",
      accentColor: "#C8A97E",
      accentInk: "#0D0E10",
      photoPosition: "58% center"
    }
  },
  {
    index: "03",
    id: "hearth-and-crumb",
    title: { es: "Hearth & Crumb", en: "Hearth & Crumb" },
    category: { es: "Hostelería & Comercio", en: "Hospitality & Retail" },
    filterKey: "hosteleria",
    description: { es: "Pastelería de barrio con catálogo, bolsa, retiro en tienda y panel de gestión de muestra.", en: "A bakery site where customers can browse the menu, fill a cart, and try placing a pickup order." },
    highlights: [
      { es: "Carrito + Retiro", en: "Cart + pickup" },
      { es: "Panel de gestión", en: "Admin panel" },
      { es: "Stock en vivo", en: "Live inventory" }
    ],
    demoUrl: { es: "https://jormanbravo.com/hearth-and-crumb/", en: "https://jormanbravo.com/hearth-and-crumb/en.html" },
    caseStudyUrl: "#case-hearth-and-crumb",
    panelUrl: "https://jormanbravo.com/hearth-and-crumb/panel/",
    panelUrlEn: "https://jormanbravo.com/hearth-and-crumb/panel/?lang=en",
    storeImage: "/hearth-and-crumb/assets/shop-red-velvet-showcase-640.webp",
    storeImageRetina: "/hearth-and-crumb/assets/shop-red-velvet-showcase.webp",
    deviceTheme: {
      phoneChassis: "#1B3022",
      phoneTrim: "#C5B396",
      ambientGlow: "#1B3022"
    },
    preview: {
      eyebrow: { es: "Pastelería de barrio · Doral, Florida", en: "Neighborhood patisserie · Doral, Florida" },
      headline: { es: "Algo dulce. Para llevar.", en: "Something sweet. To go." },
      lead: { es: "Tortas para celebrar y dulces para compartir.", en: "Celebration cakes and sweets to share." },
      section: { es: "El catálogo", en: "The catalog" },
      action: { es: "Ver catálogo", en: "View catalog" },
      heroBg: "#EFECE6",
      inkColor: "#1B3022",
      accentColor: "#1B3022",
      accentInk: "#FAF9F6",
      photoPosition: "55% center"
    }
  },
  {
    index: "04",
    id: "corte-norte",
    title: { es: "Corte & Estilo Barbería", en: "Corte & Estilo Barbershop" },
    category: { es: "Reservas & Bienestar", en: "Bookings & Wellness" },
    filterKey: "reservas",
    description: { es: "Barbería clásica en Little Havana con carta de servicios, elección de barbero y horarios, y descarga de la cita (.ics).", en: "A classic barbershop in Little Havana with service, barber, and time selection and a calendar download (.ics)." },
    highlights: [
      { es: "Agenda en 4 pasos", en: "Four-step booking" },
      { es: "Exportación .ics", en: ".ics export" },
      { es: "Resumen por WhatsApp", en: "WhatsApp summary" }
    ],
    demoUrl: { es: "https://jormanbravo.com/demo-barberia/?lang=es", en: "https://jormanbravo.com/demo-barberia/?lang=en" },
    caseStudyUrl: "#case-corte-norte",
    panelUrl: null,
    storeImage: "/img/project-showcase/corte-estilo-800.webp",
    storeImageRetina: "/img/project-showcase/corte-estilo-1536.webp",
    screenCaptures: {
      es: { laptop: "/img/project-shots/barberia-desktop-es.png", phone: "/img/project-shots/barberia-mobile-es.png" },
      en: { laptop: "/img/project-shots/barberia-desktop-en.png", phone: "/img/project-shots/barberia-mobile-en.png" }
    },
    deviceTheme: {
      phoneChassis: "#1A1A1A",
      phoneTrim: "#C5A059",
      ambientGlow: "#C5A059"
    },
    preview: {
      eyebrow: { es: "Little Havana · Miami", en: "Little Havana · Miami" },
      headline: { es: "Corte, estilo y conversación.", en: "Cut, style, and conversation." },
      lead: { es: "Barbería de herencia y afeitado tradicional.", en: "Heritage barbering and traditional shaves." },
      section: { es: "Los servicios", en: "Services" },
      action: { es: "Reservar turno", en: "Book an appointment" },
      heroBg: "#1A1A1A",
      inkColor: "#F9F5EE",
      accentColor: "#C5A059",
      accentInk: "#1A1A1A",
      photoPosition: "60% center"
    }
  },
  {
    index: "05",
    id: "cafe-almendro",
    title: { es: "Café Almendro", en: "Almond Tree Café" },
    category: { es: "Hostelería & QR", en: "Hospitality & QR" },
    filterKey: "hosteleria",
    description: { es: "Carta digital QR por mesa (?mesa=7) y panel administrativo para actualizar precios, platos y horario.", en: "A QR menu for each table, plus a dashboard to update dishes, prices, and opening hours." },
    highlights: [
      { es: "Carta QR por mesa", en: "Table QR menu" },
      { es: "Panel de precios", en: "Price management panel" },
      { es: "Sin apps externas", en: "No external apps" }
    ],
    demoUrl: { es: "https://jormanbravo.com/demo-cafe/?mesa=7", en: "https://jormanbravo.com/demo-cafe/en/?mesa=7" },
    caseStudyUrl: "#case-cafe-almendro",
    panelUrl: "https://jormanbravo.com/demo-cafe/panel/",
    panelUrlEn: "https://jormanbravo.com/demo-cafe/en/panel/",
    storeImage: "/img/project-showcase/cafe-almendro-800.webp",
    storeImageRetina: "/img/project-showcase/cafe-almendro-1600.webp",
    deviceTheme: {
      phoneChassis: "#28483D",
      phoneTrim: "#E9C57E",
      ambientGlow: "#E9C57E"
    },
    preview: {
      eyebrow: { es: "Alameda de Hércules · Sevilla", en: "Alameda de Hércules · Seville" },
      headline: { es: "Buenos días. Buen café.", en: "Good mornings. Great coffee." },
      lead: { es: "Masa madre, café de especialidad y desayunos.", en: "Sourdough, specialty coffee and breakfast." },
      section: { es: "La carta", en: "The menu" },
      action: { es: "Ver la carta", en: "View the menu" },
      heroBg: "#F7F2E7",
      inkColor: "#26372E",
      accentColor: "#A64932",
      accentInk: "#FFFCF5",
      photoPosition: "45% 55%"
    }
  },
  {
    index: "06",
    id: "barro-lento",
    title: { es: "Barro Lento", en: "Slow Clay" },
    category: { es: "Comercio & Artesanía", en: "Retail & Craft" },
    filterKey: "comercio",
    description: { es: "Tienda de cerámica artesanal: fichas detalladas, variantes de esmalte y carrito de prueba.", en: "Handmade ceramics store with detailed product pages, glaze options, and a sample cart." },
    highlights: [
      { es: "Variantes de producto", en: "Product variants" },
      { es: "Carrito de prueba", en: "Sample cart" },
      { es: "Fotografía editorial", en: "Editorial photography" }
    ],
    demoUrl: { es: "https://jormanbravo.com/demo-tienda/", en: "https://jormanbravo.com/demo-tienda/en/" },
    caseStudyUrl: "#case-barro-lento",
    panelUrl: "https://jormanbravo.com/demo-tienda/gestion.html",
    panelUrlEn: "https://jormanbravo.com/demo-tienda/en/gestion.html",
    storeImage: "/img/project-showcase/barro-lento-800.webp",
    storeImageRetina: "/img/project-showcase/barro-lento-1600.webp",
    deviceTheme: {
      phoneChassis: "#536451",
      phoneTrim: "#D9D1C4",
      ambientGlow: "#9B5B43"
    },
    preview: {
      eyebrow: { es: "Cerámica de autor · Miami", en: "Artisan ceramics · Miami" },
      headline: { es: "Lo cotidiano, extraordinario.", en: "The everyday, made extraordinary." },
      lead: { es: "Cerámica hecha a mano para todos los días.", en: "Handmade ceramics for everyday use." },
      section: { es: "La colección", en: "The collection" },
      action: { es: "Ver colección", en: "View collection" },
      heroBg: "#F7F4ED",
      inkColor: "#2B2C25",
      accentColor: "#824A35",
      accentInk: "#FFFDF8",
      photoPosition: "51% 59%"
    }
  },
  {
    index: "07",
    id: "ribera-ochoa",
    title: { es: "Ribera & Ochoa", en: "Rivera & Ochoa" },
    category: { es: "Servicios Profesionales", en: "Professional Services" },
    filterKey: "servicios",
    description: { es: "Asesoría fiscal y laboral: tarifas transparentes y formulario guiado que señala qué documentación falta.", en: "Tax and employment advisory with transparent pricing and a guided form that shows which documents are missing." },
    highlights: [
      { es: "Tarifas claras", en: "Transparent pricing" },
      { es: "Validación guiada", en: "Form guidance" },
      { es: "Formulario de consulta", en: "Inquiry form" }
    ],
    demoUrl: { es: "https://jormanbravo.com/demo-asesoria/", en: "https://jormanbravo.com/demo-asesoria/en/" },
    caseStudyUrl: "#case-ribera-ochoa",
    panelUrl: null,
    storeImage: "/img/project-showcase/ribera-ochoa-800.webp",
    storeImageRetina: "/img/project-showcase/ribera-ochoa-1600.webp",
    deviceTheme: {
      phoneChassis: "#713849",
      phoneTrim: "#A66C72",
      ambientGlow: "#A66C72"
    },
    preview: {
      eyebrow: { es: "Despacho profesional · Chamberí, Madrid", en: "Professional practice · Chamberí, Madrid" },
      headline: { es: "Tus cuentas, en orden. Tu tiempo, libre.", en: "Your accounts, in order. Your time, back." },
      lead: { es: "Asesoría fiscal y laboral con tarifas claras.", en: "Tax and employment advice with clear pricing." },
      section: { es: "Áreas de práctica", en: "Areas of practice" },
      action: { es: "Ver servicios", en: "View services" },
      heroBg: "#F3EEE4",
      inkColor: "#292B2E",
      accentColor: "#713849",
      accentInk: "#FFFDF7",
      photoPosition: "64% center"
    }
  },
  {
    index: "08",
    id: "forja",
    title: { es: "Forja", en: "Forge Training" },
    category: { es: "Reservas & Fitness", en: "Bookings & Fitness" },
    filterKey: "servicios",
    description: { es: "Gimnasio y entrenamiento funcional: comparador de planes, semana de prueba y captación directa.", en: "A gym site where visitors can compare memberships and sign up for a free trial week." },
    highlights: [
      { es: "Planes mensuales", en: "Monthly memberships" },
      { es: "Semana de prueba", en: "One-week trial" },
      { es: "Landing de captación", en: "Landing page with an inquiry form" }
    ],
    demoUrl: { es: "https://jormanbravo.com/demo-gimnasio/", en: "https://jormanbravo.com/demo-gimnasio/en/" },
    caseStudyUrl: "#case-forja",
    panelUrl: "https://jormanbravo.com/demo-gimnasio/admin/",
    panelUrlEn: "https://jormanbravo.com/demo-gimnasio/en/admin/",
    storeImage: "/img/project-showcase/forja-800.webp",
    storeImageRetina: "/img/project-showcase/forja-1600.webp",
    deviceTheme: {
      phoneChassis: "#1C1E1C",
      phoneTrim: "#C8FA39",
      ambientGlow: "#C8FA39"
    },
    preview: {
      eyebrow: { es: "East End · Houston, TX", en: "East End · Houston, TX" },
      headline: { es: "Forja tu propia fuerza.", en: "Build your own strength." },
      lead: { es: "Entrenamiento funcional y una semana de prueba.", en: "Functional training and a one-week trial." },
      section: { es: "Los planes", en: "Memberships" },
      action: { es: "Ver planes", en: "View memberships" },
      heroBg: "#111111",
      inkColor: "#F0EFE9",
      accentColor: "#C8FA39",
      accentInk: "#111111",
      photoPosition: "56% center"
    }
  },
  {
    index: "09",
    id: "void-unit",
    title: { es: "VOID / UNIT", en: "VOID / UNIT" },
    category: { es: "Comercio & Drops", en: "Retail & Drops" },
    filterKey: "comercio",
    description: { es: "Demo streetwear: selector de color y talla, bolsa de compra y panel de gestión de inventario de prueba.", en: "Streetwear demo with color and size selection, shopping bag, and a sample inventory panel." },
    highlights: [
      { es: "Control de tallas", en: "Size selection" },
      { es: "Gestión de inventario", en: "Inventory management" },
      { es: "Estética drop", en: "Limited-release storefront" }
    ],
    demoUrl: { es: "https://jormanbravo.com/streetwear-drop/", en: "https://jormanbravo.com/streetwear-drop/en/" },
    caseStudyUrl: "#case-void-unit",
    panelUrl: "https://jormanbravo.com/streetwear-drop/admin.html",
    panelUrlEn: "https://jormanbravo.com/streetwear-drop/en/admin.html",
    storeImage: "/streetwear-drop/photos/finish-800.webp",
    storeImageRetina: "/streetwear-drop/photos/finish.webp",
    deviceTheme: {
      phoneChassis: "#48242C",
      phoneTrim: "#EEC59E",
      ambientGlow: "#48242C"
    },
    preview: {
      eyebrow: { es: "Drop 001", en: "Drop 001" },
      headline: { es: "Estudio de siluetas.", en: "A study of silhouettes." },
      lead: { es: "Prendas esenciales en una edición limitada.", en: "Wardrobe essentials in a limited release." },
      section: { es: "Drop 001", en: "Drop 001" },
      action: { es: "Explorar el drop", en: "Explore the drop" },
      heroBg: "#22221E",
      inkColor: "#F6F1E7",
      accentColor: "#EEC59E",
      accentInk: "#22221E",
      photoPosition: "63% 57%"
    }
  }
];
