(()=>{'use strict';
const root=document.getElementById('jb-spatial');if(!root)return;const $=s=>root.querySelector(s), all=s=>Array.from(root.querySelectorAll(s)), coarse=matchMedia('(max-width:900px), (pointer:coarse)'), reduced=matchMedia('(prefers-reduced-motion:reduce)');
let lang=document.documentElement.lang==='en'?'en':'es',filter='all',page=0,drag=null,swallow=false,frame=0,x=0,y=0,tx=0,ty=0,opener=null,panX=0,panY=0;
const cards=$('#sp-cards'),stage=$('#proyectos'),dialog=$('#sp-case');
const words={es:{home:'Inicio',work:'Portafolio',services:'Servicios',contact:'Contacto',talk:'Hablemos ↗',eyebrow:'ESTUDIO DIGITAL',lead:'Diseñamos, desarrollamos e implementamos soluciones digitales que atraen clientes y organizan tu operación.',explore:'Explorar portafolio →',quote:'Configurar proyecto ↗',hint:'Desplaza o arrastra para explorar el portafolio',filter:'Explora por tipo de negocio',note:'Propuesta visual independiente · Proyectos de demostración',back:'Volver al sitio principal ↗',cta:'Explorar caso →',demo:'Abrir demo ↗',similar:'Configurar un proyecto similar →'},en:{home:'Home',work:'Portfolio',services:'Services',contact:'Contact',talk:'Get in touch ↗',eyebrow:'DIGITAL STUDIO',lead:'We design, develop and implement digital solutions that attract customers and streamline your operations.',explore:'Explore portfolio →',quote:'Configure a project ↗',hint:'Scroll or drag to explore the portfolio',filter:'Explore by business type',note:'Independent visual concept · Demonstration projects',back:'Back to the main website ↗',cta:'Explore case →',demo:'Open demo ↗',similar:'Configure a similar project →'}};
const svg=p=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';
const icons={bakery:svg('<path d="M3 13c1-5 6-8 9-8s8 3 9 8l-3 5-4-2-2 3-2-3-4 2zM7 8l3 8m7-8-3 8M12 5v11"/>'),barber:svg('<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="m8 8 13 13M8 16 21 3m-9 9 2 2"/>'),coffee:svg('<path d="M3 8h14v6a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zm14 1h2a3 3 0 0 1 0 6h-2M2 22h19M7 2v3m5-3v3"/>'),retail:svg('<path d="M8 3h8v4c0 2 4 3 4 8a8 8 0 0 1-16 0c0-5 4-6 4-8zM7 8h10"/>'),services:svg('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V3h8v4m-13 5h18m-11 0v3h4v-3"/>'),gym:svg('<path d="M3 8v8m4-11v14m10-14v14m4-11v8M7 12h10M1 12h2m18 0h2"/>'),interior:svg('<path d="M4 12V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v5M4 11a2 2 0 0 0-2 2v5h20v-5a2 2 0 0 0-4 0v1H6v-1a2 2 0 0 0-2-2zm1 7v3m14-3v3"/>'),fashion:svg('<path d="m8 3-5 3-2 5 5 2v8h12v-8l5-2-2-5-5-3a4 4 0 0 1-8 0z"/>'),all:svg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'),arrow:svg('<path d="M13 4h7v7m0-7-9 9M10 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5"/>')};
const data=[
{id:'bakery',name:'Hearth & Crumb',cat:['Panadería / Café','Bakery / Café'],desc:['Catálogo, retiro en tienda y gestión.','Menu, pickup and management.'],detail:['Pastelería de barrio con catálogo, asistente, retiro en tienda y panel de gestión de muestra.','Neighborhood bakery with a menu, assistant, pickup and a sample management panel.'],photo:'/img/previews/hearth-preview-es-1200.webp',photoEn:'/img/previews/hearth-preview-en-1200.webp',url:'/hearth-and-crumb/'},
{id:'reborde',group:'bakery',name:'Reborde',cat:['Alimentación','Food'],desc:['Marca y catálogo de masa para hornear.','Cookie dough brand and catalog.'],detail:['Marca conceptual de masa para galletas con catálogo interactivo, dos sabores y seis recetas.','Concept cookie dough brand with an interactive catalog, two flavors and six recipes. Demo in Spanish.'],photo:'/img/previews/reborde-es-1200.webp',photoEn:'/img/previews/reborde-es-1200.webp',url:'/reborde/',spanishOnly:true},
{id:'barber',name:'Corte Norte',cat:['Barbería','Barbershop'],desc:['Reservas, servicios y citas.','Bookings, services and appointments.'],detail:['El cliente elige servicio, barbero y hora y recibe la confirmación de su cita.','Customers choose a service, barber and time and receive confirmation.'],photo:'/img/previews/barberia-es-1200.webp',photoEn:'/img/previews/barberia-en-1200.webp',url:'/demo-barberia/'},
{id:'coffee',name:'Café Almendro',cat:['Cafetería','Coffee shop'],desc:['Menú digital y pedidos por mesa.','Digital menu and table orders.'],detail:['Carta QR por mesa y panel de demostración para precios, platos y horarios.','Table QR menu and demo dashboard for prices, dishes and hours.'],photo:'/img/previews/cafe-es-1200.webp',photoEn:'/img/previews/cafe-en-1200.webp',url:'/demo-cafe/?mesa=7'},
{id:'retail',name:'Barro Lento',cat:['Artesanía','Crafts'],desc:['Catálogo y tienda online.','Catalog and online store.'],detail:['Tienda de cerámica con fichas de producto, variantes y carrito de prueba.','Ceramics store with product pages, variants and a test cart.'],photo:'/img/previews/tienda-es-1200.webp',photoEn:'/img/previews/tienda-en-1200.webp',url:'/demo-tienda/'},
{id:'services',name:'Ribera & Ochoa',cat:['Servicios','Services'],desc:['Presencia digital y captación.','Digital presence and inquiries.'],detail:['Sitio de asesoría con tarifas claras y formulario de contacto.','Advisory website with clear pricing and a contact form.'],photo:'/img/previews/asesoria-es-1200.webp',photoEn:'/img/previews/asesoria-en-1200.webp',url:'/demo-asesoria/'},
{id:'gym',name:'Forja',cat:['Gimnasio','Gym'],desc:['Planes y membresías.','Plans and memberships.'],detail:['Experiencia de gimnasio con reservas, membresías y gestión interactiva de demostración.','Gym experience with bookings, memberships and interactive demo management.'],photo:'/img/previews/gimnasio-es-1200.webp',photoEn:'/img/previews/gimnasio-en-1200.webp',url:'/demo-gimnasio/'},
{id:'interior',name:'Atelier Trazo',cat:['Interiores','Interiors'],desc:['Diseño y visualización de espacios.','Space design and visualization.'],detail:['Recorrido SVG, visualizaciones y simulador de espacios.','SVG storytelling, visualizations and a space simulator.'],photo:'/img/previews/atelier-trazo-final.svg',photoEn:'/img/previews/atelier-trazo-final.svg',url:'/atelier-trazo/'},
{id:'fashion',name:'VOID / UNIT',cat:['Moda','Fashion'],desc:['Colección, variantes y catálogo.','Collection, variants and catalog.'],detail:['Demo streetwear con variantes de color y talla, bolsa y gestión de inventario de prueba.','Streetwear demo with color and size variants, bag and sample inventory management.'],photo:'/img/previews/streetwear-drop-es-1200.webp',photoEn:'/img/previews/streetwear-drop-en-1200.webp',url:'/streetwear-drop/'}];
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;};
const loc=()=>lang==='es'?0:1;
let models=[],position=0,target=0,stageW=0,stageH=0,mobileScrollFrame=0;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
let hdPreviews={};
function previewKey(p){const base={bakery:'hearth-preview',reborde:'reborde',barber:'barberia',coffee:'cafe',retail:'tienda',services:'asesoria',gym:'gimnasio',interior:'atelier-trazo',fashion:'streetwear-drop'}[p.id];return base+'-'+((p.id==='interior'||p.spanishOnly)?'es':lang);}
function photo(img,p,featured=false){
 const normal=lang==='en'?p.photoEn:p.photo;
 const variants=p.id==='interior'?{}:hdPreviews[previewKey(p)]||{};
 const width=2400;
 const high=featured&&p.id!=='interior'&&(variants[String(width)]||'/img/previews/'+previewKey(p)+'-2400.webp');
 const source=typeof high==='string'&&high.startsWith('/img/previews/')?high:normal;
 if(img.dataset.previewSource===source)return;
 img.dataset.previewSource=source;
 img.alt=lang==='es'?'Vista de escritorio y móvil de '+p.name:'Desktop and mobile preview of '+p.name;
 img.removeAttribute('srcset');img.removeAttribute('sizes');
 img.onerror=()=>{
   img.onerror=null;img.removeAttribute('srcset');img.removeAttribute('sizes');
   const fallback=source!==normal?normal:normal!==p.photo?p.photo:normal.endsWith('-1200.webp')?normal.replace('-1200.webp','-960.webp'):null;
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

function updateCounter(index){const total=models.length;$('#sp-counter').textContent=String(index+1).padStart(2,'0')+' / '+String(total).padStart(2,'0');$('#sp-prev').disabled=index===0;$('#sp-next').disabled=index>=total-1;}
function renderFilters(){const selected=document.activeElement?.dataset?.spFilter;const holder=$('#sp-filters');holder.replaceChildren();const items=[['coffee','Cafeterías','Coffee shops'],['bakery','Panaderías','Bakeries'],['barber','Barberías','Barbershops'],['gym','Gimnasios','Gyms'],['interior','Interiores','Interiors'],['retail','Artesanía','Crafts'],['services','Servicios','Services'],['fashion','Moda','Fashion'],['all','Todos los proyectos','All projects']];for(const [id,es,en] of items){const b=el('button', 'sp-pill');b.type='button';b.dataset.spFilter=id;b.setAttribute('aria-pressed',String(filter===id));b.innerHTML=icons[id];b.append(el('span','',lang==='es'?es:en));b.addEventListener('click',()=>{filter=id;page=0;renderFilters();render();});holder.append(b);}if(selected)holder.querySelector('[data-sp-filter="'+selected+'"]')?.focus({preventScroll:true});}
function render(){
 if(frame){cancelAnimationFrame(frame);frame=0;}
 cards.replaceChildren();position=target=page=0;x=y=tx=ty=0;
 const list=filter==='all'?data:data.filter(p=>(p.group||p.id)===filter);
 models=list.map((p,i)=>{
   const slot=el('div', 'sp-slot'+(i===0?' sp-featured':'')),b=el('button', 'sp-card');
   b.type='button';b.setAttribute('aria-label',words[lang].cta.replace(' →','')+': '+p.name);b.setAttribute('aria-haspopup','dialog');
   const img=el('img','');img.width=1200;img.height=750;img.decoding='async';img.loading=i<3?'eager':'lazy';if(i===0)img.fetchPriority='high';photo(img,p,i===0);
   const badge=el('span', 'sp-badge');badge.innerHTML=icons[p.group||p.id];badge.append(el('span','',p.cat[loc()]));
   const corner=el('span', 'sp-corner');corner.innerHTML=icons.arrow;const copy=el('span', 'sp-copy');
   copy.append(el('strong','',p.name),el('small','',p.desc[loc()]),el('span', 'sp-case-cta',words[lang].cta));
   b.append(img,badge,corner,copy);b.addEventListener('click',()=>{if(!swallow)open(p,b);});b.addEventListener('pointerenter',()=>photo(img,p,true));b.addEventListener('focus',()=>photo(img,p,true));slot.append(b);cards.append(slot);return {slot,b,p};
 });
 cards.classList.toggle('sp-single',models.length===1);stage.classList.toggle('sp-single',models.length===1);
 stageW=stage.clientWidth;stageH=stage.clientHeight;cards.scrollLeft=0;updateCounter(0);paint();
}
function open(p,b){opener=b;$('#sp-case-title').textContent=p.name;$('#sp-case-category').textContent=p.cat[loc()];$('#sp-case-description').textContent=p.detail[loc()];dialog.dataset.previewProject=p.id;photo($('#sp-case-photo'),p,true);$('#sp-case-demo').href=lang==='en'?(p.id==='bakery'?'/hearth-and-crumb/en.html':(p.id==='interior'||p.spanishOnly)?p.url:p.id==='coffee'?'/demo-cafe/en/?mesa=7':p.url+'en/'):p.url;$('#sp-case-demo').textContent=lang==='en'&&p.spanishOnly?'Open demo (ES) ↗':words[lang].demo;$('#sp-case-quote').textContent=words[lang].similar;$('#sp-case-quote').href='#configurar';$('#sp-case-quote').dataset.projectUrl=p.url;dialog.dataset.demo=p.id;$('#sp-case-photo').alt=(lang==='es'?'Vista de escritorio y móvil de ':'Desktop and mobile preview of ')+p.name;if(typeof dialog.showModal==='function'){dialog.showModal();document.documentElement.classList.add('sp-lock');}else location.href=p.url;}
$('#sp-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{document.documentElement.classList.remove('sp-lock');const back=opener;opener=null;if(back&&back.isConnected)back.focus({preventScroll:true});});$('#sp-case-quote').addEventListener('click',e=>{const id=dialog.dataset.demo,title=$('#sp-case-title').textContent;opener=null;document.documentElement.classList.remove('sp-lock');dialog.close();if(typeof window.JBConfigureDemo==='function'&&window.JBConfigureDemo(id,title))e.preventDefault();});dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
function paint(){
 const active=clamp(Math.round(position),0,Math.max(0,models.length-1));
 if(coarse.matches){models.forEach(({slot,b})=>{slot.style.removeProperty('transform');slot.style.removeProperty('left');slot.style.removeProperty('top');slot.classList.remove('sharp-rest');slot.style.removeProperty('opacity');slot.style.removeProperty('visibility');slot.style.removeProperty('z-index');slot.style.removeProperty('pointer-events');b.tabIndex=0;});return;}
 models.forEach(({slot,b},i)=>{
   const d=i-position,far=Math.max(0,d),scale=Math.pow(.855,far)*(d<0?1+Math.min(-d,1.4)*.14:1);
   const shown=d>-.95&&d<6.5;
   const left=models.length===1?24:4+18.8*far-.72*far*far+Math.min(0,d)*32;
   const top=models.length===1?18:27-4.4*far-Math.min(0,d)*22;
   const dx=left*stageW/100-x*14*scale,dy=top*stageH/100-y*9*scale;
   const opacity=shown?clamp(d<0?1+d:1-Math.max(0,d-3.5)*.16,0,1):0;
   // A single composed projection per card; avoid transforming an already rasterized child.
   const rest=i===active&&Math.abs(d)<.001&&Math.abs(target-position)<.001&&Math.abs(tx-x)+Math.abs(ty-y)<.006&&!drag?.moved;
   slot.classList.toggle('sharp-rest',rest);
   const tilt=reduced.matches?'':' perspective(1350px) translate(50%,50%) rotateY(-14deg) rotateX(3deg) rotateZ(6deg) translate(-50%,-50%)';
   if(rest){
     slot.style.left=Math.round(dx)+'px';
     slot.style.top=Math.round(dy)+'px';
     slot.style.transform=tilt.trim()||'none';
   }else{
     slot.style.left='0px';slot.style.top='0px';
     slot.style.transform='translate3d('+dx.toFixed(2)+'px,'+dy.toFixed(2)+'px,0) scale('+scale.toFixed(4)+')'+tilt;
   }
   slot.style.opacity=String(opacity);slot.style.visibility=shown?'visible':'hidden';slot.style.pointerEvents=shown&&opacity>.35?'auto':'none';slot.style.zIndex=String(100-i+active);
   slot.classList.toggle('sp-featured',i===active);b.tabIndex=shown&&opacity>.35?0:-1;
 });
 promotePreview(active);
}
function setTarget(n,immediate=false){target=clamp(n,0,Math.max(0,models.length-1));updateCounter(Math.round(target));if(immediate||reduced.matches){position=target;paint();}else schedule();}
function tick(){frame=0;if(coarse.matches)return;const speed=drag?.moved ? .38 : .145;position+=(target-position)*speed;x+=(tx-x)*.13;y+=(ty-y)*.13;if(Math.abs(target-position)<.001)position=target;paint();if(Math.abs(target-position)+Math.abs(tx-x)+Math.abs(ty-y)>.006)schedule();}
function schedule(){if(!frame)frame=requestAnimationFrame(tick);}
function change(n){if(coarse.matches){cards.scrollBy({left:n*cards.clientWidth*.8,behavior:reduced.matches?'auto':'smooth'});return;}setTarget(Math.round(target)+n);}
$('#sp-prev').addEventListener('click',()=>change(-1));$('#sp-next').addEventListener('click',()=>change(1));
stage.addEventListener('keydown',e=>{if(e.target!==stage)return;if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();if(e.key==='Home')setTarget(0);else if(e.key==='End')setTarget(models.length-1);else change(['ArrowRight','ArrowDown'].includes(e.key)?1:-1);}});
let wheelEnd=0;
stage.addEventListener('wheel',e=>{if(coarse.matches||dialog.open||e.ctrlKey||models.length<2)return;const raw=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(!raw)return;const delta=raw*(e.deltaMode===1?16:e.deltaMode===2?stage.clientHeight:1);if((target<=0&&delta<0)||(target>=models.length-1&&delta>0))return;e.preventDefault();setTarget(target+clamp(delta/360,-1.2,1.2));clearTimeout(wheelEnd);wheelEnd=setTimeout(()=>setTarget(Math.round(target)),130);},{passive:false});
stage.addEventListener('pointermove',e=>{
 if(drag&&drag.id===e.pointerId){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>7&&!drag.moved){drag.moved=true;stage.setPointerCapture(e.pointerId);stage.classList.add('sp-is-dragging');}if(drag.moved)setTarget(drag.start+(-dx+dy*.5)/Math.max(130,stageW*.19));return;}
 if(coarse.matches||reduced.matches||e.pointerType!=='mouse')return;const r=stage.getBoundingClientRect();tx=(e.clientX-r.left)/r.width*2-1;ty=(e.clientY-r.top)/r.height*2-1;schedule();
});
stage.addEventListener('pointerleave',()=>{tx=ty=0;if(!coarse.matches&&!reduced.matches)schedule();});
stage.addEventListener('pointerdown',e=>{if(coarse.matches||e.button!==0||e.pointerType!=='mouse'||e.target.closest('.sp-canvas-controls'))return;swallow=false;clearTimeout(wheelEnd);drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:target,moved:false};});
function finish(e){if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;stage.classList.remove('sp-is-dragging');if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);if(d.moved){swallow=true;setTimeout(()=>swallow=false,0);setTarget(Math.round(target));}tx=ty=0;if(!reduced.matches)schedule();}
window.addEventListener('pointerup',finish);window.addEventListener('pointercancel',finish);stage.addEventListener('click',e=>{if(swallow){e.preventDefault();e.stopImmediatePropagation();}},true);stage.addEventListener('dragstart',e=>e.preventDefault());
cards.addEventListener('scroll',()=>{if(!coarse.matches||mobileScrollFrame)return;mobileScrollFrame=requestAnimationFrame(()=>{mobileScrollFrame=0;let best=0,min=Infinity;models.forEach(({slot},i)=>{const dist=Math.abs(slot.offsetLeft+slot.offsetWidth/2-cards.scrollLeft-cards.clientWidth/2);if(dist<min){min=dist;best=i;}});models.forEach(({slot},i)=>slot.classList.toggle('sp-featured',i===best));updateCounter(best);promotePreview(best);});},{passive:true});
const resize=()=>{stageW=stage.clientWidth;stageH=stage.clientHeight;paint();};if('ResizeObserver'in window)new ResizeObserver(resize).observe(stage);else window.addEventListener('resize',resize,{passive:true});
function translate(){all('[data-sp-t]').forEach(e=>e.textContent=words[lang][e.dataset.spT]);$('#sp-title').innerHTML=lang==='es'?'Sistemas web y<br> automatización para<br> <em>negocios reales.</em>':'Web systems and<br> automation for<br> <em>real businesses.</em>';all('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));stage.setAttribute('aria-label',lang==='es'?'Portafolio interactivo, usa las flechas para avanzar':'Interactive portfolio, use arrow keys to navigate');$('#sp-prev').setAttribute('aria-label',lang==='es'?'Proyecto anterior':'Previous project');$('#sp-next').setAttribute('aria-label',lang==='es'?'Proyecto siguiente':'Next project');renderFilters();render();}
coarse.addEventListener('change',()=>{page=0;render();});reduced.addEventListener('change',()=>{x=y=tx=ty=0;render();});translate();loadHDPreviews();
root.dataset.ready='true';const fallback=document.getElementById('portfolio-fallback');if(fallback)fallback.hidden=true;
})();