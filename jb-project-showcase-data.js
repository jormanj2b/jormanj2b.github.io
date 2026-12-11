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
    title: { es: "Corte Norte", en: "Corte Norte Barbershop" },
    category: { es: "Reservas & Bienestar", en: "Bookings & Wellness" },
    filterKey: "reservas",
    description: { es: "Demo de barbería en Ruzafa: el cliente elige servicio, barbero y hora, y descarga la cita (.ics).", en: "Barbershop demo in Ruzafa: choose a service, barber, and time, then download the appointment (.ics)." },
    highlights: [
      { es: "Agenda en 4 pasos", en: "Four-step booking" },
      { es: "Exportación .ics", en: ".ics export" },
      { es: "Elige tu barbero", en: "Choose your barber" }
    ],
    demoUrl: { es: "https://jormanbravo.com/demo-barberia/", en: "https://jormanbravo.com/demo-barberia/en/" },
    caseStudyUrl: "#case-corte-norte",
    panelUrl: null,
    storeImage: "/img/project-showcase/corte-norte-800.webp?v=2",
    storeImageRetina: "/img/project-showcase/corte-norte-1600.webp?v=2",
    deviceTheme: {
      phoneChassis: "#19212E",
      phoneTrim: "#D94E1F",
      ambientGlow: "#D94E1F"
    },
    preview: {
      eyebrow: { es: "Ruzafa · Valencia", en: "Ruzafa · Valencia" },
      headline: { es: "Buen corte. Mejor actitud.", en: "Good cut. Better attitude." },
      lead: { es: "Cortes precisos y tiempo reservado para ti.", en: "Precise haircuts and time set aside for you." },
      section: { es: "Los servicios", en: "Services" },
      action: { es: "Reservar cita", en: "Book an appointment" },
      heroBg: "#19212E",
      inkColor: "#F8F6F2",
      accentColor: "#D94E1F",
      accentInk: "#161B22",
      photoPosition: "60% center"
    }
  },
  {
    index: "05",
    id: "cafe-almendro",
    title: { es: "Almond Tree Café", en: "Almond Tree Café" },
    category: { es: "Hostelería y QR", en: "Hospitality & QR" },
    filterKey: "hosteleria",
    description: { es: "Carta bilingüe por código QR, pedidos por mesa y un panel para coordinar cocina y disponibilidad.", en: "A bilingual QR menu with table ordering and a dashboard for kitchen tickets and item availability." },
    highlights: [
      { es: "Carta QR por mesa", en: "Table QR menu" },
      { es: "Pedidos y preparación", en: "Orders and kitchen prep" },
      { es: "Gestión de disponibilidad", en: "Item availability" }
    ],
    demoUrl: { es: "/demo-cafe/?mesa=7&lang=es", en: "/demo-cafe/?mesa=7&lang=en" },
    caseStudyUrl: "#case-cafe-almendro",
    panelUrl: "/demo-cafe/panel/",
    panelUrlEn: "/demo-cafe/panel/",
    panelLabel: { es: "Ver panel admin", en: "View Admin Panel" },
    screenCaptures: {
      es: { laptop: "/img/project-showcase/almond-tree-desktop-es.png", phone: "/img/project-showcase/almond-tree-mobile-es.png" },
      en: { laptop: "/img/project-showcase/almond-tree-desktop-en.png", phone: "/img/project-showcase/almond-tree-mobile-en.png" }
    },
    deviceTheme: {
      phoneChassis: "#243629",
      phoneTrim: "#C86D51",
      ambientGlow: "#DCE2D5",
      laptopChassis: "#D8CFC0"
    },
    preview: {
      headline: { es: "Un respiro bajo el almendro.", en: "A quiet pause under the almond tree." }
    }
  },
  {
    index: "06",
    id: "barro-lento",
    title: { es: "SLOW CLAY", en: "SLOW CLAY" },
    category: { es: "Comercio y artesanía", en: "Retail and craft" },
    filterKey: "comercio",
    description: { es: "Cerámica de gres con fotografía en cianotipia solar, tarjetas de papel rasgado y un catálogo conectado al panel de gestión.", en: "A stoneware shop with solar cyanotype artwork, torn-paper product cards, and a catalog connected to the management panel." },
    highlights: [
      { es: "Variantes de esmalte", en: "Glaze options" },
      { es: "Carrito y pedidos", en: "Cart and orders" },
      { es: "Catálogo sincronizado", en: "Live catalog sync" }
    ],
    demoUrl: { es: "/demo-tienda/?lang=es", en: "/demo-tienda/?lang=en" },
    caseStudyUrl: "#case-barro-lento",
    panelUrl: "/demo-tienda/gestion.html",
    panelLabel: { es: "Ver Panel de Gestión", en: "View Management Panel" },
    screenCaptures: {
      es: {
        laptop: "/img/project-shots/slow-clay-desktop-es.png",
        phone: "/img/project-shots/slow-clay-mobile-es.png"
      },
      en: {
        laptop: "/img/project-shots/slow-clay-desktop-en.png",
        phone: "/img/project-shots/slow-clay-mobile-en.png"
      }
    },
    deviceTheme: {
      phoneChassis: "#2B1D12",
      phoneTrim: "#F7F3EB",
      ambientGlow: "#C85A32",
      laptopChassis: "#2B1D12",
      laptopBronze: "#6B4728"
    },
    preview: {
      headline: { es: "Luz, mineral y torno.", en: "Light, mineral, and wheel." },
      heroBg: "#6B4728",
      inkColor: "#F7F3EB"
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
    title: { es: "FORJA", en: "FORJA" },
    category: { es: "Reservas & Fitness", en: "Bookings & Fitness" },
    filterKey: "servicios",
    description: { es: "Gimnasio de fuerza en Houston: programas, horarios con reserva, planes y una semana gratis.", en: "Strength gym in Houston: programs, a bookable class schedule, memberships and a free first week." },
    highlights: [
      { es: "Horarios con reserva", en: "Bookable class schedule" },
      { es: "Semana gratis", en: "Free first week" },
      { es: "Portal de socio y panel", en: "Member portal and staff panel" }
    ],
    demoUrl: { es: "https://jormanbravo.com/demo-gimnasio/", en: "https://jormanbravo.com/demo-gimnasio/en/" },
    caseStudyUrl: "#case-forja",
    panelUrl: "https://jormanbravo.com/demo-gimnasio/admin/",
    panelUrlEn: "https://jormanbravo.com/demo-gimnasio/en/admin/",
    storeImage: "/img/project-showcase/forja-800.webp",
    storeImageRetina: "/img/project-showcase/forja-1600.webp",
    deviceTheme: {
      phoneChassis: "#0C0C0C",
      phoneTrim: "#F5A524",
      ambientGlow: "#F5A524"
    },
    preview: {
      eyebrow: { es: "East End · Houston, TX", en: "East End · Houston, TX" },
      headline: { es: "Forja tu propia fuerza.", en: "Build your own strength." },
      lead: { es: "Clases de 50 minutos, máximo 12 personas. La primera semana es gratis.", en: "50-minute classes, 12 people max. Your first week is free." },
      section: { es: "Programas", en: "Programs" },
      action: { es: "Reservar semana gratis", en: "Book a free week" },
      heroBg: "#000000",
      inkColor: "#FFFFFF",
      accentColor: "#F5A524",
      accentInk: "#0B0B0B",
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
