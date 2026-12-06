// Shared by the static pages and the interactive configurator.
export const site = {
  origin: 'https://jormanbravo.com',
  form: 'https://formspree.io/f/mkjredvr',
  captchaKey: '6LfOPzUuAAAAAO-b70x6EFmyF3jH6h1vQvFD8jiY',
  whatsapp: '', // Set to the studio's verified international number when available.
};

export const services = [
  { id:'web', icon:'screen', route:['/servicios/','/en/services/'], name:['Diseño y desarrollo web','Web design and development'], short:['Diseño y desarrollo','Design and development'], intro:['Sitios a medida, desde una landing hasta una tienda o una experiencia interactiva.','Tailored websites, from a landing page to an online store or interactive experience.'], scope:[['Landing pages, portafolios y sitios corporativos','Catálogos, tiendas e integraciones','WordPress, WooCommerce y desarrollo a medida'],['Landing pages, portfolios and corporate websites','Catalogues, stores and integrations','WordPress, WooCommerce and custom development']] },
  { id:'automation', icon:'nodes', route:['/servicios/automatizacion/','/en/services/automation/'], name:['Automatizaciones y bots','Automation and bots'], short:['Automatizaciones','Automation'], intro:['Conecta formularios, reservas y herramientas para reducir el trabajo repetitivo.','Connect forms, bookings and tools to cut repetitive work.'], scope:[['Flujos de formularios, reservas y notificaciones','Conexiones con Google Sheets, CRM y correo','Bots y asistentes con reglas claras y costes externos detallados'],['Form, booking and notification workflows','Google Sheets, CRM and email integrations','Bots and assistants with clear rules and itemised external costs']] },
  { id:'audit', icon:'search', route:['/servicios/auditorias/','/en/services/website-audits/'], name:['Auditorías web','Website audits'], short:['Auditorías web','Website audits'], intro:['Encuentra qué ralentiza tu sitio o complica su uso y recibe un plan de mejoras en orden de prioridad.','Find what slows your website or makes it harder to use, then get a prioritised improvement plan.'], scope:[['Rendimiento, SEO técnico y revisión móvil','Experiencia, accesibilidad y seguridad básica','Informe priorizado. La implementación se cotiza por separado.'],['Performance, technical SEO and mobile review','User experience, accessibility and basic security','Prioritised report. Implementation is quoted separately.']] },
  { id:'maintenance', icon:'layers', route:['/servicios/mantenimiento/','/en/services/maintenance/'], name:['Mantenimiento web','Website maintenance'], short:['Mantenimiento web','Website maintenance'], intro:['Mantén tu sitio al día y acuerda un canal de soporte para incidencias y pequeños cambios.','Keep your site up to date and agree on a support channel for issues and small changes.'], scope:[['Actualizaciones, copias de seguridad y monitorización','Soporte para WordPress y WooCommerce','Horas, tiempos de respuesta y alcance definidos por escrito'],['Updates, backups and monitoring','WordPress and WooCommerce support','Hours, response times and scope agreed in writing']] },
];

export const plans = [
  { id:'essential', name:['Esencial','Essential'], tag:['PRESENCIA','PRESENCE'], intro:['Para lanzar una página con un objetivo claro.','Launch a page with a clear objective.'], features:[['Landing o web informativa','Diseño adaptable','Formulario de contacto','SEO técnico inicial'],['Landing page or informational site','Responsive design','Contact form','Technical SEO setup']] },
  { id:'professional', name:['Profesional','Professional'], tag:['CRECIMIENTO','GROWTH'], intro:['Para organizar tus servicios y ampliar lo que puedes gestionar.','Organise your services and manage more of your content.'], features:[['Sitio con varias secciones','Estructura de contenido editable','Catálogo o integración básica','Pruebas y puesta en producción'],['Multi-section website','Editable content structure','Catalogue or basic integration','Testing and launch']] },
  { id:'advanced', name:['Avanzado','Advanced'], tag:['SISTEMA','SYSTEM'], intro:['Para proyectos con comercio, flujos o interacciones complejas.','For commerce, complex workflows or bespoke interactions.'], features:[['Arquitectura web a medida','Tienda o integraciones avanzadas','Paneles y roles según alcance','Validación de flujos completos'],['Custom website architecture','Store or advanced integrations','Dashboards and roles as scoped','End-to-end workflow validation']] },
];

export const needs = [
  ['new','Crear una web','Create a website'],
  ['redesign','Rediseñar una web','Redesign a website'],
  ['automation','Automatizar un proceso','Automate a process'],
  ['audit','Auditar una web','Audit a website'],
  ['maintenance','Contratar mantenimiento','Arrange maintenance'],
];

export const businesses = [
  ['local','Negocio local','Local business'],
  ['independent','Profesional independiente','Independent professional'],
  ['commerce','Comercio electrónico','E-commerce'],
  ['company','Empresa','Company'],
  ['agency','Agencia','Agency'],
  ['other','Otro','Other'],
];

export const features = [
  {id:'catalogue', text:['Catálogo de productos','Product catalogue'], for:['new','redesign']},
  {id:'store', text:['Tienda y pagos en línea','Online store and payments'], for:['new','redesign'], external:['Pasarela de pagos y comisiones','Payment provider and transaction fees'], replaces:['catalogue']},
  {id:'booking', text:['Reservas en línea','Online bookings'], for:['new','redesign','automation'], external:['Proveedor de reservas si aplica','Booking platform if applicable']},
  {id:'cms', text:['Contenido editable con WordPress','Editable content with WordPress'], for:['new','redesign']},
  {id:'languages', text:['Idiomas adicionales','Additional languages'], for:['new','redesign']},
  {id:'spatial', text:['Animación avanzada o experiencia 3D','Advanced animation or 3D experience'], for:['new','redesign']},
  {id:'integration', text:['Integración con herramientas externas','Integrate external tools'], for:['new','redesign','automation'], external:['Licencias, API o infraestructura según proveedor','Licences, API or infrastructure depending on provider']},
  {id:'workflow', text:['Formularios, hojas y notificaciones','Forms, spreadsheets and notifications'], for:['automation']},
  {id:'bot', text:['Chatbot o asistente','Chatbot or assistant'], for:['automation'], external:['Uso de API y alojamiento del bot','API usage and bot hosting']},
  {id:'speed', text:['Rendimiento y SEO técnico','Performance and technical SEO'], for:['audit']},
  {id:'access', text:['Experiencia móvil y accesibilidad','Mobile experience and accessibility'], for:['audit']},
  {id:'security', text:['Revisión básica de seguridad','Basic security review'], for:['audit']},
  {id:'backups', text:['Actualizaciones y respaldos','Updates and backups'], for:['maintenance']},
  {id:'monitor', text:['Monitorización y soporte','Monitoring and support'], for:['maintenance']},
  {id:'care', text:['Mantenimiento mensual','Monthly maintenance'], for:['new','redesign']},
];

export function compatible(selected, id) {
  const feature = features.find(item => item.id === id);
  return !!feature && !features.some(item => selected.includes(item.id) && item.replaces?.includes(id));
}
export function recommendation(need, business, selected) {
  if (!['new','redesign'].includes(need)) return null;
  if (['store','spatial'].some(id => selected.includes(id))) return 'advanced';
  if (need === 'redesign' || ['company','commerce'].includes(business) || selected.some(id => ['catalogue','booking','cms','integration','languages'].includes(id))) return 'professional';
  return 'essential';
}

export const projects = [
  {id:'atelier-trazo', name:'Atelier Trazo', path:['/atelier-trazo/'], category:['Arquitectura e interiorismo','Architecture and interiors'], description:['Cómo explicar un proyecto de interiores antes de construirlo.','How to explain an interior project before it’s built.'], abilities:[['Plano SVG interactivo','Simulador de materiales','Galería de visualizaciones'],['Interactive SVG floor plan','Material simulator','Render gallery']]},
  {id:'tienda', name:'Barro Lento', path:['/demo-tienda/','/demo-tienda/en/'], category:['Comercio artesanal','Artisan commerce'], description:['Una tienda de cerámica que explica acabados y variantes antes de añadir al carrito.','A ceramics shop that explains finishes and variants before adding to cart.'], abilities:[['Fichas de producto','Variantes de esmalte','Carrito de demostración'],['Product pages','Glaze variants','Demo cart']]},
  {id:'streetwear-drop', name:'VOID / UNIT', path:['/streetwear-drop/','/streetwear-drop/en/'], category:['Moda y comercio','Fashion and commerce'], description:['Un lanzamiento de moda que muestra las prendas a través del tejido, la silueta y el proceso.','A fashion release that showcases fabric, silhouette and the making process.'], abilities:[['Selección de talla y color','Bolsa de compra','Gestión de inventario de prueba'],['Size and colour selection','Shopping bag','Sample inventory management']]},
  {id:'hearth', name:'Hearth & Crumb', path:['/hearth-and-crumb/','/hearth-and-crumb/en.html'], category:['Panadería y comercio','Bakery and commerce'], description:['Un catálogo de pastelería pensado para reservar productos y retirarlos en tienda.','A bakery catalogue for reserving items and collecting in store.'], abilities:[['Catálogo','Bolsa de compra','Panel de gestión de muestra'],['Catalogue','Shopping bag','Sample management panel']]},
  {id:'barberia', name:'Corte Norte', path:['/demo-barberia/','/demo-barberia/en/'], category:['Barbería y reservas','Barbershop and bookings'], description:['Un flujo de cuatro pasos para coordinar una cita de barbería.','A four-step flow to arrange a barbershop appointment.'], abilities:[['Selección de profesional y horario','Exportación .ics','Confirmación por WhatsApp de prueba'],['Stylist and time selection','Calendar export (.ics)','Example WhatsApp confirmation']]},
  {id:'cafe', name:'Café Almendro', path:['/demo-cafe/?mesa=7','/demo-cafe/en/?mesa=7'], category:['Hostelería y carta QR','Hospitality and QR menu'], description:['Una carta digital que el cliente consulta desde el QR de su mesa.','A digital menu customers open from their table’s QR code.'], abilities:[['Carta por mesa','Filtrado de productos','Panel de precios y horarios'],['Table-specific menu','Product filtering','Pricing and hours panel']]},
  {id:'asesoria', name:'Ribera & Ochoa', path:['/demo-asesoria/','/demo-asesoria/en/'], category:['Servicios profesionales','Professional services'], description:['Un sitio para explicar servicios fiscales y pedir la documentación inicial correcta.','A site that explains tax services and requests the right documents up front.'], abilities:[['Listado de tarifas','Formulario guiado','Jerarquía editorial'],['Price list','Guided form','Editorial hierarchy']]},
  {id:'gimnasio', name:'Forja', path:['/demo-gimnasio/','/demo-gimnasio/en/'], category:['Fitness y captación','Fitness and enquiries'], description:['Una landing que ayuda a elegir un programa de entrenamiento y solicitar una prueba.','A landing page for choosing a training programme and requesting a trial.'], abilities:[['Comparador de planes','Consulta de semana de prueba','Diseño adaptable'],['Plan comparison','Trial-week enquiry','Responsive design']]},
  {id:'reborde', name:'Reborde', path:['/reborde/'], category:['Alimentación y comercio','Food and commerce'], description:['Una marca conceptual de masa para galletas que vincula sus productos con recetas.','A concept cookie-dough brand that connects products with recipes.'], abilities:[['Catálogo interactivo','Recetario dinámico','Diseño para móvil'],['Interactive catalogue','Dynamic recipes','Mobile-first design']]},
].map(project => ({...project, tech:'HTML · CSS · JavaScript'}));

export function projectShot(project, language, view) {
  const locale = language === 1 && project.path[1] ? 'en' : 'es';
  return '/editorial/art/'+project.id+'-'+locale+'-'+view+'.webp';
}

export function projectDemoUrl(project, language) {
  const path = project.path[language] || project.path[0];
  return path.startsWith('/demo-') ? site.origin+path : path;
}

export const catalogueProjects = [
  projects.find(project=>project.id === 'tienda'),
  ...projects.filter(project=>project.id !== 'tienda'),
];
