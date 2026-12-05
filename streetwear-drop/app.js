'use strict';
(()=>{const P=window.VOID_CATALOG,S=['S','M','L','XL','XS'],en=document.documentElement.lang==='en',t=(a,b)=>en?b:a,root=document.body.dataset.root,$=id=>document.getElementById(id),key='void-unit-v1',money=n=>new Intl.NumberFormat(en?'en-US':'es-US',{style:'currency',currency:'USD'}).format(n),find=id=>P.find(p=>p.id===id),int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b,variant=(id,c,s)=>id+'|'+c+'|'+s;
// Existing numeric variant keys stay stable. XS occupies the new final slot.
function fresh() {
  const inventory = {};
  const prices = {};
  for (const product of P) {
    prices[product.id] = product.price;
    const sizes = S.filter(size => product.sizes.includes(size));
    const combinations = product.colors.length * sizes.length;
    for (const color of product.colors.keys()) {
      for (const [slot,size] of sizes.entries()) {
        const index = color * sizes.length + slot;
        inventory[variant(product.id,color,S.indexOf(size))] =
          Math.floor(product.stock / combinations) + Number(index < product.stock % combinations);
      }
    }
  }
  return {inventory,prices,cart:{},orders:[]};
}
function normalize(raw){const d=fresh();if(!raw||typeof raw!=='object')return d;for(const k of Object.keys(d.inventory)){if(int(raw.inventory?.[k],0,999))d.inventory[k]=raw.inventory[k];else if(raw.inventory&&k.endsWith('|4'))d.inventory[k]=0;if(int(raw.cart?.[k],1,d.inventory[k]))d.cart[k]=raw.cart[k]}for(const p of P)if(int(raw.prices?.[p.id],1,10000))d.prices[p.id]=raw.prices[p.id];if(Array.isArray(raw.orders))for(const o of raw.orders.slice(0,100)){if(!o||typeof o.id!=='string'||!/^VU-[0-9A-F-]+$/.test(o.id)||!['new','ready','cancelled'].includes(o.status)||!Array.isArray(o.items))continue;const items=o.items.filter(x=>x&&Object.hasOwn(d.inventory,x.k)&&int(x.q,1,999)&&int(x.price,1,10000));if(items.length)d.orders.push({id:o.id,status:o.status,items,total:items.reduce((a,x)=>a+x.q*x.price,0)})}return d}
function load(){try{return normalize(JSON.parse(localStorage.getItem(key)||'null'))}catch{return fresh()}}let state=load();const selected=new Map(P.map(p=>[p.id,{c:p.defaultColor,s:0,back:false}]));
function save(){try{localStorage.setItem(key,JSON.stringify(state));return true}catch{return false}}
function el(tag,cls,txt){const x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x}function btn(txt,fn,cls=''){const b=el('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b}function img(product, color = 0, back = false) {
  const image = el('img');
  const fallback = root + 'art/' + product.id + '-' + color + '-' + (back ? 'back' : 'front') + '.svg';
  const assets = window.VOID_PHOTOS?.[product.assets];
  const front = color === assets?.referenceColor ? assets.imagenSola : assets?.fronts[color];
  if (!back && color === assets?.referenceColor && assets.imagenRecortada) {
    const cutout = assets.imagenRecortada;
    image.srcset = root + cutout.src + ' 420w, ' + root + cutout.medium + ' 640w, ' + root + cutout.src2x + ' 840w';
    image.sizes = '(max-width:620px) 90vw, 46vw';
  }
  image.src = !back && front ? root + front : fallback;
  image.addEventListener('error', () => {
    image.removeAttribute('srcset');
    image.src = fallback;
  }, {once:true});
  image.alt = product.name + ' · ' + (en ? product.en : product.es)[color];
  image.width = 500;
  image.height = 470;
  image.loading = 'lazy';
  image.decoding = 'async';
  return image;
}
function notify(msg){const n=$('toast')||$('status');if(!n)return;n.textContent=msg;n.hidden=false;if(n.id==='toast'){clearTimeout(notify.timer);notify.timer=setTimeout(()=>n.hidden=true,3000)}}
function persist(msg){if(!save())notify(t('Almacenamiento no disponible; cambios solo en esta visita.','Storage unavailable; changes for this visit only.'));else if(msg)notify(msg)}
function totals(){return Object.entries(state.cart).reduce((a,[k,q])=>a+q*state.prices[k.split('|')[0]],0)}
function available(k){return state.inventory[k]-(state.cart[k]||0)}
function change(k,d){const q=(state.cart[k]||0)+d;if(!int(q,0,state.inventory[k]))return false;if(q===0)delete state.cart[k];else state.cart[k]=q;persist();return true}
function badge(){if($('count'))$('count').textContent=Object.values(state.cart).reduce((a,b)=>a+b,0)}
const photos = window.VOID_PHOTOS;
const collection = P.filter(piece => piece.collection);
const defaultPiece = 'ash';
const localized = value => value?.[en ? 1 : 0];
const unspecified = t('Por especificar','To be specified');
const pieceFromHash = () => P.find(piece => location.hash === '#piece-' + piece.id)?.id;
let activePiece = pieceFromHash() || defaultPiece;
let lookMode = 'compare';
let reel;

function setImage(id, path, alt, cutout) {
  const image = $(id);
  if (cutout) {
    image.srcset = root + cutout.src + ' 420w, ' + root + cutout.medium + ' 640w, ' + root + cutout.src2x + ' 840w';
    image.sizes = '(max-width:620px) 90vw, 50vw';
  } else {
    image.removeAttribute('srcset');
    image.removeAttribute('sizes');
  }
  if (image.getAttribute('src') !== root + path) image.src = root + path;
  image.alt = alt;
}

function renderLook(p) {
  const assets = photos[p.assets];
  const color = (en ? p.en : p.es)[assets.referenceColor];
  const title = p.name + ' / ' + color;
  $('look-title').textContent = title;
  $('wear-story').textContent = localized(p.wear);
  $('wear-views').dataset.mode = lookMode;
  $('solo-look').hidden = lookMode === 'full' || lookMode === 'fit';
  $('model-look').hidden = lookMode === 'solo';
  setImage('solo-photo',assets.imagenSola,title + t(' · frontal',' · front'),assets.imagenRecortada);
  setImage('wear-photo',lookMode === 'fit' ? assets.onModelFit : assets.imagenEnHumano,
    title + (lookMode === 'fit' ? t(' · detalle del largo y el ajuste',' · length and fit detail') : t(' · estilismo en modelo',' · styling on model')));
  document.querySelectorAll('[data-look]').forEach(button => {
    button.setAttribute('aria-pressed',String(button.dataset.look === lookMode));
  });
}

function detailFigure(path, label, cutout) {
  const figure = el('figure');
  const image = el('img');
  image.src = root + path;
  image.alt = label;
  if (cutout) {
    image.srcset = root + cutout.small + ' 288w, ' + root + cutout.src + ' 420w, ' + root + cutout.medium + ' 640w, ' + root + cutout.src2x + ' 840w';
    image.sizes = '(max-width:620px) 44vw, 25vw';
  }
  image.width = 420;
  image.height = 360;
  image.loading = 'lazy';
  image.decoding = 'async';
  figure.append(image,el('figcaption','',label));
  return figure;
}

function renderStory(p) {
  const assets = photos[p.assets];
  const color = (en ? p.en : p.es)[assets.referenceColor];
  $('material-story').textContent = p.name + ' / ' + color;
  const specs = $('spec-list');
  specs.replaceChildren();
  const textile = p.textile;
  for (const [label,value] of [
    [t('Composición','Composition'),localized(textile.fibre)],
    [t('Gramaje','Weight'),textile.gsm && textile.gsm + ' g/m²'],
    [t('Hilado','Yarn'),localized(textile.yarn)],
    [t('Textura','Texture'),localized(textile.texture)],
    [t('Tacto','Hand feel'),localized(textile.hand)],
    [t('Caída','Drape'),localized(p.drape)],
    [t('Corte','Cut'),localized(p.cut)],
    [t('Construcción','Construction'),localized(p.construction)]
  ]) {
    const row = el('div');
    row.append(el('dt','',label),el('dd','',value || unspecified));
    specs.append(row);
  }
  $('detail-gallery').replaceChildren(...[
    [assets.imagenSola,t('Vista frontal','Front view'),assets.imagenRecortada],
    [assets.imagenDetalleTela,t('Punto y bolsillo','Knit and pocket')],
    [assets.collar,t('Cuello y capucha','Neckline and hood')],
    [assets.cuff,t('Puño y bajo','Cuff and hem')]
  ].map(([path,label,cutout]) => detailFigure(path,label,cutout)));
  $('process').hidden = !p.process.length;
  $('process-list').replaceChildren(...p.process.map(stage => {
    const row = el('li');
    const title = localized(stage.title);
    if (stage.asset) {
      const figure = detailFigure(assets[stage.asset === 'detail' ? 'imagenDetalleTela' : stage.asset],title);
      figure.querySelector('figcaption').remove();
      figure.querySelector('img').alt = '';
      row.append(figure);
    }
    row.append(el('h3','',title),el('p','',localized(stage.description)));
    return row;
  }));
  $('fit-piece').textContent = p.name + ' · ' + localized(p.fit.note);
  document.querySelectorAll('[data-piece]').forEach(link => {
    if (link.dataset.piece === p.id) link.setAttribute('aria-current','true');
    else link.removeAttribute('aria-current');
  });
  renderLook(p);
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
      const variantIndex = type === 'tones' ? index : S.indexOf(value);
      const control = btn(value,() => {
        if (type === 'tones') v.c = variantIndex;
        else v.s = variantIndex;
        render();
        $('fit-result').textContent = '';
      });
      control.setAttribute('aria-pressed',String(variantIndex === selectedIndex));
      control.dataset.control = type + variantIndex;
      if (type === 'size-options') control.disabled = available(variant(p.id,v.c,variantIndex)) === 0 && variantIndex !== selectedIndex;
      group.append(control);
    });
    return group;
  }
  body.append(options('Color',names,v.c,'tones'), options(t('Talla','Size'),p.sizes,v.s,'size-options'));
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
}

function selectPiece(id, {direction, reveal = false, updateURL = true} = {}) {
  const p = find(id);
  activePiece = p.id;
  if (updateURL && location.hash !== '#piece-' + id) history.replaceState(history.state,'','#piece-' + id);
  render();
  renderStory(p);
  reel.sync(id,direction);
  $('reel-name').textContent = p.name;
  $('reel-detail').href = '#piece-' + id;
  $('fit-result').textContent = '';
  if (reveal) {
    $('garment-title').focus({preventScroll:true});
    $('garment').scrollIntoView({block:'start'});
  }
}

function setupCatalog() {
  reel = window.buildVoidCarousel({
    viewport:$('piece-reel'), track:$('reel-track'), pieces:collection, root, photos, select:selectPiece
  });
  const detailLink = $('reel-detail');
  detailLink.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    selectPiece(activePiece,{reveal:true});
  });
  const backdrop = document.querySelector('.night-backdrop img');
  backdrop.addEventListener('error', () => {
    document.querySelectorAll('.night-backdrop source').forEach(source => source.remove());
    backdrop.removeAttribute('srcset');
    backdrop.src = root + window.VOID_SCENE.backdrop;
  },{once:true});
  for (const piece of collection) {
    const link = el('a','',piece.name);
    link.dataset.piece = piece.id;
    link.href = '#piece-' + piece.id;
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.pushState(history.state,'',link.hash);
      selectPiece(piece.id,{reveal:true,updateURL:false});
    });
    $('piece-links').append(link);
  }
  window.addEventListener('hashchange', () => {
    const id = pieceFromHash();
    if (id) selectPiece(id,{reveal:true,updateURL:false});
    else if (!location.hash) selectPiece(defaultPiece,{updateURL:false});
  });
  document.querySelectorAll('[data-look]').forEach(button => {
    button.addEventListener('click', () => {
      lookMode = button.dataset.look;
      renderLook(find(activePiece));
    });
  });
  selectPiece(activePiece,{updateURL:false});
  if (pieceFromHash()) requestAnimationFrame(() => $('garment').scrollIntoView({block:'start',behavior:'instant'}));
}

function applyFit(event) {
  event.preventDefault();
  const p = find(activePiece);
  const measurement = Number($('chest').value);
  if (!int(measurement,70,140)) return;
  let size = p.fit.chestMax.findIndex(max => measurement <= max);
  if (size !== -1 && $('fit-pref').value === 'loose') size++;
  const result = $('fit-result');
  if (!p.sizes[size]) {
    result.textContent = t('Medida fuera de la guía de esta prenda.','Measurement outside this garment’s fit guide.');
    return;
  }
  const selection = selected.get(p.id);
  const index = S.indexOf(p.sizes[size]);
  if (available(variant(p.id,selection.c,index)) <= 0) {
    result.textContent = p.sizes[size] + t(' es la talla orientativa. Está agotada en este color.',' is the suggested size. It is out of stock in this colour.');
    return;
  }
  selection.s = index;
  render();
  result.textContent = t('Talla seleccionada en la ficha: ','Size selected in the product details: ') + p.sizes[size];
}

function lineLabel(k){const [id,c,s]=k.split('|'),p=find(id);return p.name+' · '+(en?p.en:p.es)[Number(c)]+' · '+S[Number(s)]}
function renderBag(){if(!$('lines'))return;const host=$('lines');host.replaceChildren();for(const [k,q] of Object.entries(state.cart)){const row=el('div','row'),a=el('div'),b=el('div');a.append(el('b','',lineLabel(k)),el('small','',money(state.prices[k.split('|')[0]]*q)));const plus=btn('+',()=>{change(k,1);render();renderBag()});plus.disabled=available(k)<=0;b.append(btn('−',()=>{change(k,-1);render();renderBag()}),el('span','',' '+q+' '),plus);row.append(a,b);host.append(row)}if(!host.childElementCount)host.append(el('p','',t('Tu bolsa está vacía.','Your bag is empty.')));$('total').textContent=money(totals());$('confirm').disabled=!Object.keys(state.cart).length}
function checkout(e){e.preventDefault();if(!e.currentTarget.reportValidity()||!Object.keys(state.cart).length)return;if(state.orders.length>=100){notify(t('Restablece la demo para crear más pedidos.','Reset the demo to create more orders.'));return}const snapshot=JSON.stringify(state),items=Object.entries(state.cart).map(([k,q])=>({k,q,price:state.prices[k.split('|')[0]]}));if(items.some(x=>x.q>state.inventory[x.k]))return;const o={id:'VU-'+Date.now().toString(16).toUpperCase(),status:'new',items,total:totals()};for(const x of items)state.inventory[x.k]-=x.q;state.orders.unshift(o);state.cart={};if(!save()){state=normalize(JSON.parse(snapshot));$('status').textContent=t('No se pudo guardar el pedido.','Could not save the order.');return}render();renderBag();$('status').textContent=t('Pedido de prueba registrado: ','Sample order recorded: ')+o.id;e.currentTarget.reset()}
function renderAdmin(){if(!$('inventory'))return;const live=state.orders.filter(o=>o.status!=='cancelled');$('stats').replaceChildren(...[[t('Pedidos activos','Active orders'),live.length],[t('Importe de prueba','Sample value'),money(live.reduce((a,o)=>a+o.total,0))],[t('Stock total','Total stock'),Object.values(state.inventory).reduce((a,b)=>a+b,0)]].map(([n,v])=>{const x=el('div');x.append(el('small','',n),el('b','',String(v)));return x}));$('inventory').replaceChildren();for(const p of P){const section=el('section'),heading=el('h3','',p.name),price=el('input');price.type='number';price.min='1';price.max='10000';price.value=state.prices[p.id];const pl=el('label','','USD');pl.append(price);section.append(heading,pl,btn(t('Guardar precio','Save price'),()=>{const n=Number(price.value);if(!int(n,1,10000))return;state.prices[p.id]=n;persist(t('Precio actualizado.','Price updated.'));renderAdmin()}));for(let c=0;c<p.colors.length;c++)for(const size of p.sizes){const s=S.indexOf(size),k=variant(p.id,c,s),r=el('div','row'),inp=el('input');inp.type='number';inp.min=String(state.cart[k]||0);inp.max='999';inp.value=state.inventory[k];const l=el('label','edit',(en?p.en:p.es)[c]+' / '+S[s]);l.append(inp);r.append(l,btn(t('Guardar','Save'),()=>{const n=Number(inp.value);if(inp.value===''||!int(n,state.cart[k]||0,999)){notify(t('Stock inválido.','Invalid stock.'));return}state.inventory[k]=n;persist(t('Stock actualizado.','Stock updated.'));renderAdmin()}));section.append(r)}$('inventory').append(section)}$('orders').replaceChildren();if(!state.orders.length)$('orders').append(el('p','',t('No hay pedidos todavía.','No orders yet.')));for(const o of state.orders){const r=el('div','row'),a=el('div'),sel=el('select');a.append(el('b','',o.id+' · '+money(o.total)),el('small','',o.items.map(x=>x.q+' × '+lineLabel(x.k)).join('; ')));for(const [id,n] of [['new',t('Recibido','Received')],['ready',t('Listo','Ready')],['cancelled',t('Cancelado','Cancelled')]]){const op=el('option','',n);op.value=id;sel.append(op)}sel.value=o.status;sel.disabled=o.status==='cancelled';sel.setAttribute('aria-label',o.id);sel.addEventListener('change',()=>{if(sel.value==='cancelled'){if(!confirm(t('¿Cancelar y devolver las unidades?','Cancel and restore units?'))||o.items.some(x=>state.inventory[x.k]+x.q>999)){sel.value=o.status;return}for(const x of o.items)state.inventory[x.k]+=x.q}o.status=sel.value;persist(t('Estado actualizado.','Status updated.'));renderAdmin()});r.append(a,sel);$('orders').append(r)}}
if ($('catalog')) {
  setupCatalog();
  renderBag();
  $('open-bag').addEventListener('click', () => { renderBag(); $('bag-dialog').showModal(); });
  $('close-bag').addEventListener('click', () => $('bag-dialog').close());
  $('checkout').addEventListener('submit',checkout);
  $('fit-form').addEventListener('submit',applyFit);
}
if($('inventory')){renderAdmin();$('reset').addEventListener('click',()=>{if(confirm(t('¿Restablecer la simulación?','Reset simulation?'))){state=fresh();persist();renderAdmin()}});$('export').addEventListener('click',()=>{const rows=[['Order','Status','Variant','Quantity','Unit price USD'],...state.orders.flatMap(o=>o.items.map(x=>[o.id,o.status,lineLabel(x.k),x.q,x.price]))];const csv=rows.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\r\n'),url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=el('a');a.href=url;a.download='void-unit-demo.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)})}
addEventListener('storage',e=>{if(e.key===key){state=load();render();renderBag();renderAdmin()}});
})();