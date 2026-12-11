'use strict';
(()=>{const P=window.VOID_CATALOG,S=['S','M','L','XL'],en=document.documentElement.lang==='en',t=(a,b)=>en?b:a,root=document.body.dataset.root,$=id=>document.getElementById(id),key='void-unit-v1',money=n=>new Intl.NumberFormat(en?'en-US':'es-US',{style:'currency',currency:'USD'}).format(n),find=id=>P.find(p=>p.id===id),int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b,variant=(id,c,s)=>id+'|'+c+'|'+s;
function fresh(){const inventory={},prices={};for(const p of P){prices[p.id]=p.price;for(let c=0;c<3;c++)for(let s=0;s<4;s++){const i=c*4+s;inventory[variant(p.id,c,s)]=Math.floor(p.stock/12)+Number(i<p.stock%12)}}return {inventory,prices,cart:{},orders:[]}}
function normalize(raw){const d=fresh();if(!raw||typeof raw!=='object')return d;for(const k of Object.keys(d.inventory)){if(int(raw.inventory?.[k],0,999))d.inventory[k]=raw.inventory[k];if(int(raw.cart?.[k],1,d.inventory[k]))d.cart[k]=raw.cart[k]}for(const p of P)if(int(raw.prices?.[p.id],1,10000))d.prices[p.id]=raw.prices[p.id];if(Array.isArray(raw.orders))for(const o of raw.orders.slice(0,100)){if(!o||typeof o.id!=='string'||!/^VU-[0-9A-F-]+$/.test(o.id)||!['new','ready','cancelled'].includes(o.status)||!Array.isArray(o.items))continue;const items=o.items.filter(x=>x&&Object.hasOwn(d.inventory,x.k)&&int(x.q,1,999)&&int(x.price,1,10000));if(items.length)d.orders.push({id:o.id,status:o.status,items,total:items.reduce((a,x)=>a+x.q*x.price,0)})}return d}
function load(){try{return normalize(JSON.parse(localStorage.getItem(key)||'null'))}catch{return fresh()}}let state=load();const selected=new Map(P.map(p=>[p.id,{c:p.id==='hood'?1:0,s:0,back:false}]));
function save(){try{localStorage.setItem(key,JSON.stringify(state));return true}catch{return false}}
function el(tag,cls,txt){const x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x}function btn(txt,fn,cls=''){const b=el('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b}function img(p,c=0,back=false){const i=el('img');const fallback=root+'art/'+p.id+'-'+c+'-'+(back?'back':'front')+'.svg?v=r2';i.src=!back&&window.VOID_PHOTOS?root+'photos/'+p.id+'-'+c+'.webp?v=r2':fallback;i.addEventListener('error',()=>{if(!i.src.endsWith(fallback.slice(2)))i.src=fallback},{once:true});i.alt=p.name+' · '+(en?p.en:p.es)[c];i.width=800;i.height=800;i.loading='lazy';i.decoding='async';return i}
function notify(msg){const n=$('toast')||$('status');if(!n)return;n.textContent=msg;n.hidden=false;if(n.id==='toast'){clearTimeout(notify.timer);notify.timer=setTimeout(()=>n.hidden=true,3000)}}
function persist(msg){if(!save())notify(t('Almacenamiento no disponible; cambios solo en esta visita.','Storage unavailable; changes for this visit only.'));else if(msg)notify(msg)}
function totals(){return Object.entries(state.cart).reduce((a,[k,q])=>a+q*state.prices[k.split('|')[0]],0)}
function available(k){return state.inventory[k]-(state.cart[k]||0)}
function change(k,d){const q=(state.cart[k]||0)+d;if(!int(q,0,state.inventory[k]))return false;if(q===0)delete state.cart[k];else state.cart[k]=q;persist();return true}
function badge(){if($('count'))$('count').textContent=Object.values(state.cart).reduce((a,b)=>a+b,0)}
const stories = {
  hood: {
    material: t('El algodón pesado de 450 g/m² da cuerpo a la capucha y al bolsillo canguro.', 'Heavy 450 g/m² cotton gives the hood and kangaroo pocket their shape.'),
    cut: t('Amplio, con capucha', 'Oversized, hooded'),
    detail: t('Bolsillo canguro', 'Kangaroo pocket'),
    fabric: t('Algodón · 450 g/m²', 'Cotton · 450 g/m²'),
    photo: 'material-800.webp',
    wear: t('La sudadera arena cae sobre la cintura. Un pantalón oscuro de pierna recta deja ver el volumen del bajo y los puños.', 'The sand hoodie falls over the waistband. Straight dark trousers frame the volume at the hem and cuffs.'),
    color: t('Arena', 'Sand')
  },
  ash: {
    material: t('El acabado ceniza acerca el tono de la capucha al del cuerpo. La ficha de esta prenda conceptual deja la composición y el gramaje por definir.', 'The ash finish brings the hood and body together tonally. Fibre composition and weight are unspecified for this concept piece.'),
    cut: t('Relajado, con capucha', 'Relaxed, hooded'),
    detail: t('Acabado tonal', 'Tonal finish'),
    fabric: t('Composición sin especificar', 'Composition unspecified'),
    photo: 'fabric-ash-800.webp?v=r2',
    wear: t('Con la capucha levantada, el gris claro enmarca el rostro. Un vaquero ancho y oscuro prolonga la caída relajada de la sudadera.', 'With the hood up, pale grey frames the face. Wide dark denim continues the relaxed line of the hoodie.'),
    color: t('Ceniza', 'Ash')
  },
  jacket: {
    material: t('El frontal mantiene la forma alrededor de los bolsillos de parche. La composición y el gramaje de esta chaqueta conceptual están por definir.', 'The front holds its shape around the patch pockets. Fibre composition and fabric weight are unspecified for this concept jacket.'),
    cut: t('Chaqueta estructurada', 'Structured jacket'),
    detail: t('Cierre frontal y bolsillos', 'Front closure and utility pockets'),
    fabric: t('Composición sin especificar', 'Composition unspecified'),
    photo: 'fabric-jacket-800.webp?v=r2',
    wear: t('El pantalón claro separa visualmente el bajo de la chaqueta oliva. Vista de lado, se aprecia el volumen de la manga y la posición del bolsillo.', 'Light trousers pick out the hem of the olive jacket. A three-quarter view shows the sleeve volume and the placement of the pocket.'),
    color: t('Oliva oscuro', 'Dark olive')
  }
};
const pieceFromHash = () => P.find(p => location.hash === '#piece-' + p.id)?.id;
let activePiece = pieceFromHash() || 'hood';

function renderStory(p) {
  const story = stories[p.id];
  $('material-story').textContent = story.material;
  $('fabric-photo').src = root + 'photos/' + story.photo;
  $('fabric-photo').alt = t('Detalle de ', 'Detail of ') + p.name;
  const specs = $('spec-list');
  specs.replaceChildren();
  for (const [label, value] of [
    [t('Tejido','Fabric'), story.fabric],
    [t('Corte','Cut'), story.cut],
    [t('Construcción','Construction'), story.detail]
  ]) {
    const row = el('div');
    row.append(el('dt','',label), el('dd','',value));
    specs.append(row);
  }
  $('look-title').textContent = p.name + ' / ' + story.color;
  $('wear-story').textContent = story.wear;
  $('wear-photo').src = root + 'photos/look-' + p.id + '.webp?v=r2';
  $('wear-photo').alt = t('Referencia de estilismo de ', 'Styling reference for ') + $('look-title').textContent;
  document.querySelectorAll('[data-piece]').forEach(link => {
    if (link.dataset.piece === p.id) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
}

function render() {
  badge();
  const host = $('catalog');
  if (!host) return;
  const p = find(activePiece);
  const v = selected.get(p.id);
  const k = variant(p.id,v.c,v.s);
  const names = en ? p.en : p.es;
  const focusKey = host.contains(document.activeElement) && document.activeElement.dataset.control;
  const article = el('article','garment product-' + p.id);
  const visual = el('figure','garment-visual');
  const photo = img(p,v.c,v.back);
  photo.alt = p.name + ' / ' + names[v.c] + (v.back ? t(' · dibujo técnico de espalda',' · technical back drawing') : '');
  const flip = btn(v.back ? t('Ver frente','View front') : t('Ver espalda técnica','View technical back'), () => { v.back = !v.back; render(); }, 'view-toggle');
  flip.dataset.control = 'flip';
  visual.append(photo,flip);
  const body = el('div','garment-info');
  const title = el('h2','',p.name);
  title.tabIndex = -1;
  title.id = 'garment-title';
  body.append(title,el('p','garment-price',money(state.prices[p.id])),el('p','',p.desc[en ? 1 : 0]));
  function options(label, values, selectedIndex, type) {
    const group = el('fieldset',type);
    group.append(el('legend','',label));
    values.forEach((value,index) => {
      const control = btn(value,() => {
        if (type === 'tones') v.c = index;
        else v.s = index;
        render();
      });
      control.setAttribute('aria-pressed',String(index === selectedIndex));
      control.dataset.control = type + index;
      if (type === 'size-options') control.disabled = available(variant(p.id,v.c,index)) === 0 && index !== selectedIndex;
      group.append(control);
    });
    return group;
  }
  body.append(options('Color',names,v.c,'tones'), options(t('Talla','Size'),S,v.s,'size-options'));
  const add = btn(available(k) ? t('Añadir a la bolsa','Add to bag') : t('Sin disponibilidad','Unavailable'),() => {
    if (change(k,1)) { render(); renderBag(); notify(t('Añadido: ','Added: ') + p.name); }
  },'primary');
  add.disabled = available(k) <= 0;
  add.dataset.control = 'add';
  const more = el('a','text-link',t('Ver tejido y corte','View fabric and cut'));
  more.href = '#material';
  body.append(el('small','',available(k) + t(' disponibles en esta variante',' available in this variant')),add,more);
  article.append(visual,body);
  host.replaceChildren(article);
  if (focusKey) host.querySelector('[data-control="' + focusKey + '"]')?.focus({preventScroll:true});
  renderStory(p);
}

function openPiece() {
  const id = pieceFromHash();
  if (!id || !$('catalog')) return;
  activePiece = id;
  render();
  $('garment-title').focus({preventScroll:true});
  $('garment').scrollIntoView({block:'start'});
}
if ($('catalog')) {
  window.addEventListener('hashchange',openPiece);
  document.querySelectorAll('[data-piece]').forEach(link => {
    link.addEventListener('click',() => { if (link.hash === location.hash) openPiece(); });
  });
  if (pieceFromHash()) requestAnimationFrame(openPiece);
}
function lineLabel(k){const [id,c,s]=k.split('|'),p=find(id);return p.name+' · '+(en?p.en:p.es)[Number(c)]+' · '+S[Number(s)]}
function renderBag(){if(!$('lines'))return;const host=$('lines');host.replaceChildren();for(const [k,q] of Object.entries(state.cart)){const row=el('div','row'),a=el('div'),b=el('div');a.append(el('b','',lineLabel(k)),el('small','',money(state.prices[k.split('|')[0]]*q)));const plus=btn('+',()=>{change(k,1);render();renderBag()});plus.disabled=available(k)<=0;b.append(btn('−',()=>{change(k,-1);render();renderBag()}),el('span','',' '+q+' '),plus);row.append(a,b);host.append(row)}if(!host.childElementCount)host.append(el('p','',t('Tu bolsa está vacía.','Your bag is empty.')));$('total').textContent=money(totals());$('confirm').disabled=!Object.keys(state.cart).length}
function checkout(e){e.preventDefault();if(!e.currentTarget.reportValidity()||!Object.keys(state.cart).length)return;if(state.orders.length>=100){notify(t('Restablece la demo para crear más pedidos.','Reset the demo to create more orders.'));return}const snapshot=JSON.stringify(state),items=Object.entries(state.cart).map(([k,q])=>({k,q,price:state.prices[k.split('|')[0]]}));if(items.some(x=>x.q>state.inventory[x.k]))return;const o={id:'VU-'+Date.now().toString(16).toUpperCase(),status:'new',items,total:totals()};for(const x of items)state.inventory[x.k]-=x.q;state.orders.unshift(o);state.cart={};if(!save()){state=normalize(JSON.parse(snapshot));$('status').textContent=t('No se pudo guardar el pedido.','Could not save the order.');return}render();renderBag();$('status').textContent=t('Pedido de prueba registrado: ','Sample order recorded: ')+o.id;e.currentTarget.reset()}
function renderAdmin(){if(!$('inventory'))return;const live=state.orders.filter(o=>o.status!=='cancelled');$('stats').replaceChildren(...[[t('Pedidos activos','Active orders'),live.length],[t('Importe de prueba','Sample value'),money(live.reduce((a,o)=>a+o.total,0))],[t('Stock total','Total stock'),Object.values(state.inventory).reduce((a,b)=>a+b,0)]].map(([n,v])=>{const x=el('div');x.append(el('small','',n),el('b','',String(v)));return x}));$('inventory').replaceChildren();for(const p of P){const section=el('section'),heading=el('h3','',p.name),price=el('input');price.type='number';price.min='1';price.max='10000';price.value=state.prices[p.id];const pl=el('label','','USD');pl.append(price);section.append(heading,pl,btn(t('Guardar precio','Save price'),()=>{const n=Number(price.value);if(!int(n,1,10000))return;state.prices[p.id]=n;persist(t('Precio actualizado.','Price updated.'));renderAdmin()}));for(let c=0;c<3;c++)for(let s=0;s<4;s++){const k=variant(p.id,c,s),r=el('div','row'),inp=el('input');inp.type='number';inp.min=String(state.cart[k]||0);inp.max='999';inp.value=state.inventory[k];const l=el('label','edit',(en?p.en:p.es)[c]+' / '+S[s]);l.append(inp);r.append(l,btn(t('Guardar','Save'),()=>{const n=Number(inp.value);if(inp.value===''||!int(n,state.cart[k]||0,999)){notify(t('Stock inválido.','Invalid stock.'));return}state.inventory[k]=n;persist(t('Stock actualizado.','Stock updated.'));renderAdmin()}));section.append(r)}$('inventory').append(section)}$('orders').replaceChildren();if(!state.orders.length)$('orders').append(el('p','',t('No hay pedidos todavía.','No orders yet.')));for(const o of state.orders){const r=el('div','row'),a=el('div'),sel=el('select');a.append(el('b','',o.id+' · '+money(o.total)),el('small','',o.items.map(x=>x.q+' × '+lineLabel(x.k)).join('; ')));for(const [id,n] of [['new',t('Recibido','Received')],['ready',t('Listo','Ready')],['cancelled',t('Cancelado','Cancelled')]]){const op=el('option','',n);op.value=id;sel.append(op)}sel.value=o.status;sel.disabled=o.status==='cancelled';sel.setAttribute('aria-label',o.id);sel.addEventListener('change',()=>{if(sel.value==='cancelled'){if(!confirm(t('¿Cancelar y devolver las unidades?','Cancel and restore units?'))||o.items.some(x=>state.inventory[x.k]+x.q>999)){sel.value=o.status;return}for(const x of o.items)state.inventory[x.k]+=x.q}o.status=sel.value;persist(t('Estado actualizado.','Status updated.'));renderAdmin()});r.append(a,sel);$('orders').append(r)}}
if($('catalog')){render();renderBag();$('open-bag').addEventListener('click',()=>{renderBag();$('bag-dialog').showModal()});$('close-bag').addEventListener('click',()=>$('bag-dialog').close());$('checkout').addEventListener('submit',checkout);document.querySelectorAll('[data-view]').forEach(b=>{if(b.tagName==='BUTTON')b.addEventListener('click',()=>{document.querySelectorAll('button[data-view]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$('study-img').src=root+'art/hood-0-'+b.dataset.view+'.svg'})});$('fit-form').addEventListener('submit',e=>{e.preventDefault();const n=Number($('chest').value);if(!int(n,70,140))return;let i=n<=92?0:n<=100?1:n<=108?2:3;if($('fit-pref').value==='loose')i++;$('fit-result').textContent=i>3||n>116?t('Fuera de esta guía. Consulta medidas reales.','Outside this guide. Check actual measurements.'):t('Talla orientativa: ','Indicative size: ')+S[i]})}
if($('inventory')){renderAdmin();$('reset').addEventListener('click',()=>{if(confirm(t('¿Restablecer la simulación?','Reset simulation?'))){state=fresh();persist();renderAdmin()}});$('export').addEventListener('click',()=>{const rows=[['Order','Status','Variant','Quantity','Unit price USD'],...state.orders.flatMap(o=>o.items.map(x=>[o.id,o.status,lineLabel(x.k),x.q,x.price]))];const csv=rows.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\r\n'),url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=el('a');a.href=url;a.download='void-unit-demo.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)})}
addEventListener('storage',e=>{if(e.key===key){state=load();render();renderBag();renderAdmin()}});
})();