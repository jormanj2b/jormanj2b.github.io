'use strict';

const en = new URLSearchParams(location.search).get('lang') === 'en';
const t = (spanish, english) => en ? english : spanish;
const $ = (selector) => document.querySelector(selector);
const e = (value) => String(value ?? '').replace(/[&<>"']/g, (character) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]
);
const dashboardName = t('Panel de gestión', 'Business Manager');
document.documentElement.lang = en ? 'en' : 'es';
document.title = `${dashboardName} · Hearth & Crumb | JB Studios`;
$('#skip').textContent = t('Saltar al contenido', 'Skip to content');
$('#panel-label').textContent = dashboardName;
$('#store').textContent = t('Ver tienda', 'View shop');
$('#store').href = $('#shopLink').href = en ? '../en.html' : '../';
const languageLink = $('#language');
languageLink.textContent = en ? 'ES' : 'EN';
languageLink.lang = languageLink.hreflang = en ? 'es' : 'en';
languageLink.setAttribute('aria-label', en ? 'ES · Español' : 'EN · English');
languageLink.href = en ? '?lang=es' : '?lang=en';
$('#notice').textContent = t(
  'Demo pública · Usa datos ficticios. Los cambios se reinician al recargar.',
  'Public demo · Use sample data. Changes reset when the page reloads.'
);
$('#reset').textContent = t('Reiniciar demo', 'Reset demo');
$('#save').textContent = t('Guardar cambios', 'Save changes');
$('#close').setAttribute('aria-label', t('Cerrar', 'Close'));

const sections = [
  {
    title: t('Ventas', 'Sales'),
    tabs: [
      ['home', t('Resumen', 'Overview'), t('Resumen de ventas', 'Sales overview'),
        t('Consulta ventas, pedidos entregados y productos más vendidos.', 'See sales, delivered orders, and best-selling products.')],
      ['orders', t('Pedidos', 'Orders'), t('Pedidos', 'Orders'),
        t('Consulta el importe de cada pedido y selecciona su estado para actualizarlo.', 'Review order totals and select a status to update it.')],
    ],
  },
  {
    title: t('Operación', 'Operations'),
    tabs: [
      ['products', t('Productos', 'Products'), t('Productos', 'Products'),
        t('Encuentra y edita las fichas del catálogo de prueba.', 'Find and edit listings in the sample catalog.')],
      ['stock', t('Inventario', 'Inventory'), t('Inventario', 'Inventory'),
        t('Revisa existencias, alertas y movimientos de esta sesión.', 'Review stock levels, alerts, and changes from this session.')],
      ['calendar', t('Producción', 'Production'), t('Producción', 'Production'),
        t('Consulta los pedidos pendientes por fecha.', 'See open orders by date.')],
      ['clients', t('Clientes', 'Customers'), t('Clientes', 'Customers'),
        t('Consulta las fichas y el historial de los clientes de prueba.', 'Browse sample customer profiles and order history.')],
    ],
  },
  {
    title: t('Administración', 'Administration'),
    tabs: [
      ['settings', t('Configuración', 'Settings'), t('Configuración', 'Settings'),
        t('Ajusta la moneda y el horario de la demostración.', 'Adjust the demo currency and opening hours.')],
      ['integrations', t('Integraciones', 'Integrations'), t('Integraciones', 'Integrations'),
        t('Consulta los servicios disponibles en modo demostración.', 'See the services available in demo mode.')],
    ],
  },
];
const tabs = new Map(sections.flatMap(({ tabs }) => tabs.map(([key, ...labels]) => [key, labels])));
const states = ['requested', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'];
const state = (key) => ({
  requested: t('Solicitado', 'Requested'), confirmed: t('Confirmado', 'Confirmed'),
  preparing: t('Preparando', 'Preparing'), ready: t('Listo', 'Ready'),
  delivered: t('Entregado', 'Delivered'), cancelled: t('Cancelado', 'Cancelled'),
})[key];
const transitions = {
  requested: ['confirmed', 'cancelled'], confirmed: ['preparing', 'cancelled'],
  preparing: ['ready', 'cancelled'], ready: ['delivered', 'cancelled'], delivered: [], cancelled: [],
};

$('#tabs').innerHTML = sections.map(({ title, tabs }) => `<div class="nav-group">
  <p class="nav-group-title">${title}</p>
  <ul>${tabs.map(([key, label]) => `<li><button type="button" data-tab="${key}">${label}</button></li>`).join('')}</ul>
</div>`).join('');
const navButtons = [...document.querySelectorAll('#tabs [data-tab]')];
const workspaceNav = $('.workspace-nav');
const compactNav = matchMedia('(max-width: 760px)');
const adaptNav = () => { workspaceNav.open = !compactNav.matches; };
compactNav.addEventListener('change', adaptNav);
adaptNav();
let products,orders,clients,moves,settings,tab='home',period=7,action,serial=0,urls=[];
const day=n=>{let d=new Date();d.setDate(d.getDate()+n);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
function init(){urls.forEach(u=>URL.revokeObjectURL(u));urls=[];products=structuredClone(HC_DEMO_CATALOG[en?'en':'es']);clients=Array.from({length:8},(_,i)=>({id:i+1,name:t('Cliente ficticio ','Sample customer ')+(i+1),tag:t('Habitual','Returning'),notes:''}));orders=Array.from({length:24},(_,i)=>{let p=products[(i*3)%products.length],qty=Math.max(p.min,1+i%3),status=i<12?'delivered':states[i%4];return {id:1001+i,client:clients[i%8].id,product:p.id,name:p.name,qty,total:p.price*qty,date:day(i<12?-(i%7):i%5),status}});moves=[];settings={currency:'USD',open:'08:00',close:'20:00'};serial=0;render()}
const money=n=>new Intl.NumberFormat(en?'en-US':'es-US',{style:'currency',currency:settings.currency}).format(n),msg=s=>$('#status').textContent=s,err=s=>{$('#error').textContent=s;return false},td=x=>'<td>'+x+'</td>',btn=(label,act,id)=>'<button type="button" data-act="'+act+'" data-id="'+e(id)+'">'+e(label)+'</button>',metric=(label,value,featured=false)=>`<div class="metric${featured ? ' metric-featured' : ''}">${e(label)}<strong>${e(value)}</strong></div>`,table=(head,rows)=>'<div class="table-wrap" role="region" aria-labelledby="title" tabindex="0"><table><thead><tr>'+head.map(x=>'<th scope="col">'+e(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>',opts=(arr,cur)=>arr.map(x=>'<option '+(x===cur?'selected':'')+'>'+e(x)+'</option>').join(''),field=(label,id,value,type='text',extra='')=>'<label>'+e(label)+'<input id="'+id+'" type="'+type+'" value="'+e(value)+'" '+extra+'></label>',select=(label,id,arr,cur)=>'<label>'+e(label)+'<select id="'+id+'">'+opts(arr,cur)+'</select></label>',photo=p=>p.img?(p.img.startsWith('blob:')?p.img:'../'+p.img):'';
function showSales(content) {
  const delivered = orders.filter((order) =>
    order.status === 'delivered' && order.date >= day(1 - period) && order.date <= day(0)
  );
  const sum = delivered.reduce((total, order) => total + order.total, 0);
  const step = period === 7 ? 1 : 7;
  const count = Math.ceil(period / step);
  const values = Array.from({ length: count }, (_, index) => {
    const start = day(1 - period + index * step);
    const end = day(Math.min(0, 1 - period + (index + 1) * step - 1));
    return {
      start, end,
      total: delivered.filter((order) => order.date >= start && order.date <= end)
        .reduce((total, order) => total + order.total, 0),
    };
  });
  const max = Math.max(1, ...values.map(({ total }) => total));
  const column = 480 / count;
  const productsByQuantity = new Map();
  for (const { name, qty } of delivered) {
    productsByQuantity.set(name, (productsByQuantity.get(name) || 0) + qty);
  }
  const bestSellers = [...productsByQuantity].sort((a, b) => b[1] - a[1]).slice(0, 5);

  $('#view-controls').innerHTML = `<label>${t('Periodo', 'Reporting period')}
    <select id="period">
      ${[7, 30, 90].map((days) => `<option value="${days}">${t(`Últimos ${days} días`, `Past ${days} days`)}</option>`).join('')}
    </select>
  </label>`;
  $('#period').value = period;
  $('#period').onchange = (event) => {
    period = Number(event.target.value);
    render();
    $('#period').focus();
  };

  const chart = values.map(({ start, end, total }, index) => {
    const x = 10 + index * column;
    const height = total / max * 112;
    const displayDate = start === end ? start : `${start} – ${end}`;
    const label = values.length <= 8 || index % 2 === 0
      ? `<text x="${x + (column - 8) / 2}" y="160" font-size="10" text-anchor="middle" fill="var(--text-secondary)">${start.slice(5)}</text>`
      : '';
    return `<rect x="${x}" y="${136 - height}" width="${column - 8}" height="${height}" rx="3" fill="var(--brand-forest)">
      <title>${e(`${displayDate} · ${money(total)}`)}</title></rect>${label}`;
  }).join('');

  content.innerHTML = `
    <div class="cards">
      ${metric(t('Importe entregado', 'Delivered value'), money(sum), true)}
      ${metric(t('Entregados', 'Delivered'), delivered.length)}
      ${metric(t('Clientes', 'Customers'), clients.length)}
      ${metric(t('Ticket medio', 'Average order'), money(delivered.length ? sum / delivered.length : 0))}
    </div>
    <div class="cols dashboard-detail">
      <section class="panel graph">
        <h2>${t('Evolución de ventas', 'Sales over time')}</h2>
        <p class="graph-caption">${t('Importe de pedidos entregados', 'Value of delivered orders')} · ${e(settings.currency)}</p>
        <svg viewBox="0 0 500 170" aria-hidden="true">
          <path d="M9 136h480" stroke="var(--border-wheat)"/>${chart}
        </svg>
        <details class="chart-values">
          <summary>${t('Ver importes por fecha', 'View amounts by date')}</summary>
          <ul>${values.map(({ start, end, total }) =>
            `<li><time>${start}</time>${start === end ? '' : ` – <time>${end}</time>`} · ${money(total)}</li>`
          ).join('')}</ul>
        </details>
      </section>
      <section class="panel">
        <h2>${t('Productos destacados', 'Top products')}</h2>
        <ol class="rank-list">${bestSellers.map(([name, quantity]) =>
          `<li><div class="row"><span>${e(name)}</span><b>${quantity} ${t('u.', 'units')}</b></div></li>`
        ).join('')}</ol>
      </section>
    </div>
    <section class="panel">
      <div class="status-heading"><h2>${t('Estados de pedidos', 'Order status')}</h2>
        <button type="button" data-show-orders>${t('Ver pedidos', 'View orders')}</button>
      </div>
      <ul class="status-grid">${states.map((status) =>
        `<li class="row"><span>${state(status)}</span><b>${orders.filter((order) => order.status === status).length}</b></li>`
      ).join('')}</ul>
    </section>`;
}

function render() {
  const [, title, description] = tabs.get(tab);
  const c = $('#content');
  $('#title').textContent = title;
  $('#description').textContent = description;
  $('#view-controls').replaceChildren();
  for (const button of navButtons) {
    const active = button.dataset.tab === tab;
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
  if (tab === 'home') {
    showSales(c);
    return;
  }
if(tab==='products'||tab==='stock'){c.innerHTML='<div class="toolbar"><input id="search" aria-label="'+t('Buscar producto','Search product')+'" placeholder="'+t('Buscar producto…','Search product…')+'">'+(tab==='products'?btn(t('Nuevo producto','New product'),'edit','new'):'')+'</div><div id="rows"></div>';const draw=()=>{let q=$('#search').value.toLowerCase(),list=products.filter(p=>(p.name+' '+p.label+' '+p.group).toLowerCase().includes(q));$('#rows').innerHTML=tab==='products'?table([t('Producto','Product'),t('Categoría','Category'),t('Precio','Price'),t('Estado','Status'),t('Acción','Action')],list.map(p=>'<tr>'+td((photo(p)?'<img src="'+e(photo(p))+'" width="48" height="48" loading="lazy" alt="">':'')+e(p.name+' · '+p.label))+td(e(p.group))+td(money(p.price))+td(p.active?t('Activo','Active'):t('Archivado','Archived'))+td(btn(t('Editar','Edit'),'edit',p.id))+'</tr>')):table([t('Producto','Product'),'Stock',t('Alerta','Alert'),t('Acción','Action')],list.map(p=>'<tr>'+td(e(p.name+' · '+p.label))+td(p.stock)+td(p.stock<=5?t('Bajo','Low'):t('Disponible','Available'))+td(btn(t('Ajustar','Adjust'),'stock',p.id))+'</tr>'))};$('#search').oninput=draw;draw();if(tab==='stock')c.insertAdjacentHTML('beforeend','<section class="panel"><h2>'+t('Movimientos de esta sesión','Session movements')+'</h2>'+moves.slice().reverse().map(m=>'<p>'+e(m)+'</p>').join('')+'</section>')}
if(tab==='orders'||tab==='calendar'){let list=tab==='calendar'?orders.filter(o=>!['cancelled','delivered'].includes(o.status)).slice().sort((a,b)=>a.date.localeCompare(b.date)):orders.slice().reverse();c.innerHTML=table([t('Pedido','Order'),t('Cliente','Customer'),t('Producto','Product'),t('Fecha','Date'),t('Importe','Amount'),t('Estado','Status')],list.map(o=>'<tr>'+td('#'+o.id)+td(e(clients.find(x=>x.id===o.client).name))+td(e(o.name)+' × '+o.qty)+td(o.date)+td(money(o.total))+td(btn(state(o.status),'order',o.id))+'</tr>'))}
if(tab==='clients')c.innerHTML=table([t('Cliente','Customer'),t('Etiqueta','Tag'),t('Pedidos','Orders'),t('Acción','Action')],clients.map(x=>'<tr>'+td(e(x.name))+td(e(x.tag))+td(orders.filter(o=>o.client===x.id).length)+td(btn(t('Ficha','Details'),'client',x.id))+'</tr>'));
if(tab==='settings'){c.innerHTML='<section class="panel"><form id="settingsForm">'+select(t('Moneda de prueba','Sample currency'),'currency',['USD','EUR'],settings.currency)+'<p class="muted">'+t('No convierte importes.','Does not convert amounts.')+'</p>'+field(t('Apertura','Opening'),'open',settings.open,'time','required')+field(t('Cierre','Closing'),'closeTime',settings.close,'time','required')+'<button class="primary">'+t('Guardar','Save')+'</button></form></section>';$('#settingsForm').onsubmit=x=>{x.preventDefault();if($('#open').value>=$('#closeTime').value)return msg(t('Horario inválido.','Invalid hours.'));settings={currency:$('#currency').value,open:$('#open').value,close:$('#closeTime').value};msg(t('Guardado en memoria.','Saved in memory.'));render()}}
if(tab==='integrations')c.innerHTML='<div class="cols">'+['Gmail','WhatsApp Business','CAPTCHA','Chatbot'].map(n=>'<section class="panel"><h2>'+n+'</h2><b>'+t('Modo demostración','Demo mode')+'</b><p>'+t('No se solicitan credenciales ni se envían mensajes desde este panel.','No credentials are requested and no messages are sent from this panel.')+'</p></section>').join('')+'</div>'}
function dialog(title,fields,fn){$('#editTitle').textContent=title;$('#fields').innerHTML=fields;$('#error').textContent='';action=fn;$('#editor').showModal()}
function edit(id){let p=products.find(x=>x.id===id)||{id:'new',name:'',label:products[0].label,group:products[0].group,size:products[0].size,price:0,min:1,lead:24,desc:'',allergens:'',stock:0,active:true,img:''};let allergens=t(['Trigo','Leche','Huevo','Almendra','Avellanas','Nueces','Pistacho','Cacahuete','Soja','Sésamo','Sulfitos'],['Wheat','Milk','Egg','Almond','Hazelnuts','Walnuts','Pistachio','Peanuts','Soy','Sesame','Sulfites']),current=p.allergens.split(',').map(x=>x.trim().toLowerCase()),all=[...new Set([...allergens,...p.allergens.split(',').map(x=>x.trim()).filter(Boolean)])];dialog(t('Ficha de producto','Product details'),'<div class="fields">'+field(t('Nombre','Name'),'pn',p.name,'text','required maxlength="80"')+select(t('Presentación','Presentation'),'pl',[...new Set(products.map(p=>p.label))],p.label)+select(t('Categoría','Category'),'pg',[...new Set(products.map(p=>p.group))],p.group)+select(t('Tamaño','Size'),'ps',[...new Set(products.map(p=>p.size))],p.size)+field(t('Precio','Price'),'pp',p.price,'number','required min="0" max="10000" step=".01"')+field(t('Mínimo','Minimum'),'pm',p.min,'number','required min="1" max="99"')+field(t('Horas de preparación','Lead hours'),'ph',p.lead,'number','required min="0" max="720"')+'<label class="full">'+t('Descripción','Description')+'<textarea id="pd" maxlength="600">'+e(p.desc)+'</textarea></label><div class="full"><b>'+t('Posibles alérgenos sin verificar','Possible unverified allergens')+'</b><div class="checks">'+all.map(x=>'<label><input type="checkbox" name="allergen" value="'+e(x)+'" '+(current.includes(x.toLowerCase())?'checked':'')+'>'+e(x)+'</label>').join('')+'</div></div><label class="full">'+t('Fotografía de prueba (memoria local)','Sample photo (local memory)')+'<input type="file" id="photo" accept="image/jpeg,image/png,image/webp"></label><img class="preview" id="preview" alt="" '+(photo(p)?'src="'+e(photo(p))+'"':'hidden')+'><label>'+t('Estado','Status')+'<select id="active"><option value="1">'+t('Activo','Active')+'</option><option value="0" '+(!p.active?'selected':'')+'>'+t('Archivado','Archived')+'</option></select></label></div>',()=>{let name=$('#pn').value.trim();if(!name)return err(t('Nombre obligatorio.','Name required.'));let next={...p,id:p.id==='new'?'demo-'+(++serial):p.id,name,label:$('#pl').value,group:$('#pg').value,size:$('#ps').value,price:+$('#pp').value,min:+$('#pm').value,lead:+$('#ph').value,desc:$('#pd').value,allergens:[...document.querySelectorAll('[name=allergen]:checked')].map(x=>x.value).join(', '),active:$('#active').value==='1',img:$('#preview').dataset.blob||p.img};if(p.id==='new')products.push(next);else Object.assign(p,next);return true});$('#photo').onchange=()=>{let f=$('#photo').files[0];if(!f)return;if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>8e6)return err(t('Imagen inválida o supera 8 MB.','Invalid image or over 8 MB.'));let url=URL.createObjectURL(f),test=new Image(),preview=$('#preview');urls.push(url);test.onload=()=>{if(!preview.isConnected||!$('#editor').open)return;preview.src=url;preview.dataset.blob=url;preview.hidden=false;$('#error').textContent=''};test.onerror=()=>err(t('Imagen inválida.','Invalid image.'));test.src=url}}
function switchTab(next) {
  if (next === tab) return;
  tab = next;
  msg('');
  render();
}

$('#tabs').onclick = (event) => {
  const button = event.target.closest('[data-tab]');
  if (!button) return;
  switchTab(button.dataset.tab);
  if (compactNav.matches) {
    workspaceNav.open = false;
    $('#title').focus();
  }
};

$('#content').onclick = (event) => {
  if (event.target.closest('[data-show-orders]')) {
    switchTab('orders');
    $('#title').focus();
    return;
  }
  let b=event.target.closest('[data-act]');if(!b)return;let id=b.dataset.id,p=products.find(p=>p.id===id);switch(b.dataset.act){case 'edit':edit(id);break;case 'stock':dialog(t('Ajustar existencias','Adjust stock'),'<p>'+e(p.name)+' · '+p.stock+'</p><label>'+t('Movimiento','Movement')+'<select id="kind"><option value="in">'+t('Entrada','In')+'</option><option value="out">'+t('Salida','Out')+'</option><option value="set">'+t('Corrección','Correction')+'</option></select></label>'+field(t('Cantidad','Quantity'),'qty',1,'number','required min="0" max="9999"'),()=>{let q=+$('#qty').value,k=$('#kind').value,old=p.stock,n=k==='in'?old+q:k==='out'?old-q:q;if(!Number.isInteger(n)||n<0||n>9999)return err(t('Existencias inválidas.','Invalid stock.'));p.stock=n;moves.push(p.name+' · '+old+' → '+n);return true});break;case 'order':{let o=orders.find(o=>o.id===+id),allowed=[o.status,...transitions[o.status]];dialog(t('Pedido de prueba','Sample order')+' #'+id,'<p>'+e(o.name)+' × '+o.qty+' · '+money(o.total)+'</p><label>'+t('Estado','Status')+'<select id="os">'+allowed.map(s=>'<option value="'+s+'">'+state(s)+'</option>').join('')+'</select></label>',()=>{let n=$('#os').value,prod=products.find(p=>p.id===o.product);if(n==='confirmed'&&o.status==='requested'){if(prod.stock<o.qty)return err(t('Stock insuficiente.','Insufficient stock.'));prod.stock-=o.qty}if(n==='cancelled'&&['confirmed','preparing','ready'].includes(o.status))prod.stock+=o.qty;o.status=n;return true});break}case 'client':{let c=clients.find(c=>c.id===+id);dialog(t('Cliente ficticio','Sample customer'),'<p>'+e(c.name)+'</p>'+select(t('Etiqueta','Tag'),'ct',[t('Nuevo','New'),t('Habitual','Returning'),'VIP',t('Corporativo','Corporate')],c.tag)+'<label>'+t('Notas ficticias','Sample notes')+'<textarea id="cn" maxlength="300">'+e(c.notes)+'</textarea></label><h3>'+t('Historial','History')+'</h3>'+orders.filter(o=>o.client===c.id).map(o=>'<p>#'+o.id+' · '+e(o.name)+' · '+state(o.status)+'</p>').join(''),()=>{c.tag=$('#ct').value;c.notes=$('#cn').value;return true});break}}};
$('#form').onsubmit=x=>{x.preventDefault();if(action&&action()!==false){$('#editor').close();msg(t('Cambio de prueba guardado.','Sample change saved.'));render()}};$('#close').onclick=()=>$('#editor').close();$('#reset').onclick=()=>{if(confirm(t('¿Reiniciar los cambios de prueba?','Reset sample changes?'))){msg('');init()}};init();
