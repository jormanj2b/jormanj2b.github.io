import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { catalogueProjects, plans, projectDemoUrl, projects, projectShot, services, site } from '../editorial/catalog.mjs';

const args = process.argv.slice(2);
const check = args.includes('--check');
const root = new URL('../', import.meta.url);
const art = '/editorial/art/';
const serviceIndex = ['/servicios/','/en/services/'];
const projectIndex = ['/proyectos/','/en/projects/'];
const agencyIndex = ['/agencias/','/en/agencies/'];
const homePath = ['/','/en/'];
const policies = ['/cookies.html','/en/cookies.html'];
const wpPaths = ['/servicios/wordpress/','/en/services/wordpress/'];
const legacyRoutes = [['/servicios/prospeccion/','/en/services/lead-research/'],['/servicios/contenido/','/en/services/digital-content/']];
const xml = [];
const esc = str => String(str).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const icons = {
  arrow:'<path d="M3 12h17m-6-6 6 6-6 6"/>',
  external:'<path d="M6 18 18 6M8 6h10v10"/>',
  down:'<path d="M12 4v15m-5-5 5 5 5-5"/>',
  left:'<path d="M20 12H4m6-6-6 6 6 6"/>',
  screen:'<rect x="2.5" y="3.5" width="19" height="13" rx="1.5"/><path d="M8.5 21h7M12 16.5V21"/>',
  nodes:'<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="m10.8 7.3-4.6 8.4m7-8.4 4.6 8.4M7.5 18h9"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
  layers:'<path d="m12 3 10 5-10 5L2 8l10-5ZM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  cube:'<path d="m12 2 9 5v10l-9 5-9-5V7l9-5Zm0 10 9-5m-9 5L3 7m9 5v10"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  shield:'<path d="M12 2c2.4 2 5.7 3.2 9 4v5c0 5-3.6 9-9 11-5.4-2-9-6-9-11V6c3.3-.8 6.6-2 9-4Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  send:'<path d="m22 3-6.7 18-4.5-7.7L3 9l19-6ZM10.8 13.3 22 3"/>',
  menu:'<path d="M3 8h18M3 16h18"/>',
  mobile:'<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
  reload:'<path d="M20 11a8 8 0 1 0-2.1 6M20 5v7h-7"/>',
  playCircle:'<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4V8Z"/>',
  pause:'<path d="M9 5v14m6-14v14"/>',
  play:'<path d="m9 5 11 7-11 7V5Z"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',
};
const icon = (name, cls='') => `<svg class="icon ${cls}" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
const action = (href, label, style='primary', mark='arrow') => `<a class="button ${style}" href="${href}">${label}${icon(mark)}</a>`;
const small = text => `<p class="eyebrow"><span aria-hidden="true"></span>${text}</p>`;
const img = (path, w, h, alt='', opts='') => `<img src="${path}" width="${w}" height="${h}" alt="${esc(alt)}" ${opts}>`;
const ridge = (cls='') => `<div class="ridge ${cls}" aria-hidden="true"></div>`;
const orbitTracks = [
  { rotation:15, path:'M 480 150 A 230 66 0 1 1 20 150 A 230 66 0 1 1 480 150', kind:'outer' },
  { rotation:-24, path:'M 54 150 A 196 75 0 1 1 446 150 A 196 75 0 1 1 54 150', kind:'inner' },
];
const wire = `<svg class="wire-art" aria-hidden="true" viewBox="0 0 500 300" fill="none">
  <defs><linearGradient id="wire-light" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f4f1ea"/><stop offset="1" stop-color="#756d5e"/></linearGradient></defs>
  ${orbitTracks.map(({rotation,path})=>`<path d="${path}" transform="rotate(${rotation} 250 150)" stroke="#8a7e6e" stroke-width="1"/>`).join('')}
  <g class="orbit-cube" stroke="url(#wire-light)" stroke-width="1"><path d="m250 36 93 53v106l-93 55-93-55V89l93-53Z M157 89l93 53 93-53m-93 53v108m0-214v106m93 53-93-53-93 53"/><path opacity=".46" d="m203 63 94 53v106m-94 0V116l94-53M157 141l93 54 93-54m-93-52 93 53m-93-53-93 53m0-53 93 161m93-161-93 161m0-214-93 159m93-159 93 159"/></g>
  ${orbitTracks.map(({rotation,path,kind})=>`<g transform="rotate(${rotation} 250 150)" fill="#e8d9c2"><circle class="orbit-static" cx="${kind==='outer'?480:54}" cy="150" r="4"/><g class="orbit-satellite">
    <circle r="10" opacity=".15"/><circle r="4"/>
    <animateMotion path="${path}" dur="${kind==='outer'?11:8}s" begin="indefinite" repeatCount="indefinite" data-orbit-motion/>
  </g></g>`).join('')}
</svg>`;
const previewBot = `<svg class="preview-bot" width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
  <path d="M24 13V8m-3-2a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z" stroke="currentColor" stroke-width="1.3"/>
  <path d="M7 22H4v9h3m34-9h3v9h-3" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
  <rect x="7" y="13" width="34" height="26" rx="7" stroke="currentColor" stroke-width="1.4"/>
  <path class="preview-bot-eyes" d="M17 25h3m8 0h3" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <path d="M21 32h6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
</svg>`;


function header(i, pair) {
  const en = i === 1;
  const h = homePath[i];
  const links = [
    [h, en?'Home':'Inicio'],
    [h+'#servicios', en?'Services':'Servicios'],
    [h+'#proyectos', en?'Projects':'Proyectos'],
    [h+'#configurar', en?'Configure':'Configurar'],
    [h+'#agencias', en?'For agencies':'Para agencias'],
    [h+'#sobre', en?'About':'Estudio'],
    [h+'#contacto', en?'Contact':'Contacto'],
  ];
  const nav = links.map(([href,text],index) => `<a href="${href}"${index===0?' class="nav-home"':''}>${text}</a>`).join('');
  return `<a class="skip" href="#main">${en?'Skip to content':'Saltar al contenido'}</a>
<header class="site-header"><div class="frame header-inner">
  <a class="brand" href="${h}" aria-label="JB Studio — ${en?'Home':'Inicio'}">${img(art+'monogram-light.svg',51,43)}<span>STUDIO</span></a>
  <button class="menu-toggle icon-button" type="button" disabled aria-controls="site-menu" aria-expanded="false" aria-label="${en?'Menu':'Menú'}">${icon('menu')}</button>
  <nav id="site-menu" aria-label="${en?'Main navigation':'Navegación principal'}">${nav}</nav>
  <noscript><details class="fallback-menu"><summary>${en?'Menu':'Menú'}</summary><nav aria-label="${en?'Main navigation':'Navegación principal'}">${nav}</nav></details></noscript>
  <div class="header-end"><a class="language" href="${pair[1-i]}" lang="${en?'es':'en'}" hreflang="${en?'es':'en'}" aria-label="${en?'EN / ES · Leer en español':'ES / EN · Read in English'}"><span>${en?'EN':'ES'}</span><span aria-hidden="true"> / </span>${en?'ES':'EN'}</a>
  ${action(h+'#configurar',en?'Start a project':'Iniciar proyecto','outline header-action')}</div>
</div></header>`;
}

function footer(i) {
  const en = i === 1;
  return `<footer class="site-footer"><div class="frame footer-inner">
  <a class="brand" href="${homePath[i]}" aria-label="JB Studio">${img(art+'monogram-light.svg',45,39)}<span>STUDIO</span></a>
  <p>© ${2026} JB Studio · Jorman Bravo</p>
  <div><a href="${policies[i]}">${en?'Privacy and cookies':'Privacidad y cookies'}</a><button class="quiet" data-cookie-prefs>${en?'Cookie preferences':'Preferencias de cookies'}</button></div></div>
</footer>`;
}

function hero(i) {
  const en = i === 1;
  const project = catalogueProjects[0];
  const liveLabel = en?'Try it here':'Probar aquí';
  const planes = ['gimnasio','asesoria','streetwear-drop','atelier-trazo'].map((id,j)=>{
    const picked = catalogueProjects.find(item=>item.id === id);
    return `<a class="hero-plane hero-side plane-${j}" href="${esc(projectDemoUrl(picked,i))}"
      data-open-demo="${picked.id}" aria-label="${liveLabel} · ${esc(picked.name)}">
      <div class="window-bar" aria-hidden="true"><b></b><b></b><b></b></div>
      ${img(projectShot(picked,i,'plane'),820,513,'','decoding="async" fetchpriority="low"')}</a>`;
  }).join('');
  return `<section class="hero" aria-labelledby="hero-title">
  <div class="frame hero-layout"><div class="hero-copy">
    ${small(en?'INDEPENDENT DIGITAL STUDIO':'ESTUDIO DIGITAL INDEPENDIENTE')}
    <h1 id="hero-title">${en?'Web design<br>with intention.':'Diseño web<br>con intención.'}<br><em>${en?'Technology<br class="hero-break"> with purpose.':'Tecnología<br class="hero-break"> con propósito.'}</em></h1>
    <p class="hero-intro">${en?'I design, build and optimise custom websites. I connect your site to the tools and workflows your business needs.':'Diseño, desarrollo y optimizo sitios web a medida. Conecto tu web con las herramientas y procesos que necesita tu negocio.'}</p>
    <div class="actions">${action('#configurar',en?'Configure my project':'Configurar mi proyecto')}${action('#proyectos',en?'Explore projects':'Explorar proyectos','outline','external')}</div>
  </div><div class="hero-canvas" data-hero-catalogue role="region" aria-label="${en?'Project previews':'Vistas previas de proyectos'}">
    <svg class="hero-lines" aria-hidden="true" width="760" height="520" viewBox="0 0 760 520" fill="none"><ellipse cx="382" cy="263" rx="328" ry="145" transform="rotate(23 382 263)"/><ellipse cx="390" cy="278" rx="294" ry="105" transform="rotate(-26 390 278)"/><path d="M84 104v33m-16-16h32m554 300v30m-15-15h30"/><circle cx="640" cy="88" r="3"/><circle cx="145" cy="381" r="3"/></svg>
    <div class="canvas-grid" aria-hidden="true"></div><div class="planes">
      <a class="hero-plane plane-4 hero-preview" href="${esc(projectDemoUrl(project,i))}" data-open-demo="${project.id}" data-hero-preview aria-label="${liveLabel} · ${esc(project.name)}">
        <div class="window-bar" aria-hidden="true"><b></b><b></b><b></b></div>
        ${img(projectShot(project,i,'plane'),820,513,'','fetchpriority="high" data-hero-image')}
        <span class="preview-loader" data-hero-loading hidden>${previewBot}<span>${en?'Loading preview':'Cargando vista previa'}</span></span>
        <span class="preview-loader" data-hero-unavailable hidden>${icon('screen')}</span>
        <span class="hero-preview-action">${icon('playCircle')} ${liveLabel}</span>
      </a>
      ${planes}
    </div>
    <div class="hero-catalogue-controls">
      <p class="hero-catalogue-title" role="status" data-hero-status><strong>${esc(project.name)}</strong><span data-hero-count hidden>01 / ${String(catalogueProjects.length).padStart(2,'0')}</span></p>
      <div class="hero-catalogue-actions">
        <div class="hero-pagination" data-hero-pagination hidden>
          <button class="icon-button" type="button" data-hero-prev aria-label="${en?'Previous preview':'Vista anterior'}">${icon('left')}</button>
          <button class="icon-button" type="button" data-hero-next aria-label="${en?'Next preview':'Vista siguiente'}">${icon('arrow')}</button>
        </div>
        <a class="text-link hero-catalogue-link" href="#proyectos">${en?'Browse catalogue':'Ver catálogo'} ${icon('grid')}</a>
      </div>
    </div>
  </div></div>
  <div class="frame service-ribbon">${services.map((s,j)=>`<a href="#service-${s.id}">${icon(s.icon)}<span>${s.short[i]}</span><span class="service-number" aria-hidden="true">0${j+1}</span></a>`).join('')}</div>
</section>`;
}

function liveCatalogue(i, standalone) {
  const en = i === 1;
  const project = projects[0];
  const Head = standalone ? 'h2' : 'h3';
  return `<section class="live-catalogue" id="catalogue-live" data-live-catalogue aria-labelledby="catalogue-title" hidden>
    <header class="catalogue-header">
      <div>${small(en?'LIVE DEMO':'DEMO EN VIVO')}
        <${Head} id="catalogue-title" data-catalogue-name aria-live="polite" tabindex="-1">${esc(project.name)}</${Head}>
      </div>
      <button type="button" class="button outline" data-catalogue-close>${icon('left')} ${en?'Back to projects':'Volver a los proyectos'}</button>
    </header>
    <div class="catalogue-feature">
      <div class="catalogue-toolbar">
        <div class="demo-pagination" role="group" aria-label="${en?'Switch demo':'Cambiar de demo'}">
          <button type="button" class="icon-button" data-demo-prev aria-label="${en?'Previous demo':'Demo anterior'}">${icon('left')}</button>
          <span data-demo-position>01 / ${String(projects.length).padStart(2,'0')}</span>
          <button type="button" class="icon-button" data-demo-next aria-label="${en?'Next demo':'Demo siguiente'}">${icon('arrow')}</button>
        </div>
        <div class="catalogue-tools">
          <div class="segmented demo-viewport-tools" role="group" aria-label="${en?'Demo size':'Tamaño de la demo'}">
            <button type="button" data-demo-viewport="wide" aria-pressed="true">${icon('screen')} ${en?'Full width':'Ancho completo'}</button>
            <button type="button" data-demo-viewport="mobile" aria-pressed="false">${icon('mobile')} ${en?'Mobile':'Móvil'}</button>
          </div>
          <button type="button" class="icon-button" data-demo-reload aria-label="${en?'Reload the demo':'Recargar la demo'}" title="${en?'Reload the demo':'Recargar la demo'}">${icon('reload')}</button>
          <a class="text-link" data-catalogue-demo href="${esc(new URL(projectDemoUrl(project,i),site.origin).href)}" target="_blank" rel="noopener noreferrer">
            ${en?'Open original':'Abrir original'} ${icon('external')}
          </a>
        </div>
      </div>
      <div class="demo-window" data-demo-window data-viewport="wide">
        <div class="demo-frame-slot" data-demo-frame-slot></div>
        <span class="preview-loader" role="status" data-catalogue-loading hidden>${previewBot}<span>${en?'Loading live demo':'Cargando demo en vivo'}</span></span>
      </div>
      <p class="catalogue-description" data-catalogue-description>${project.description[i]}</p>
    </div>
  </section>`;
}

function ecosystem(i) {
  const en = i === 1;
  const labels = [en?'Core service':'Servicio principal','01','02','03'];
  function node(s,j) {
    return `<a href="${s.route[i]}" class="orbit-node node-${s.id}" id="service-${s.id}"><span class="node-icon">${icon(s.icon)}</span><span><small>${labels[j]}</small><strong>${s.name[i]}</strong></span>${icon('external','node-arrow')}</a>`;
  }
  return `<section class="section ecosystem" id="servicios"><div class="frame ecosystem-layout">
  <div class="section-copy">${small(en?'THE JB STUDIO ECOSYSTEM':'EL ECOSISTEMA JB STUDIO')}
  <h2>${en?'Your website at the centre.':'Tu web en el centro.'}<br><em>${en?'Everything connected.':'Todo conectado.'}</em></h2>
  <p>${en?'A well-built website connects the rest of your digital operations. Start with design and development, then add automation, auditing or maintenance as you need them.':'Una web bien construida conecta el resto de tu operación digital. Empieza con el diseño y desarrollo y suma automatizaciones, auditoría o mantenimiento según lo que necesites.'}</p>
  <a class="text-link" href="${serviceIndex[i]}">${en?'View services':'Ver servicios'} ${icon('arrow')}</a></div>
  <div class="ecosystem-art">${img(art+'hand.webp',840,613,'','class="hand" loading="lazy" decoding="async"')}
    <svg class="orbit-drawing" viewBox="0 0 720 440" fill="none" aria-hidden="true"><ellipse cx="353" cy="218" rx="270" ry="124" transform="rotate(-18 353 218)"/><ellipse cx="353" cy="218" rx="247" ry="103" transform="rotate(23 353 218)"/><path d="M99 306 355 220l230-107M355 220l179 139"/><circle cx="355" cy="220" r="5"/><circle cx="521" cy="143" r="3"/><circle cx="185" cy="263" r="3"/></svg>
    ${services.map(node).join('')}
  </div></div>${ridge('ridge-ecosystem')}<div class="torn-paper torn-ecosystem" aria-hidden="true"></div></section>`;
}

function builder(i) {
  const en = i === 1;
  return `<section id="configurar" class="section configure"><div class="frame">
  <div class="section-heading">${small(en?'PROJECT CONFIGURATOR':'CONFIGURADOR DE PROYECTOS')}<h2>${en?'Give your project':'Dale forma'} <em>${en?'shape.':'a tu proyecto.'}</em></h2>
  <p>${en?'Choose a web design plan or describe what you need for a tailored proposal.':'Elige un plan de desarrollo web o cuéntame qué necesitas para preparar una propuesta a medida.'}</p></div>
  <div id="projectBuilder" class="builder" data-clarity-mask="true">
    <div class="segmented" data-builder-modes hidden>
      <button type="button" aria-pressed="true" data-mode="plans">${en?'Web plans':'Planes web'}</button>
      <button type="button" aria-pressed="false" data-mode="custom">${en?'Custom project':'Proyecto a medida'}</button>
    </div>
    <div class="plans-wrap" id="planes" data-plans>
      <div class="plan-grid">${plans.map((p,j)=>`<article class="plan plan-${p.id}">
        <header><span>${p.tag[i]}</span><span aria-hidden="true">0${j+1}</span></header>
        <h3>${p.name[i]}</h3><p>${p.intro[i]}</p><ul>${p.features[i].map(f=>`<li>${icon('check')}${f}</li>`).join('')}</ul>
        ${action('#contacto',en?'Choose '+p.name[i]:'Elegir '+p.name[i],j===1?'primary plan-action':'outline plan-action').replace('href=',`data-plan-order="${p.id}" href=`)}
      </article>`).join('')}</div>
      <p class="shared-scope">${icon('shield')}${en?'Every plan includes responsive layout, basic accessibility and security practices, and form validation where applicable. Pricing follows the agreed scope.':'Todos los planes incluyen diseño adaptable, prácticas básicas de accesibilidad y seguridad, y validación de formularios cuando corresponda. El precio depende del alcance acordado.'}</p>
    </div>
    <div class="custom-panel" data-custom hidden></div>
  </div></div></section>`;
}

function projectMedia(project,i) {
  const en = i === 1;
  const label = en ? 'Desktop version of ' : 'Versión de escritorio de ';
  const mobile = en ? 'Mobile version of ' : 'Versión móvil de ';
  return `<div class="project-media">
  <div class="project-desktop"><div class="window-bar"><b></b><b></b><b></b></div>${img(projectShot(project,i,'desktop'),1440,900,label+project.name,'loading="lazy" decoding="async"')}</div>
  <div class="project-phone">${img(projectShot(project,i,'mobile'),640,1385,mobile+project.name,'loading="lazy" decoding="async"')}</div></div>`;
}
function projectCard(project,i) {
  const en = i === 1;
  const liveLabel = en?'Try it here':'Probar aquí';
  return `<article class="project-card" id="project-${project.id}" data-project-card>
  <a class="project-preview" data-open-demo="${project.id}" href="${esc(projectDemoUrl(project,i))}" aria-label="${liveLabel} · ${esc(project.name)}">
    ${projectMedia(project,i)}
    <span class="hero-preview-action">${icon('playCircle')} ${liveLabel}</span>
  </a>
  <div class="project-info"><p class="eyebrow">${project.category[i]}</p><h3>${esc(project.name)}</h3><p>${project.description[i]}</p>
    <details><summary>${en?'Project details':'Ficha del proyecto'}</summary><ul>${project.abilities[i].map(item=>`<li>${item}</li>`).join('')}</ul><p>${project.tech}</p></details>
    <span class="project-label">${en?'Concept demo':'Demo conceptual'}${en&&!project.path[1]?' · ES':''}</span>
  </div></article>`;
}
function faq(i) {
  const en = i === 1;
  const questions = [
    ['¿Cómo se calcula el precio?', 'How is the price worked out?', 'El presupuesto se prepara con el alcance acordado. Detalla el trabajo de pago único, el soporte recurrente y cualquier coste de dominio, alojamiento, licencias o API.', 'The quote follows the agreed scope. It lists one-time work, recurring support and any domain, hosting, licence or API costs.'],
    ['¿Qué cubre la garantía?', 'What does the warranty cover?', 'La garantía cubre defectos de las funciones entregadas según las condiciones acordadas. Las mejoras, cambios de alcance y actualizaciones continuas se cotizan según el trabajo.', 'The warranty covers defects in delivered features under the agreed terms. Improvements, scope changes and ongoing updates are quoted as needed.'],
    ['¿Puedo solicitar solo una auditoría o mantenimiento?', 'Can I request just an audit or maintenance?', 'Sí. La auditoría entrega un diagnóstico y prioridades. Puedes pedir una propuesta para aplicar las mejoras o para mantener tu web, con horas y tiempos de respuesta acordados.', 'Yes. An audit delivers findings and priorities. You can request a proposal for fixes or website maintenance, with agreed hours and response times.'],
  ];
  return `<section class="section faq" id="faq"><div class="frame faq-layout">
    <h2>${en?'Questions before we start':'Preguntas antes de empezar'}</h2>
    <div>${questions.map(row=>`<details><summary>${row[i]}</summary><p>${row[i+2]}</p></details>`).join('')}</div>
  </div></section>`;
}
function portfolio(i, standalone = false) {
  const en = i === 1;
  const Head = standalone ? 'h1' : 'h2';
  return `<section id="proyectos" class="section portfolio${standalone?' portfolio-page':''}" data-portfolio><div class="frame">
  <div class="portfolio-heading"><div>${small(en?'SELECTED PROJECTS':'PROYECTOS SELECCIONADOS')}
  <${Head}>${en?'Design in':'Diseño en'} <em>${en?'practice.':'acción.'}</em></${Head}>
  <p>${en?'Choose a project and try it here. Browse shops, book appointments or use a digital menu.':'Elige un proyecto y pruébalo aquí. Recorre tiendas, explora reservas o usa una carta digital.'}</p></div>
  <div class="segmented portfolio-switch" data-view-switch hidden><button type="button" data-view="spatial" aria-pressed="false">${icon('cube')} ${en?'Spatial':'Espacial'}</button><button type="button" data-view="index" aria-pressed="true">${icon('grid')} ${en?'Index':'Índice'}</button></div></div>
  <div data-portfolio-browser><div class="portfolio-viewport"><div class="project-track" data-track>${projects.map(p=>projectCard(p,i)).join('')}</div></div>
  <div class="portfolio-controls" data-portfolio-controls hidden>
    <div class="portfolio-progress" data-portfolio-status role="status"></div>
    <button class="icon-button" type="button" data-project-prev aria-label="${en?'Previous project':'Proyecto anterior'}">${icon('left')}</button>
    <button class="icon-button" type="button" data-project-next aria-label="${en?'Next project':'Proyecto siguiente'}">${icon('arrow')}</button>
  </div>
${standalone?'':`<a class="text-link portfolio-all" href="${projectIndex[i]}">${en?'View the project archive':'Ver archivo de proyectos'} ${icon('arrow')}</a>`}
  </div>${liveCatalogue(i,standalone)}</div></section>`;
}

function methodology(i) {
  const en = i === 1;
  const steps = en ? [['Understand','Define the goal and the scope.'],['Design','Give the content a clear structure.'],['Develop','Build layouts and connect tools.'],['Validate','Test the site on real devices.'],['Publish','Launch and review the live site.'],['Maintain','Agree on support and ongoing care.']] :
    [['Entender','Definimos el objetivo y el alcance.'],['Diseñar','Damos estructura y forma al contenido.'],['Desarrollar','Construimos la web e integramos herramientas.'],['Validar','Probamos en dispositivos reales.'],['Publicar','Lanzamos y revisamos la web en su dominio.'],['Mantener','Acordamos el soporte y el mantenimiento.']];
  const glyphs = ['search','layers','nodes','check','external','shield'];
  return `<section class="section process"><div class="frame">${small(en?'METHODOLOGY':'METODOLOGÍA')}<h2>${en?'From first brief to':'Del primer boceto a'} <em>${en?'launch.':'la publicación.'}</em></h2><ol>${steps.map(([name,detail],j)=>`<li><div class="process-mark">${icon(glyphs[j])}<span aria-hidden="true">0${j+1}</span></div><h3>${name}</h3><p>${detail}</p></li>`).join('')}</ol></div></section>`;
}
function agency(i, standalone = false) {
  const en = i === 1;
  const heading = standalone?'h1':'h2';
  return `<section class="section agency" id="agencias"><div class="frame agency-layout">
  <div class="agency-art" data-agency-orbit>${wire}
    <button class="icon-button orbit-control" type="button" data-orbit-toggle aria-label="${en?'Pause orbit':'Pausar órbita'}" title="${en?'Pause orbit':'Pausar órbita'}" aria-pressed="false" hidden>${icon('pause','orbit-pause')}${icon('play','orbit-play')}</button>
  </div><div>${small(en?'FOR AGENCIES':'PARA AGENCIAS')}
  <${heading}>${en?'A technical partner':'Un aliado técnico'}<br><em>${en?'for your agency.':'para tu agencia.'}</em></${heading}>
  <p>${en?'From implementing designs to WordPress, automation and ongoing support. Work with me directly or under your own brand.':'Implementación de diseños, WordPress, automatización y soporte continuo. Podemos colaborar de forma directa o bajo tu marca.'}</p>
  <ul class="agency-lines"><li>${icon('screen')}${en?'Frontend development':'Desarrollo frontend'}</li><li>${icon('layers')}${en?'White-label delivery':'Entrega de marca blanca'}</li><li>${icon('shield')}${en?'Technical support':'Soporte técnico'}</li></ul>
  ${action(standalone?homePath[i]+'#contacto':agencyIndex[i],en?'Discuss collaboration':'Explorar colaboración','outline')}
  </div></div></section>`;
}
function about(i) {
  const en = i === 1;
  return `<section class="section about" id="sobre"><div class="frame about-layout"><div class="portrait-paper">${img('/img/jorman-bravo-profile.webp',480,480,'Jorman Bravo','loading="lazy" decoding="async"')}</div>
  <div>${small(en?'THE STUDIO':'EL ESTUDIO')}<h2>${en?'I’m':'Soy'} <em>Jorman Bravo.</em></h2>
  <p>${en?'I run JB Studio as an independent design and development practice. You work directly with the person who designs, builds and tests your website.':'JB Studio es mi estudio independiente de diseño y desarrollo web. Hablas directamente con quien diseña, construye y comprueba tu sitio.'}</p>
  <a class="text-link" href="https://github.com/jormanj2b">GitHub ${icon('external')}</a><a class="text-link" href="https://www.linkedin.com/in/jorman-jose-bravo-mota-69783335a/">LinkedIn ${icon('external')}</a>
  </div></div></section>`;
}

function contact(i, full=true) {
  const en = i === 1;
  const back = full?'#configurar':homePath[i]+'#configurar';
  const href = full?'#form':homePath[i]+'#form';
  return `<section class="section contact" id="contacto"><div class="contact-cover">${ridge('ridge-contact')}<div class="frame contact-copy">
    ${small(en?'LET’S GET STARTED':'¿LISTO PARA EMPEZAR?')}
    <h2><em>${en?'Let’s talk about your project.':'Conversemos de tu proyecto.'}</em></h2>
    <p>${en?'Tell me what you want to build or improve. We can discuss every detail in writing.':'Cuéntame qué quieres construir o mejorar. Podemos conversar y acordar todo por escrito.'}</p>
    <div class="actions">${action(back,en?'Start a project':'Iniciar proyecto')}${action(href,en?'Send an enquiry':'Enviar consulta','outline','send')}
    ${site.whatsapp ? action('https://wa.me/'+site.whatsapp,en?'Write on WhatsApp':'Escribir por WhatsApp','outline','external'):''}</div>
  </div></div>${full ? `<div class="frame contact-form-frame">
  <div class="section-copy">${small(en?'WRITE TO THE STUDIO':'ESCRIBE AL ESTUDIO')}
  <h3>${en?'What do you have in mind?':'¿Qué tienes en mente?'}</h3><p>${en?'Share your goal and any details that will help me understand your project.':'Comparte tu objetivo y los detalles que me ayuden a entender tu proyecto.'}</p>
  <a class="text-link" href="https://www.workana.com/freelancer/8dcdf0132579d745c3b581b075f9bce9">Workana ${icon('external')}</a>
  <a class="text-link" href="https://www.freelancer.es/u/Jormanbm">Freelancer ${icon('external')}</a></div>
  <form id="form" method="post" class="contact-form" data-contact-form data-clarity-mask="true" aria-label="${en?'Contact form':'Formulario de contacto'}">
    <div class="field-row">
      <label>${en?'Name':'Nombre'}<input name="name" autocomplete="name" required minlength="2" maxlength="120"></label>
      <label>${en?'Email':'Correo electrónico'}<input type="email" name="email" autocomplete="email" required maxlength="254"></label>
    </div>
    <label>${en?'Service':'Servicio'}<select name="service"><option value="">${en?'Select a service':'Selecciona un servicio'}</option>${services.map(s=>`<option value="${s.id}">${s.name[i]}</option>`).join('')}</select></label>
    <label>${en?'Message':'Mensaje'}<textarea name="message" required minlength="10" rows="5" maxlength="2500"></textarea></label>
    <div hidden><label>${en?'Organisation website':'Sitio web de la organización'} <input name="_gotcha" tabindex="-1" autocomplete="off"></label></div>
    <div class="consent-field"><input id="form-privacy" type="checkbox" name="privacy" required><label for="form-privacy">${en?'I have read the':'He leído la'} <a href="${policies[i]}">${en?'privacy information':'información de privacidad'}</a>.</label></div>
    <div id="contact-verification" hidden><button class="button outline" data-captcha-load type="button">${en?'Load security check':'Cargar verificación'}</button><div data-captcha-widget></div></div>
    <button class="button primary" type="submit" disabled>${en?'Send enquiry':'Enviar consulta'}${icon('send')}</button>
    <p data-contact-status role="status"></p>
    <noscript><p>${en?'Enable JavaScript to use the form, or write via Workana or Freelancer.':'Activa JavaScript para usar el formulario o escribe por Workana o Freelancer.'}</p></noscript>
  </form></div>` : ''}</section>`;
}

function servicePage(i, current) {
  const en = i === 1;
  const wp = current === 'wordpress';
  const selected = wp ? {
    id:'web', icon:'screen', name:['WordPress a medida','Custom WordPress'],
    intro:['Sitios editables y tiendas WooCommerce con un alcance claro, desde la implementación hasta su cuidado.','Editable sites and WooCommerce stores with a clear scope from implementation to ongoing care.'],
    scope:[['Edición de contenido y roles','Implementación de diseño a medida','Catálogo, WooCommerce y mantenimiento según alcance'],['Content editing and roles','Custom design implementation','Catalogue, WooCommerce and maintenance as scoped']]
  } : services.find(s=>s.id===current);
  return `<section class="section interior service-detail"><div class="frame interior-layout">
    <div>${small(en?'SERVICES':'SERVICIOS')}<h1>${selected.name[i]}</h1><p>${selected.intro[i]}</p>
    ${action(homePath[i]+(selected.id === 'web'?'':'?servicio='+selected.id)+'#configurar',en?'Configure my project':'Configurar mi proyecto')}</div>
    <div class="scope-panel">${icon(selected.icon)}<h2>${en?'What we can build':'Qué podemos abordar'}</h2><ul>${selected.scope[i].map(item=>`<li>${icon('check')}${item}</li>`).join('')}</ul>
    ${current==='web'?`<a class="text-link" href="${wpPaths[i]}">WordPress / WooCommerce ${icon('arrow')}</a>`:''}</div>
  </div></section>
  <section class="section service-index"><div class="frame"><h2>${en?'Explore services':'Explora los servicios'}</h2>
  <div class="service-links">${services.filter(s=>s.id!==selected.id||wp).map(s=>`<a href="${s.route[i]}">${icon(s.icon)}<strong>${s.name[i]}</strong><span>${s.intro[i]}</span>${icon('arrow')}</a>`).join('')}</div>
  </div></section>${contact(i,false)}`;
}

function documentPage(i, pair, title, description, content, type='WebPage', listed=true) {
  const en = i === 1;
  const canonical = site.origin+pair[i];
  const alt = `<link rel="alternate" hreflang="es" href="${site.origin+pair[0]}"><link rel="alternate" hreflang="en" href="${site.origin+pair[1]}"><link rel="alternate" hreflang="x-default" href="${site.origin+pair[0]}">`;
  const graph = {'@context':'https://schema.org','@graph':[
    {'@type':'ProfessionalService','@id':site.origin+'/#studio',name:'JB Studio',url:site.origin,founder:{'@type':'Person',name:'Jorman Bravo'},sameAs:['https://github.com/jormanj2b','https://www.linkedin.com/in/jorman-jose-bravo-mota-69783335a/']},
    {'@type':type,name:title,description,url:canonical,inLanguage:en?'en':'es',publisher:{'@id':site.origin+'/#studio'}}
  ]};
  return `<!doctype html><html lang="${en?'en':'es'}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | JB Studio</title><meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#0B0B0C">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; base-uri 'self'; object-src 'none'; form-action 'self'; script-src 'self' https://www.google.com https://www.gstatic.com https://www.googletagmanager.com https://*.clarity.ms https://c.bing.com https://gc.zgo.at; frame-src ${[homePath,projectIndex].includes(pair) ? site.origin+' ' : ''}https://www.google.com https://recaptcha.google.com; style-src 'self'; font-src 'self'; img-src 'self' data: https://www.googletagmanager.com https://*.google-analytics.com https://*.clarity.ms https://c.bing.com https://jormanj2b.goatcounter.com; connect-src 'self' https://formspree.io https://www.google.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://*.clarity.ms https://c.bing.com https://jormanj2b.goatcounter.com; upgrade-insecure-requests">${listed?'':'<meta name="robots" content="noindex,follow">'}
<link rel="canonical" href="${canonical}">${alt}
<meta property="og:type" content="website"><meta property="og:site_name" content="JB Studio">
<meta property="og:locale" content="${en?'en_US':'es_ES'}"><meta property="og:title" content="${esc(title)} | JB Studio">
<meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canonical}">
<meta property="og:image" content="${site.origin+art+'social-'+(en?'en':'es')+'.jpg'}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/editorial/fonts/cormorant.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/cookies.css"><link rel="stylesheet" href="/editorial/site.css">
<script type="application/ld+json">${JSON.stringify(graph)}</script>
<script type="module" src="/editorial/site.mjs"></script>
<script defer src="/cookies.js" data-key="raiz" data-owner="JB Studio" data-policy="${policies[i]}"></script>
</head><body>${header(i,pair)}<main id="main" tabindex="-1">${content}</main>${footer(i)}</body></html>\n`;
}

async function save(path, text) {
  const target = new URL(path, root);
  if (check) {
    if (await readFile(target,'utf8') !== text) throw new Error('Outdated generated page: '+path);
  } else {
    await mkdir(new URL(dirname(path)+'/',root), {recursive:true});
    await writeFile(target,text);
  }
}
async function route(i,pair,title,desc,content,type,listed=true) {
  const path = pair[i];
  if (listed) xml.push(`<url><loc>${site.origin+path}</loc><xhtml:link rel="alternate" hreflang="es" href="${site.origin+pair[0]}"/><xhtml:link rel="alternate" hreflang="en" href="${site.origin+pair[1]}"/><xhtml:link rel="alternate" hreflang="x-default" href="${site.origin+pair[0]}"/></url>`);
  await save(path.slice(1)+'index.html',documentPage(i,pair,title,desc,content,type,listed));
}
for (const i of [0,1]) {
  const en = i === 1;
  await route(i,homePath,en?'Custom web design and development':'Diseño y desarrollo web a medida',en?'Independent studio for web design, development, automation, audits and website maintenance.':'Estudio independiente de diseño y desarrollo web, automatizaciones, auditorías y mantenimiento.',hero(i)+ecosystem(i)+builder(i)+portfolio(i)+methodology(i)+agency(i)+about(i)+faq(i)+contact(i));
  await route(i,projectIndex,en?'Projects and working demos':'Proyectos y demos funcionales',en?'Explore nine digital demos for commerce, architecture and professional services.':'Explora nueve demostraciones digitales para comercio, arquitectura y servicios profesionales.',portfolio(i,true)+contact(i,false),'CollectionPage');
  await route(i,agencyIndex,en?'Technical partner for agencies':'Colaboración técnica para agencias',en?'Frontend implementation, WordPress, automation and white-label support for agencies.':'Implementación frontend, WordPress, automatización y soporte de marca blanca para agencias.',agency(i,true)+contact(i,false));
  for (const s of services) await route(i,s.route,s.name[i],s.intro[i],servicePage(i,s.id));
  await route(i,wpPaths,en?'Custom WordPress and WooCommerce':'WordPress y WooCommerce a medida',en?'Editable websites, shops and WordPress development.':'Desarrollo WordPress, sitios editables y tiendas WooCommerce.',servicePage(i,'wordpress'));
  for (const pair of legacyRoutes) {
    const title=en?'Current services':'Servicios vigentes';
    const desc=en?'See the current JB Studio services.':'Consulta los servicios vigentes de JB Studio.';
    const redirect=`<!doctype html><html lang="${en?'en':'es'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | JB Studio</title><meta name="robots" content="noindex,follow"><link rel="canonical" href="${site.origin+serviceIndex[i]}"><meta http-equiv="refresh" content="0;url=${serviceIndex[i]}"></head><body><main><h1>${title}</h1><p><a href="${serviceIndex[i]}">${desc}</a></p></main></body></html>\n`;
    await save(pair[i].slice(1)+'index.html',redirect);
  }
}
await save('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${xml.join('\n')}\n<url><loc>${site.origin}/reborde/</loc></url>\n</urlset>\n`);
console.log(check?'Editorial output is current.':'Generated Spanish and English pages.');
