(()=>{'use strict';
const root=document.getElementById('jb-spatial');if(!root)return;const $=s=>root.querySelector(s), coarse=matchMedia('(max-width:900px), (pointer:coarse)'), reduced=matchMedia('(prefers-reduced-motion:reduce)');
const lang=document.documentElement.lang==='en'?'en':'es';
let filter='all',drag=null,swallow=false,opener=null;
const cards=$('#sp-cards'),stage=$('#proyectos'),dialog=$('#sp-case');
const words = { es: { cta: 'Ver caso', demo: 'Abrir demo', similar: 'Configurar un proyecto similar' }, en: { cta: 'View case', demo: 'Open demo', similar: 'Configure a similar project' } };
const svg=p=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';
const icons={bakery:svg('<path d="M3 13c1-5 6-8 9-8s8 3 9 8l-3 5-4-2-2 3-2-3-4 2zM7 8l3 8m7-8-3 8M12 5v11"/>'),barber:svg('<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="m8 8 13 13M8 16 21 3m-9 9 2 2"/>'),coffee:svg('<path d="M3 8h14v6a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zm14 1h2a3 3 0 0 1 0 6h-2M2 22h19M7 2v3m5-3v3"/>'),retail:svg('<path d="M8 3h8v4c0 2 4 3 4 8a8 8 0 0 1-16 0c0-5 4-6 4-8zM7 8h10"/>'),services:svg('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V3h8v4m-13 5h18m-11 0v3h4v-3"/>'),gym:svg('<path d="M3 8v8m4-11v14m10-14v14m4-11v8M7 12h10M1 12h2m18 0h2"/>'),interior:svg('<path d="M4 12V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v5M4 11a2 2 0 0 0-2 2v5h20v-5a2 2 0 0 0-4 0v1H6v-1a2 2 0 0 0-2-2zm1 7v3m14-3v3"/>'),fashion:svg('<path d="m8 3-5 3-2 5 5 2v8h12v-8l5-2-2-5-5-3a4 4 0 0 1-8 0z"/>'),all:svg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>')};
const data=[
{id:'bakery',name:'Hearth & Crumb',cat:['Panadería / Café','Bakery / Café'],desc:['Catálogo · Retiro en tienda · Panel','Menu · Pickup · Dashboard'],detail:['Pastelería de barrio con catálogo, asistente, retiro en tienda y panel de gestión de muestra.','Neighborhood bakery with a menu, assistant, pickup and a sample management panel.'],photo:'/img/previews/hearth-preview-es-1200.webp',photoEn:'/img/previews/hearth-preview-en-1200.webp',stagePhoto:['/img/previews/hearth-canvas-es.webp','/img/previews/hearth-canvas-en.webp'],url:'/hearth-and-crumb/'},
{id:'barber',name:'Corte Norte',cat:['Barbería','Barbershop'],desc:['Servicios · Reservas · Horarios','Services · Booking · Availability'],detail:['El cliente elige servicio, barbero y hora y recibe la confirmación de su cita.','Customers choose a service, barber and time and receive confirmation.'],photo:'/img/previews/barberia-es-1200.webp',photoEn:'/img/previews/barberia-en-1200.webp',url:'/demo-barberia/'},
{id:'gym',name:'Forja',cat:['Gimnasio','Gym'],desc:['Planes · Reservas · Membresías','Plans · Booking · Memberships'],detail:['Experiencia de gimnasio con reservas, membresías y gestión interactiva de demostración.','Gym experience with bookings, memberships and interactive demo management.'],photo:'/img/previews/gimnasio-es-1200.webp',photoEn:'/img/previews/gimnasio-en-1200.webp',url:'/demo-gimnasio/'},
{id:'reborde',group:'bakery',name:'Reborde',cat:['Alimentación','Food'],desc:['Marca y catálogo de masa para hornear.','Cookie dough brand and catalog.'],detail:['Marca conceptual de masa para galletas con catálogo interactivo, dos sabores y seis recetas.','Concept cookie dough brand with an interactive catalog, two flavors and six recipes. Demo in Spanish.'],photo:'/img/previews/reborde-es-1200.webp',photoEn:'/img/previews/reborde-es-1200.webp',url:'/reborde/',spanishOnly:true},
{id:'coffee',name:'Café Almendro',cat:['Cafetería','Coffee shop'],desc:['Menú digital y pedidos por mesa.','Digital menu and table orders.'],detail:['Carta QR por mesa y panel de demostración para precios, platos y horarios.','Table QR menu and demo dashboard for prices, dishes and hours.'],photo:'/img/previews/cafe-es-1200.webp',photoEn:'/img/previews/cafe-en-1200.webp',url:'/demo-cafe/?mesa=7'},
{id:'retail',name:'Barro Lento',cat:['Artesanía','Crafts'],desc:['Catálogo y tienda online.','Catalog and online store.'],detail:['Tienda de cerámica con fichas de producto, variantes y carrito de prueba.','Ceramics store with product pages, variants and a test cart.'],photo:'/img/previews/tienda-es-1200.webp',photoEn:'/img/previews/tienda-en-1200.webp',url:'/demo-tienda/'},
{id:'services',name:'Ribera & Ochoa',cat:['Servicios','Services'],desc:['Presencia digital y captación.','Digital presence and inquiries.'],detail:['Sitio de asesoría con tarifas claras y formulario de contacto.','Advisory website with clear pricing and a contact form.'],photo:'/img/previews/asesoria-es-1200.webp',photoEn:'/img/previews/asesoria-en-1200.webp',url:'/demo-asesoria/'},
{id:'interior',name:'Atelier Trazo',cat:['Interiores','Interiors'],desc:['Diseño y visualización de espacios.','Space design and visualization.'],detail:['Recorrido SVG, visualizaciones y simulador de espacios.','SVG storytelling, visualizations and a space simulator.'],photo:'/img/previews/atelier-trazo-final.svg',photoEn:'/img/previews/atelier-trazo-final.svg',url:'/atelier-trazo/'},
{id:'fashion',name:'VOID / UNIT',cat:['Moda','Fashion'],desc:['Colección, variantes y catálogo.','Collection, variants and catalog.'],detail:['Demo streetwear con variantes de color y talla, bolsa y gestión de inventario de prueba.','Streetwear demo with color and size variants, bag and sample inventory management.'],photo:'/img/previews/streetwear-drop-es-1200.webp',photoEn:'/img/previews/streetwear-drop-en-1200.webp',url:'/streetwear-drop/'}];
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;};
const loc=()=>lang==='es'?0:1;
let models=[];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
let hdPreviews={};
function previewKey(p){const base={bakery:'hearth-preview',reborde:'reborde',barber:'barberia',coffee:'cafe',retail:'tienda',services:'asesoria',gym:'gimnasio',interior:'atelier-trazo',fashion:'streetwear-drop'}[p.id];return base+'-'+((p.id==='interior'||p.spanishOnly)?'es':lang);}
function photo(img,p,featured=false){
 const stagePhoto = img.hasAttribute('data-stage-photo') && p.stagePhoto?.[loc()];
 const localized=lang==='en'?p.photoEn:p.photo;
 const normal=stagePhoto||localized;
 const variants=p.id==='interior'?{}:hdPreviews[previewKey(p)]||{};
 const width=2400;
 const high=featured&&!stagePhoto&&p.id!=='interior'&&(variants[String(width)]||'/img/previews/'+previewKey(p)+'-2400.webp');
 const source=typeof high==='string'&&high.startsWith('/img/previews/')?high:normal;
 if(img.dataset.previewSource===source)return;
 img.dataset.previewSource=source;
 img.alt=lang==='es'?'Vista del proyecto '+p.name:'Preview of '+p.name;
 img.removeAttribute('srcset');img.removeAttribute('sizes');
 img.onerror=()=>{
   img.onerror=null;img.removeAttribute('srcset');img.removeAttribute('sizes');
   const fallback=stagePhoto?localized:source!==normal?normal:normal!==p.photo?p.photo:normal.endsWith('-1200.webp')?normal.replace('-1200.webp','-960.webp'):null;
   if(fallback)img.src=fallback;
 };
 if(source===normal&&coarse.matches&&normal.endsWith('-1200.webp')){
   img.sizes='(max-width:900px) 88vw, 420px';
   img.srcset=normal.replace('-1200.webp','-960.webp')+' 960w, '+normal+' 1200w';
 }
 img.src=source;
}
function promotePreview(i){const m=models[i];if(!m)return;const img=m.b.querySelector('img');if(img)photo(img,m.p,true);}
function loadHDPreviews(){fetch('/img/previews/spatial-hd.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Preview manifest unavailable');return r.json();}).then(data=>{if(!data||typeof data!=='object')return;hdPreviews=data;promotePreview(coarse.matches?Math.max(0,models.findIndex(m=>m.slot.classList.contains('sp-featured'))):Math.round(position));if(dialog.open){const p=models.find(m=>m.p.id===dialog.dataset.previewProject)?.p;if(p)photo(dialog.querySelector('img'),p,true);}}).catch(()=>{});}

let position = 0;
let target = 0;
let frame = 0;
let mobileScrollFrame = 0;
let wheelEnd = 0;

function updateCounter(index) {
  $('#sp-counter').textContent = [index + 1, models.length].map(value => String(value).padStart(2, '0')).join(' / ');
  $('#sp-prev').disabled = index === 0;
  $('#sp-next').disabled = index >= models.length - 1;
}

function renderFilters() {
  const selected = document.activeElement?.dataset?.spFilter;
  const holder = $('#sp-filters');
  const groups = [
    ['all', 'Todos', 'All'], ['coffee', 'Cafeterías', 'Coffee shops'],
    ['bakery', 'Panaderías', 'Bakeries'], ['barber', 'Barberías', 'Barbershops'],
    ['gym', 'Gimnasios', 'Gyms'], ['interior', 'Interiores', 'Interiors'],
    ['retail', 'Artesanía', 'Crafts'], ['services', 'Servicios', 'Services'], ['fashion', 'Moda', 'Fashion'],
  ];
  holder.replaceChildren();
  for (const [id, es, en] of groups) {
    const button = el('button', 'sp-pill');
    button.type = 'button';
    button.dataset.spFilter = id;
    button.setAttribute('aria-pressed', String(filter === id));
    button.innerHTML = icons[id];
    button.append(el('span', '', lang === 'es' ? es : en));
    button.addEventListener('click', () => {
      filter = id;
      renderFilters();
      render();
    });
    holder.append(button);
  }
  if (selected) holder.querySelector(`[data-sp-filter="${selected}"]`)?.focus({ preventScroll: true });
}

function render() {
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  clearTimeout(wheelEnd);
  cards.replaceChildren();
  position = target = 0;
  const list = filter === 'all' ? data : data.filter(p => (p.group || p.id) === filter);
  models = list.map((p, index) => {
    const slot = el('div', 'sp-slot');
    const button = el('button', 'sp-card');
    button.type = 'button';
    button.setAttribute('aria-label', `${words[lang].cta}: ${p.name}`);
    button.setAttribute('aria-haspopup', 'dialog');

    const image = el('img', '');
    image.dataset.stagePhoto = '';
    image.width = 1280;
    image.height = 720;
    image.decoding = 'async';
    image.loading = index < 3 ? 'eager' : 'lazy';
    if (index === 0) image.fetchPriority = 'high';
    photo(image, p, index === 0);

    const info = el('span', 'sp-copy');
    const text = el('span', 'sp-copy-text');
    text.append(el('strong', '', p.name), el('small', '', p.desc[loc()]));
    info.append(text, el('span', 'sp-case-cta', words[lang].cta));
    button.append(image, info);
    button.addEventListener('click', () => { if (!swallow) open(p, button); });
    button.addEventListener('focus', () => photo(image, p, true));

    slot.append(button);
    cards.append(slot);
    return { slot, b: button, p };
  });
  const single = models.length === 1;
  cards.classList.toggle('sp-single', single);
  stage.classList.toggle('sp-single', single);
  cards.scrollLeft = 0;
  updateCounter(0);
  if (coarse.matches) setMobileActive(0);
  else paint();
}
function open(p,b){opener=b;$('#sp-case-title').textContent=p.name;$('#sp-case-category').textContent=p.cat[loc()];$('#sp-case-description').textContent=p.detail[loc()];dialog.dataset.previewProject=p.id;photo($('#sp-case-photo'),p,true);$('#sp-case-demo').href=lang==='en'?(p.id==='bakery'?'/hearth-and-crumb/en.html':(p.id==='interior'||p.spanishOnly)?p.url:p.id==='coffee'?'/demo-cafe/en/?mesa=7':p.url+'en/'):p.url;$('#sp-case-demo').textContent=lang==='en'&&p.spanishOnly?'Open demo (ES)':words[lang].demo;$('#sp-case-quote').textContent=words[lang].similar;$('#sp-case-quote').href='#configurar';$('#sp-case-quote').dataset.projectUrl=p.url;dialog.dataset.demo=p.id;$('#sp-case-photo').alt=(lang==='es'?'Vista de escritorio y móvil de ':'Desktop and mobile preview of ')+p.name;if(typeof dialog.showModal==='function'){dialog.showModal();document.documentElement.classList.add('sp-lock');}else location.href=p.url;}
$('#sp-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{document.documentElement.classList.remove('sp-lock');const back=opener;opener=null;if(back&&back.isConnected)back.focus({preventScroll:true});});$('#sp-case-quote').addEventListener('click',e=>{const id=dialog.dataset.demo,title=$('#sp-case-title').textContent;opener=null;document.documentElement.classList.remove('sp-lock');dialog.close();if(typeof window.JBConfigureDemo==='function'&&window.JBConfigureDemo(id,title))e.preventDefault();});dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
function setMobileActive(index) {
  position = target = index;
  models.forEach(({ slot }, i) => slot.classList.toggle('sp-featured', i === index));
  updateCounter(index);
  promotePreview(index);
}

function paint() {
  if (coarse.matches || !models.length) return;
  const active = Math.round(position);
  const { offsetWidth: width, offsetHeight: height } = models[0].slot;
  const reveal = cards.clientWidth - width;

  models.forEach(({ slot, b }, index) => {
    const distance = index - position;
    const behind = Math.max(0, distance);
    const shown = distance > -1 && distance < 2.8;
    const scale = 1 - .115 * Math.min(behind, 2.8);
    const offset = width * (1 - scale) + reveal * .43 * behind + Math.min(0, distance) * width * .18;
    const lift = height * (1 - scale) * .62 - 8 * behind;
    const tilt = reduced.matches ? 0 : Math.min(behind, 2) * 3.5;
    const opacity = distance < 0 ? 1 + distance : clamp(1 - .23 * behind, 0, 1) * clamp(2.8 - distance, 0, 1);

    slot.classList.toggle('sp-featured', index === active);
    slot.style.transform = distance === 0 ? 'none'
      : `translate3d(${offset.toFixed(2)}px,${lift.toFixed(2)}px,0) rotate(${tilt.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
    slot.style.opacity = shown ? String(opacity) : '0';
    slot.style.visibility = shown ? 'visible' : 'hidden';
    slot.style.pointerEvents = shown && opacity > .18 ? 'auto' : 'none';
    slot.style.zIndex = String(100 - index);
    b.tabIndex = index === active ? 0 : -1;
  });
  promotePreview(active);
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(tick);
}

function tick() {
  frame = 0;
  if (coarse.matches) return;
  position += (target - position) * (drag?.moved ? .38 : .17);
  if (Math.abs(target - position) < .006) position = target;
  paint();
  if (position !== target) schedule();
}

function setTarget(index) {
  target = clamp(index, 0, Math.max(0, models.length - 1));
  if (coarse.matches) {
    const slot = models[target]?.slot;
    if (slot) cards.scrollTo({
      left: slot.offsetLeft - models[0].slot.offsetLeft,
      behavior: reduced.matches ? 'instant' : 'smooth',
    });
    return;
  }
  updateCounter(Math.round(target));
  if (reduced.matches) {
    position = target;
    paint();
  } else {
    schedule();
  }
}

function change(direction) { setTarget(Math.round(target) + direction); }

$('#sp-prev').addEventListener('click', () => change(-1));
$('#sp-next').addEventListener('click', () => change(1));
stage.addEventListener('keydown', event => {
  if (event.target !== stage) return;
  const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
  if (!keys.includes(event.key)) return;
  event.preventDefault();
  if (event.key === 'Home') setTarget(0);
  else if (event.key === 'End') setTarget(models.length - 1);
  else change(event.key === 'ArrowLeft' ? -1 : 1);
});

cards.addEventListener('wheel', event => {
  if (coarse.matches || dialog.open || event.ctrlKey || models.length < 2) return;
  if (!event.shiftKey && Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
  const raw = event.deltaX || (event.shiftKey ? event.deltaY : 0);
  const delta = raw * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? cards.clientWidth : 1);
  if (!delta || (target <= 0 && delta < 0) || (target >= models.length - 1 && delta > 0)) return;
  event.preventDefault();
  setTarget(target + clamp(delta / 220, -1, 1));
  clearTimeout(wheelEnd);
  wheelEnd = setTimeout(() => setTarget(Math.round(target)), 135);
}, { passive: false });

cards.addEventListener('pointerdown', event => {
  if (coarse.matches || event.button !== 0 || event.pointerType !== 'mouse' || models.length < 2) return;
  swallow = false;
  clearTimeout(wheelEnd);
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, start: target, moved: false };
});
cards.addEventListener('pointermove', event => {
  if (!drag || drag.id !== event.pointerId) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (!drag.moved && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy)) {
    drag.moved = true;
    cards.setPointerCapture(event.pointerId);
    stage.classList.add('sp-is-dragging');
  }
  if (drag.moved) setTarget(drag.start - dx / Math.max(110, cards.clientWidth * .18));
});
function finishDrag(event) {
  if (!drag || drag.id !== event.pointerId) return;
  const moved = drag.moved;
  drag = null;
  stage.classList.remove('sp-is-dragging');
  if (cards.hasPointerCapture(event.pointerId)) cards.releasePointerCapture(event.pointerId);
  if (moved) {
    swallow = true;
    setTimeout(() => { swallow = false; }, 0);
    setTarget(Math.round(target));
  }
}
window.addEventListener('pointerup', finishDrag);
window.addEventListener('pointercancel', finishDrag);
cards.addEventListener('click', event => {
  if (swallow) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}, true);
cards.addEventListener('dragstart', event => event.preventDefault());

cards.addEventListener('scroll', () => {
  if (!coarse.matches || mobileScrollFrame || !models.length) return;
  mobileScrollFrame = requestAnimationFrame(() => {
    mobileScrollFrame = 0;
    const start = models[0].slot.offsetLeft;
    let best = 0;
    let nearest = Infinity;
    models.forEach(({ slot }, index) => {
      const distance = Math.abs(slot.offsetLeft - start - cards.scrollLeft);
      if (distance < nearest) {
        best = index;
        nearest = distance;
      }
    });
    if (best !== position) setMobileActive(best);
  });
}, { passive: true });

const mobileMenu = document.querySelector('.sp-mobile-menu');
if (mobileMenu) {
  mobileMenu.addEventListener('click', event => {
    if (event.target.closest('a')) mobileMenu.open = false;
  });
  mobileMenu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mobileMenu.open) {
      mobileMenu.open = false;
      mobileMenu.querySelector('summary').focus();
    }
  });
}

if ('ResizeObserver' in window) new ResizeObserver(paint).observe(cards);
else window.addEventListener('resize', paint, { passive: true });
coarse.addEventListener('change', render);
reduced.addEventListener('change', () => {
  if (!coarse.matches) setTarget(Math.round(target));
});
stage.setAttribute('aria-label', lang === 'es' ? 'Portafolio interactivo, usa las flechas izquierda y derecha' : 'Interactive portfolio, use left and right arrow keys');
renderFilters();
render();
loadHDPreviews();
root.dataset.ready = 'true';
const fallback = document.getElementById('portfolio-fallback');
if (fallback) fallback.hidden = true;
})();
