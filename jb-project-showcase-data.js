'use strict';

// Screens are captures of each published demo, taken at 1440x810 (laptop) and 390x832 (phone).
// Every project uses the same laptop and phone; only the phone frame colours change.
const portfolioProjects = [
  {
    index: "01",
    id: "reborde",
    title: {
      es: "Reborde",
      en: "Reborde"
    },
    category: {
      es: "Comercio & Alimentación",
      en: "Retail & Food"
    },
    filterKey: "comercio",
    description: {
      es: "Marca conceptual de masa para galletas con catálogo interactivo, dos sabores y seis recetas.",
      en: "Concept cookie dough brand with an interactive catalog, two flavors and six recipes. Demo in Spanish."
    },
    highlights: [
      {
        es: "Catálogo interactivo",
        en: "Interactive catalog"
      },
      {
        es: "Recetario dinámico",
        en: "Dynamic recipe collection"
      },
      {
        es: "Mobile-first",
        en: "Mobile-first"
      }
    ],
    demoUrl: {
      es: "https://jormanbravo.com/reborde/",
      en: "https://jormanbravo.com/reborde/"
    },
    caseStudyUrl: "#case-reborde",
    panelUrl: null,
    screenCaptures: {
      es: {
        laptop: "/img/project-showcase/screens/reborde-desktop-es.webp?v=2",
        phone: "/img/project-showcase/screens/reborde-mobile-es.webp?v=2"
      },
      en: {
        laptop: "/img/project-showcase/screens/reborde-desktop-en.webp?v=2",
        phone: "/img/project-showcase/screens/reborde-mobile-en.webp?v=2"
      }
    },
    deviceTheme: {
      phoneChassis: "#281432",
      phoneTrim: "#B48BD6",
      ambientGlow: "#B48BD6"
    },
    preview: {
      headline: {
        es: "El centro se derrite.",
        en: "The center melts."
      }
    }
  },
  {
    index: "02",
    id: "atelier-trazo",
    title: {
      es: "ATELIER TRAZO",
      en: "ATELIER TRAZO"
    },
    category: {
      es: "Arquitectura & Interiorismo",
      en: "Architecture & Interiors"
    },
    filterKey: "servicios",
    description: {
      es: "Demo de interiorismo: recorrido SVG, visualizaciones y simulador de espacios.",
      en: "An interior design site with an interactive floor plan, room visualizations, and a materials simulator. Demo in Spanish."
    },
    highlights: [
      {
        es: "Plano SVG interactivo",
        en: "Interactive SVG floor plan"
      },
      {
        es: "Simulador de materiales",
        en: "Materials simulator"
      },
      {
        es: "Diseño editorial",
        en: "Editorial design"
      }
    ],
    demoUrl: {
      es: "https://jormanbravo.com/atelier-trazo/",
      en: "https://jormanbravo.com/atelier-trazo/"
    },
    caseStudyUrl: "#case-atelier-trazo",
    panelUrl: "https://jormanbravo.com/atelier-trazo/#admin-demo",
    screenCaptures: {
      es: {
        laptop: "/img/project-showcase/screens/atelier-trazo-desktop-es.webp?v=2",
        phone: "/img/project-showcase/screens/atelier-trazo-mobile-es.webp?v=2"
      },
      en: {
        laptop: "/img/project-showcase/screens/atelier-trazo-desktop-en.webp?v=2",
        phone: "/img/project-showcase/screens/atelier-trazo-mobile-en.webp?v=2"
      }
    },
    nightScreenCaptures: {
      es: {
        laptop: "/img/project-showcase/screens/atelier-trazo-desktop-es-light.webp?v=1",
        phone: "/img/project-showcase/screens/atelier-trazo-mobile-es-light.webp?v=1"
      },
      en: {
        laptop: "/img/project-showcase/screens/atelier-trazo-desktop-en-light.webp?v=1",
        phone: "/img/project-showcase/screens/atelier-trazo-mobile-en-light.webp?v=1"
      }
    },
    dayDrawnScreen: {
      eyebrow: { es: "El plano que cobra vida", en: "The floor plan comes to life" },
      headline: { es: "Del trazo a la materia.", en: "From sketch to material." },
      lead: { es: "Diseñamos espacios para vivir.", en: "We design spaces to live in." },
      section: { es: "Los proyectos", en: "Projects" },
      action: { es: "Ver proyectos", en: "Explore projects" },
      photoPosition: "58% center",
      image: "/img/project-showcase/atelier-trazo-640.webp",
      imageRetina: "/atelier-trazo/renders/casa-oliva-general.webp"
    },
    deviceTheme: {
      phoneChassis: "#16171A",
      phoneTrim: "#C8A97E",
      ambientGlow: "#9E6B4B"
    },
    preview: {
      headline: {
        es: "Del trazo a la materia.",
        en: "From sketch to material."
      }
    }
  },
  {
    index: "03",
    id: "hearth-and-crumb",
    title: {
      es: "Hearth & Crumb",
      en: "Hearth & Crumb"
    },
    category: {
      es: "Hostelería & Comercio",
      en: "Hospitality & Retail"
    },
    filterKey: "hosteleria",
    description: {
      es: "Pastelería de barrio con catálogo, bolsa, retiro en tienda y panel de gestión de muestra.",
      en: "A bakery site where customers can browse the menu, fill a cart, and try placing a pickup order."
    },
    highlights: [
      {
        es: "Carrito + Retiro",
        en: "Cart + pickup"
      },
      {
        es: "Panel de gestión",
        en: "Admin panel"
      },
      {
        es: "Stock en vivo",
        en: "Live inventory"
      }
    ],
    demoUrl: {
      es: "https://jormanbravo.com/hearth-and-crumb/",
      en: "https://jormanbravo.com/hearth-and-crumb/en.html"
    },
    caseStudyUrl: "#case-hearth-and-crumb",
    panelUrl: "https://jormanbravo.com/hearth-and-crumb/panel/",
    panelUrlEn: "https://jormanbravo.com/hearth-and-crumb/panel/?lang=en",
    screenCaptures: {
      es: {
        laptop: "/img/project-showcase/screens/hearth-and-crumb-desktop-es.webp?v=2",
        phone: "/img/project-showcase/screens/hearth-and-crumb-mobile-es.webp?v=2"
      },
      en: {
        laptop: "/img/project-showcase/screens/hearth-and-crumb-desktop-en.webp?v=2",
        phone: "/img/project-showcase/screens/hearth-and-crumb-mobile-en.webp?v=2"
      }
    },
    deviceTheme: {
      phoneChassis: "#1B3022",
      phoneTrim: "#C5B396",
      ambientGlow: "#1B3022"
    },
    preview: {
      headline: {
        es: "Algo dulce. Para llevar.",
        en: "Something sweet. To go."
      }
    }
  },
  {
    index: "04",
    id: "corte-norte",
    title: {
      es: "Corte Norte",
      en: "Corte Norte Barbershop"
    },
    category: {
      es: "Reservas & Bienestar",
      en: "Bookings & Wellness"
    },
    filterKey: "reservas",
    description: {
      es: "Demo de barbería en Ruzafa: el cliente elige servicio, barbero y hora, y descarga la cita (.ics).",
      en: "Barbershop demo in Ruzafa: choose a service, barber, and time, then download the appointment (.ics)."
    },
    highlights: [
      {
        es: "Agenda en 4 pasos",
        en: "Four-step booking"
      },
      {
        es: "Exportación .ics",
        en: ".ics export"
      },
      {
        es: "Elige tu barbero",
        en: "Choose your barber"
      }
    ],
    demoUrl: {
      es: "https://jormanbravo.com/demo-barberia/",
      en: "https://jormanbravo.com/demo-barberia/en/"
    },
    caseStudyUrl: "#case-corte-norte",
    panelUrl: null,
    screenCaptures: {
      es: {
        laptop: "/img/project-showcase/screens/corte-norte-desktop-es.webp?v=2",
        phone: "/img/project-showcase/screens/corte-norte-mobile-es.webp?v=2"
      },
      en: {
        laptop: "/img/project-showcase/screens/corte-norte-desktop-en.webp?v=2",
        phone: "/img/project-showcase/screens/corte-norte-mobile-en.webp?v=2"
      }
    },
    deviceTheme: {
      phoneChassis: "#19212E",
      phoneTrim: "#D94E1F",
      ambientGlow: "#D94E1F"
    },
    preview: {
      headline: {
        es: "Buen corte. Mejor actitud.",
        en: "Good cut. Better attitude."
      }
    }
  },
  {
    index: "05",
    id: "cafe-almendro",
    title: {
      es: "Almond Tree Café",
      en: "Almond Tree Café"
    },
    category: {
      es: "Hostelería y QR",
      en: "Hospitality & QR"
    },
    filterKey: "hosteleria",
    description: {
      es: "Carta bilingüe por código QR, pedidos por mesa y un panel para coordinar cocina y disponibilidad.",
      en: "A bilingual QR menu with table ordering and a dashboard for kitchen tickets and item availability."
    },
    highlights: [
      {
        es: "Carta QR por mesa",
        en: "Table QR menu"
      },
      {
        es: "Pedidos y preparación",
        en: "Orders and kitchen prep"
      },
      {
        es: "Gestión de disponibilidad",
        en: "Item availability"
      }
    ],
    demoUrl: {
      es: "/demo-cafe/?mesa=7&lang=es",
      en: "/demo-cafe/?mesa=7&lang=en"
    },
    caseStudyUrl: "#case-cafe-almendro",
    panelUrl: "/demo-cafe/panel/",
    panelUrlEn: "/demo-cafe/panel/",
    screenCaptures: {
      es: {
        laptop: "/img/project-showcase/screens/cafe-almendro-desktop-es.webp?v=2",
        phone: "/img/project-showcase/screens/cafe-almendro-mobile-es.webp?v=2"
      },
      en: {
        laptop: "/img/project-showcase/screens/cafe-almendro-desktop-en.webp?v=2",
        phone: "/img/project-showcase/screens/cafe-almendro-mobile-en.webp?v=2"
      }
    },
    deviceTheme: {
      phoneChassis: "#243629",
      phoneTrim: "#C86D51",
      ambientGlow: "#C86D51"
    },
    preview: {
      headline: {
        es: "Un respiro bajo el almendro.",
        en: "A quiet pause under the almond tree."
      }
    }
  },
  {
    index: "06",
    id: "barro-lento",
    title: {
      es: "SLOW CLAY",
      en: "SLOW CLAY"
    },
    category: {
      es: "Comercio y artesanía",
      en: "Retail and craft"
    },
    filterKey: "comercio",
    description: {
      es: "Cerámica de gres con fotografía en cianotipia solar, tarjetas de papel rasgado y un catálogo conectado al panel de gestión.",
      en: "A stoneware shop with solar cyanotype artwork, torn-paper product cards, and a catalog connected to the management panel."
    },
    highlights: [
      {
        es: "Variantes de esmalte",
        en: "Glaze options"
      },
      {
        es: "Carrito y pedidos",
        en: "Cart and orders"
      },
      {
        es: "Catálogo sincronizado",
        en: "Live catalog sync"
      }
    ],
    demoUrl: {
      es: "/demo-tienda/?lang=es",
      en: "/demo-tienda/?lang=en"
    },
    caseStudyUrl: "#case-barro-lento",
    panelUrl: "/demo-tienda/gestion.html",
    screenCaptures: {
      es: {
        laptop: "/img/project-showcase/screens/barro-lento-desktop-es.webp?v=2",
        phone: "/img/project-showcase/screens/barro-lento-mobile-es.webp?v=2"
      },
      en: {
        laptop: "/img/project-showcase/screens/barro-lento-desktop-en.webp?v=2",
        phone: "/img/project-showcase/screens/barro-lento-mobile-en.webp?v=2"
      }
    },
    deviceTheme: {
      phoneChassis: "#2B1D12",
      phoneTrim: "#C85A32",
      ambientGlow: "#C85A32"
    },
    preview: {
      headline: {
        es: "Luz, mineral y torno.",
        en: "Light, mineral, and wheel."
      }
    }
  },
  {
    index: "07",
    id: "ribera-ochoa",
    title: {
      es: "Ribera & Ochoa",
      en: "Rivera & Ochoa"
    },
    category: {
      es: "Servicios Profesionales",
      en: "Professional Services"
    },
    filterKey: "servicios",
    description: {
      es: "Asesoría fiscal y laboral: tarifas transparentes y formulario guiado que señala qué documentación falta.",
      en: "Tax and employment advisory with transparent pricing and a guided form that shows which documents are missing."
    },
    highlights: [
      {
        es: "Tarifas claras",
        en: "Transparent pricing"
      },
      {
        es: "Validación guiada",
        en: "Form guidance"
      },
      {
        es: "Formulario de consulta",
        en: "Inquiry form"
      }
    ],
    demoUrl: {
      es: "https://jormanbravo.com/demo-asesoria/",
      en: "https://jormanbravo.com/demo-asesoria/en/"
    },
    caseStudyUrl: "#case-ribera-ochoa",
    panelUrl: null,
    screenCaptures: {
      es: {
        laptop: "/img/project-showcase/screens/ribera-ochoa-desktop-es.webp?v=2",
        phone: "/img/project-showcase/screens/ribera-ochoa-mobile-es.webp?v=2"
      },
      en: {
        laptop: "/img/project-showcase/screens/ribera-ochoa-desktop-en.webp?v=2",
        phone: "/img/project-showcase/screens/ribera-ochoa-mobile-en.webp?v=2"
      }
    },
    deviceTheme: {
      phoneChassis: "#713849",
      phoneTrim: "#A66C72",
      ambientGlow: "#A66C72"
    },
    preview: {
      headline: {
        es: "Tus cuentas, en orden. Tu tiempo, libre.",
        en: "Your accounts, in order. Your time, back."
      }
    }
  },
  {
    index: "08",
    id: "forja",
    title: {
      es: "FORJA",
      en: "FORJA"
    },
    category: {
      es: "Reservas & Fitness",
      en: "Bookings & Fitness"
    },
    filterKey: "servicios",
    description: {
      es: "Gimnasio de fuerza en Houston: programas, horarios con reserva, planes y una semana gratis.",
      en: "Strength gym in Houston: programs, a bookable class schedule, memberships and a free first week."
    },
    highlights: [
      {
        es: "Horarios con reserva",
        en: "Bookable class schedule"
      },
      {
        es: "Semana gratis",
        en: "Free first week"
      },
      {
        es: "Portal de socio y panel",
        en: "Member portal and staff panel"
      }
    ],
    demoUrl: {
      es: "https://jormanbravo.com/demo-gimnasio/",
      en: "https://jormanbravo.com/demo-gimnasio/en/"
    },
    caseStudyUrl: "#case-forja",
    panelUrl: "https://jormanbravo.com/demo-gimnasio/admin/",
    panelUrlEn: "https://jormanbravo.com/demo-gimnasio/en/admin/",
    screenCaptures: {
      es: {
        laptop: "/img/project-showcase/screens/forja-desktop-es.webp?v=2",
        phone: "/img/project-showcase/screens/forja-mobile-es.webp?v=2"
      },
      en: {
        laptop: "/img/project-showcase/screens/forja-desktop-en.webp?v=2",
        phone: "/img/project-showcase/screens/forja-mobile-en.webp?v=2"
      }
    },
    deviceTheme: {
      phoneChassis: "#0C0C0C",
      phoneTrim: "#F5A524",
      ambientGlow: "#F5A524"
    },
    preview: {
      headline: {
        es: "Forja tu propia fuerza.",
        en: "Build your own strength."
      }
    }
  },
  {
    index: "09",
    id: "void-unit",
    title: {
      es: "VOID / UNIT",
      en: "VOID / UNIT"
    },
    category: {
      es: "Comercio & Drops",
      en: "Retail & Drops"
    },
    filterKey: "comercio",
    description: {
      es: "Demo streetwear: selector de color y talla, bolsa de compra y panel de gestión de inventario de prueba.",
      en: "Streetwear demo with color and size selection, shopping bag, and a sample inventory panel."
    },
    highlights: [
      {
        es: "Control de tallas",
        en: "Size selection"
      },
      {
        es: "Gestión de inventario",
        en: "Inventory management"
      },
      {
        es: "Estética drop",
        en: "Limited-release storefront"
      }
    ],
    demoUrl: {
      es: "https://jormanbravo.com/streetwear-drop/",
      en: "https://jormanbravo.com/streetwear-drop/en/"
    },
    caseStudyUrl: "#case-void-unit",
    panelUrl: "https://jormanbravo.com/streetwear-drop/admin.html",
    panelUrlEn: "https://jormanbravo.com/streetwear-drop/en/admin.html",
    screenCaptures: {
      es: {
        laptop: "/img/project-showcase/screens/void-unit-desktop-es.webp?v=2",
        phone: "/img/project-showcase/screens/void-unit-mobile-es.webp?v=2"
      },
      en: {
        laptop: "/img/project-showcase/screens/void-unit-desktop-en.webp?v=2",
        phone: "/img/project-showcase/screens/void-unit-mobile-en.webp?v=2"
      }
    },
    deviceTheme: {
      phoneChassis: "#48242C",
      phoneTrim: "#EEC59E",
      ambientGlow: "#48242C"
    },
    preview: {
      headline: {
        es: "Estudio de siluetas.",
        en: "A study of silhouettes."
      }
    }
  }
];
