'use strict';

const translations = {
  es: {
    meta: {
      title: 'Hearth & Crumb | Pastelería de barrio en Doral · JB Studios',
      description: 'Tortas artesanales, panes de masa madre y cajas de dulces en Doral, Florida. Explora el catálogo bilingüe de esta pastelería de demostración.',
    },
    nav: {
      catalog: 'Catálogo', history: 'Historia', visit: 'Visítanos', bag: 'Bolsa',
      primary: 'Navegación principal', language: 'Idioma', skip: 'Saltar al contenido',
      whatsapp: 'Abrir WhatsApp de demostración en otra pestaña',
    },
    hero: {
      eyebrow: 'PASTELERÍA DE BARRIO · DORAL, FLORIDA',
      title: 'Algo dulce.', titleEnd: 'Para llevar.',
      subtitle: 'Tortas para celebrar, croissants para el café y cajas de dulces para compartir. Elige en el catálogo y recoge en la pastelería.',
      ctaPrimary: 'Ver catálogo', ctaSecondary: 'Conoce el local',
      image: 'Torta Red Velvet cortada sobre un pedestal blanco, con croissants, una jarra de cerámica y un mantel rayado',
      caption: 'De la vitrina · Red Velvet',
    },
    sections: {
      catalogTitle: 'CATÁLOGO DE AUTOR', catalogSubtitle: 'Nuestra selección artesanal',
      reviewsTitle: 'LO QUE DICEN NUESTROS CLIENTES',
      reviewsCta: 'VER TODAS LAS RESEÑAS EN GOOGLE',
      storyTitle: 'EL ARTE DE LA MASA MADRE',
      storyBody: 'Trabajamos con fermentación lenta, ingredientes nobles y precisión artesanal en cada pieza. Desde nuestras hogazas de masa madre hasta nuestra pastelería de vitrina, cada receta está pensada para disfrutarse sin prisa.',
      storyCta: 'CONOCE NUESTRA HISTORIA',
      storyImage: 'Manos de panadero formando una hogaza de masa madre sobre una mesa enharinada',
      storyOrigins: 'Hearth & Crumb nace con el espíritu de una panadería de barrio en Doral, Florida, donde los sabores venezolanos se encuentran con los clásicos de todos los días.',
      storyPractice: 'Cada pieza lleva un poco de paciencia, técnica y ese toque casero que hace que un sabor se sienta familiar, desde el primer bocado hasta la última miga.',
    },
    categories: {
      all: 'Todo', cakes: 'Tortas', petit: 'Petit', slices: 'Porciones',
      bakery: 'Panadería', cookies: 'Galletas y dulces', gifts: 'Regalos',
    },
    catalog: {
      filter: 'Filtrar por categoría', search: 'Buscar productos', placeholder: 'Buscar un producto',
      empty: 'No encontramos productos con ese nombre.', more: 'Ver más productos',
      requiresScript: 'Activa JavaScript para buscar productos y usar la bolsa.',
    },
    card: {
      viewProduct: 'Ver producto', whole: 'Entera', slice: 'Porción', unit: 'Unidad', box: 'Caja',
      detailPrefix: 'Ver ficha de', close: 'Cerrar ficha', presentation: 'Presentación',
      allergens: 'Alérgenos', leadTime: 'Preparación', sameDay: 'En el día', hour: 'h',
      add: 'Añadir a la bolsa', limit: 'Alcanzaste el máximo', added: 'Añadido',
    },
    visit: {
      eyebrow: 'DORAL, FLORIDA', title: 'Visítanos en la pastelería',
      body: 'Pasa por un croissant o recoge la torta que reservaste desde el catálogo.',
      addressTitle: 'Dirección de muestra', address: 'Calle del Horno 100, Doral, Florida',
      hoursTitle: 'Horario de muestra',
      note: 'La ubicación y el horario son ilustrativos. Fotografía conceptual del local.',
      cta: 'Preparar un pedido', image: 'Vista conceptual del local con mostrador azul y vitrina de pasteles',
    },
    footer: {
      hoursTitle: 'HORARIO', hoursWeek: 'Martes a Sábado: 7:00 AM – 7:00 PM',
      hoursSun: 'Domingo: 8:00 AM – 2:00 PM', navigation: 'EXPLORA',
      rights: '© 2026 HEARTH & CRUMB. TODOS LOS DERECHOS RESERVADOS.',
      demo: 'Demostración de JB Studios. Sin cobros ni reservas reales.', panel: 'Panel de gestión',
    },
    bag: {
      title: 'Tu bolsa', close: 'Cerrar bolsa', empty: 'Tu bolsa está vacía.',
      decrease: 'Restar', increase: 'Sumar', remove: 'Quitar', subtotal: 'Subtotal',
      pickup: 'Retiro en el local', date: 'Fecha de retiro',
      note: 'El plazo de preparación depende de los productos de tu bolsa. Este pedido es una simulación.',
      confirm: 'Confirmar pedido de prueba', confirmed: 'Pedido de prueba listo para el',
    },
    assistant: {
      open: 'Asistente', title: 'Asistente de la pastelería', close: 'Cerrar asistente',
      conversation: 'Conversación', question: 'Tu pregunta', placeholder: 'Pregunta por un producto…', send: 'Enviar',
    },
  },
  en: {
    meta: {
      title: 'Hearth & Crumb | Neighborhood patisserie in Doral · JB Studios',
      description: 'Artisan cakes, sourdough loaves and sweet gift boxes in Doral, Florida. Browse the bilingual catalog of this demo patisserie.',
    },
    nav: {
      catalog: 'Catalog', history: 'Our Story', visit: 'Visit Us', bag: 'Bag',
      primary: 'Main navigation', language: 'Language', skip: 'Skip to content',
      whatsapp: 'Open demo WhatsApp in a new tab',
    },
    hero: {
      eyebrow: 'NEIGHBORHOOD PATISSERIE · DORAL, FLORIDA',
      title: 'Something sweet.', titleEnd: 'To go.',
      subtitle: 'Celebration cakes, croissants for your morning coffee, and gift boxes to share. Browse the catalog and pick up in-store.',
      ctaPrimary: 'View catalog', ctaSecondary: 'Visit our bakery',
      image: 'Sliced Red Velvet cake on a white pedestal, with croissants, a ceramic pitcher and striped linen',
      caption: 'From the display case · Red Velvet',
    },
    sections: {
      catalogTitle: 'SIGNATURE CATALOG', catalogSubtitle: 'Our artisanal selection',
      reviewsTitle: 'WHAT OUR CUSTOMERS SAY',
      reviewsCta: 'VIEW ALL GOOGLE REVIEWS',
      storyTitle: 'THE ART OF SOURDOUGH',
      storyBody: 'We work with slow fermentation, honest ingredients, and artisanal precision in every piece. From our sourdough loaves to our patisserie showcase, every recipe is crafted to be savored unhurriedly.',
      storyCta: 'DISCOVER OUR STORY',
      storyImage: 'A baker’s hands shaping a sourdough loaf on a floured worktop',
      storyOrigins: 'Hearth & Crumb grew out of the spirit of a neighborhood bakery in Doral, Florida, where Venezuelan flavors meet everyday classics.',
      storyPractice: 'A little patience, practiced technique, and a homemade touch go into every piece, from the first bite to the last crumb.',
    },
    categories: {
      all: 'All', cakes: 'Cakes', petit: 'Petit', slices: 'Slices',
      bakery: 'Bakery', cookies: 'Cookies & Sweets', gifts: 'Gifts',
    },
    catalog: {
      filter: 'Filter by category', search: 'Search products', placeholder: 'Find a product',
      empty: 'We couldn’t find any products with that name.', more: 'See more products',
      requiresScript: 'Enable JavaScript to browse products and use the bag.',
    },
    card: {
      viewProduct: 'View product', whole: 'Whole', slice: 'Slice', unit: 'Unit', box: 'Box',
      detailPrefix: 'View details for', close: 'Close product details', presentation: 'Size',
      allergens: 'Allergens', leadTime: 'Lead time', sameDay: 'Same day', hour: 'hr',
      add: 'Add to bag', limit: 'Stock limit reached', added: 'Added',
    },
    visit: {
      eyebrow: 'DORAL, FLORIDA', title: 'Visit us at the bakery',
      body: 'Stop by for a croissant or pick up a cake you reserved from the catalog.',
      addressTitle: 'Sample address', address: '100 Oven Street, Doral, Florida',
      hoursTitle: 'Sample hours',
      note: 'The location and hours are illustrative. Concept image of the shop.',
      cta: 'Prepare an order', image: 'Concept view of the shop with a blue counter and a pastry display case',
    },
    footer: {
      hoursTitle: 'HOURS', hoursWeek: 'Tuesday – Saturday: 7:00 AM – 7:00 PM',
      hoursSun: 'Sunday: 8:00 AM – 2:00 PM', navigation: 'EXPLORE',
      rights: '© 2026 HEARTH & CRUMB. ALL RIGHTS RESERVED.',
      demo: 'A JB Studios demo. No real payments or reservations.', panel: 'Business Manager',
    },
    bag: {
      title: 'Your bag', close: 'Close bag', empty: 'Your bag is empty.',
      decrease: 'Decrease', increase: 'Increase', remove: 'Remove', subtotal: 'Subtotal',
      pickup: 'In-store pickup', date: 'Pickup date',
      note: 'Lead times depend on the products in your bag. This order is a simulation.',
      confirm: 'Confirm sample order', confirmed: 'Sample order ready for',
    },
    assistant: {
      open: 'Bakery assistant', title: 'Bakery assistant', close: 'Close assistant',
      conversation: 'Conversation', question: 'Your question', placeholder: 'Ask about a product…', send: 'Send',
    },
  },
};

if (typeof module === 'object') module.exports = translations;
