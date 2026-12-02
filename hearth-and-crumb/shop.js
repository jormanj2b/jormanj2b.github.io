'use strict';

const es = document.documentElement.lang === 'es';
const t = (spanish, english) => es ? spanish : english;
const one = (selector) => document.querySelector(selector);
const menu = window.HC_DEMO_CATALOG[es ? 'es' : 'en'].filter((item) => item.active);
const byId = new Map(menu.map((item) => [item.id, item]));
const money = new Intl.NumberFormat(es ? 'es-US' : 'en-US', { style: 'currency', currency: 'USD' });
const urlFor = (item) => item.img;
const filters = one('#filters');
const grid = one('#products');
const search = one('#search');
const showMore = one('#show-more');
const bag = one('#cart');
const cartItems = one('#cart-items');
const pickup = one('#pickup');
const pickupDate = one('#pickup-date');
const cartResult = one('#cart-result');
const details = one('#product-dialog');
const productInfo = one('#product-info');
const announcer = one('#announce');
const cart = new Map();
const cartKey = 'hc-pickup-bag-v2';
const selected = ['3-0', '10-0', '22-0', '0-0', '1-0', '23-0'];
const all = t('Todo', 'All');
const groups = [all, ...new Set(menu.map((item) => item.group))];
const normalized = (value) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
const ordered = [...selected.map((id) => byId.get(id)).filter(Boolean), ...menu.filter((item) => !selected.includes(item.id))];
let group = all;
let expanded = false;

try {
  const saved = JSON.parse(localStorage.getItem(cartKey) || '{}');
  for (const [id, quantity] of Object.entries(saved || {})) {
    const item = byId.get(id);
    if (item && Number.isInteger(quantity) && quantity >= item.min) {
      cart.set(id, Math.min(quantity, item.stock));
    }
  }
} catch {
  // Storage may be unavailable in private browsing.
}

function persistCart() {
  try {
    localStorage.setItem(cartKey, JSON.stringify(Object.fromEntries(cart)));
  } catch {
    // The bag still works for the current page.
  }
  const count = [...cart.values()].reduce((sum, quantity) => sum + quantity, 0);
  one('#cart-count').textContent = String(count);
  one('#cart-open').setAttribute('aria-label', t(`Bolsa · ${count}`, `Bag · ${count}`));
}

function image(item, eager = false) {
  return `<img src="${urlFor(item)}" alt="" loading="${eager ? 'eager' : 'lazy'}" decoding="async">`;
}

function renderProducts() {
  const query = normalized(search.value);
  const results = ordered.filter((item) =>
    (group === all || item.group === group) && normalized(`${item.name} ${item.group} ${item.label}`).includes(query)
  );
  const visible = expanded || query ? results : results.slice(0, 6);
  grid.innerHTML = visible.map((item, index) => `<article class="product">
    <button class="product-photo" type="button" data-detail="${item.id}" aria-label="${t('Ver ficha de', 'View details for')} ${item.name}">${image(item, index < 6)}</button>
    <div class="product-copy">
      <p class="product-category">${item.group} · ${item.label}</p>
      <h3>${item.name}</h3>
      <div class="product-action">
        <span>${money.format(item.price)}</span>
        <button class="button button-outline" type="button" data-detail="${item.id}">${t('Ver producto', 'View product')}</button>
      </div>
    </div>
  </article>`).join('');
  one('#empty').hidden = results.length > 0;
  showMore.hidden = visible.length >= results.length;
  showMore.textContent = t('Ver más productos', 'See more products');
}

filters.innerHTML = groups.map((label, index) =>
  `<button type="button" data-group="${index}" aria-pressed="${index === 0}">${label}</button>`
).join('');
filters.addEventListener('click', (event) => {
  const button = event.target.closest('[data-group]');
  if (!button) return;
  group = groups[Number(button.dataset.group)];
  expanded = false;
  for (const option of filters.children) option.setAttribute('aria-pressed', String(option === button));
  renderProducts();
});
search.addEventListener('input', renderProducts);
showMore.addEventListener('click', () => {
  expanded = true;
  renderProducts();
  grid.querySelectorAll('article')[6]?.querySelector('button').focus();
});

function openProduct(item) {
  const related = menu.filter((candidate) => candidate.id.split('-')[0] === item.id.split('-')[0]);
  const variants = related.length > 1 ? `<label for="variant">${t('Presentación', 'Size')}</label>
    <select id="variant">${related.map((candidate) =>
      `<option value="${candidate.id}"${candidate.id === item.id ? ' selected' : ''}>${candidate.label}</option>`
    ).join('')}</select>` : '';
  productInfo.innerHTML = `<div class="detail-photo">${image(item, true)}</div><div class="detail-copy">
    <p class="eyebrow">${item.group}</p>
    <h2 id="product-title">${item.name}</h2>
    <p>${item.desc}</p>
    <p class="detail-price">${money.format(item.price)}</p>
    <p class="detail-meta">${t('Alérgenos', 'Allergens')}: ${item.allergens}<br>
    ${t('Preparación', 'Lead time')}: ${item.lead ? t(`${item.lead} h`, `${item.lead} hr`) : t('En el día', 'Same day')}</p>
    ${variants}
    <button class="button button-blue" type="button" data-add="${item.id}">${t('Añadir a la bolsa', 'Add to bag')}</button>
  </div>`;
  if (!details.open) details.showModal();
}

grid.addEventListener('click', (event) => {
  const button = event.target.closest('[data-detail]');
  if (button) openProduct(byId.get(button.dataset.detail));
});
productInfo.addEventListener('change', (event) => {
  if (event.target.id === 'variant') {
    openProduct(byId.get(event.target.value));
    one('#variant').focus();
  }
});
productInfo.addEventListener('click', (event) => {
  const button = event.target.closest('[data-add]');
  if (!button) return;
  const item = byId.get(button.dataset.add);
  const current = cart.get(item.id) || 0;
  if (current + item.min > item.stock) {
    button.textContent = t('Alcanzaste el máximo', 'Stock limit reached');
    return;
  }
  cart.set(item.id, current + item.min);
  persistCart();
  details.close();
  announcer.textContent = t(`Añadido: ${item.name}`, `Added: ${item.name}`);
  cartResult.textContent = '';
  openCart();
});

function earliestDate() {
  const hours = Math.max(0, ...[...cart.keys()].map((id) => byId.get(id).lead || 0));
  const earliest = new Date(Date.now() + hours * 3600000);
  return [earliest.getFullYear(), String(earliest.getMonth() + 1).padStart(2, '0'), String(earliest.getDate()).padStart(2, '0')].join('-');
}

function renderCart() {
  pickup.hidden = cart.size === 0;
  cartItems.innerHTML = cart.size ? [...cart.entries()].map(([id, quantity]) => {
    const item = byId.get(id);
    return `<article class="cart-item">
      ${image(item)}
      <div><h3>${item.name}</h3><p>${item.label} · ${money.format(item.price)}</p>
        <div class="quantity">
          <button type="button" data-step="-1" data-id="${id}" aria-label="${t('Restar', 'Decrease')} ${item.name}"${quantity <= item.min ? ' disabled' : ''}>−</button>
          <span>${quantity}</span>
          <button type="button" data-step="1" data-id="${id}" aria-label="${t('Sumar', 'Increase')} ${item.name}"${quantity >= item.stock ? ' disabled' : ''}>+</button>
          <button class="remove" type="button" data-remove="${id}" aria-label="${t('Quitar', 'Remove')} ${item.name}">${t('Quitar', 'Remove')}</button>
        </div>
      </div>
    </article>`;
  }).join('') : `<p class="empty">${t('Tu bolsa está vacía.', 'Your bag is empty.')}</p>`;
  one('#subtotal').textContent = money.format([...cart.entries()].reduce((total, [id, quantity]) => total + byId.get(id).price * quantity, 0));
  const min = earliestDate();
  pickupDate.min = min;
  if (pickupDate.value && pickupDate.value < min) pickupDate.value = '';
}

function openCart() {
  renderCart();
  if (!bag.open) bag.showModal();
}
one('#cart-open').addEventListener('click', openCart);
cartItems.addEventListener('click', (event) => {
  const button = event.target.closest('[data-id], [data-remove]');
  if (!button) return;
  if (button.dataset.remove) {
    cart.delete(button.dataset.remove);
  } else {
    const id = button.dataset.id;
    const item = byId.get(id);
    const quantity = cart.get(id);
    cart.set(id, Math.max(item.min, Math.min(item.stock, quantity + Number(button.dataset.step))));
  }
  persistCart();
  renderCart();
  const selector = button.dataset.id && `[data-id="${button.dataset.id}"][data-step="${button.dataset.step}"]:not(:disabled)`;
  const target = (selector && cartItems.querySelector(selector)) || cartItems.querySelector('button:not(:disabled)') || bag.querySelector('[data-close]');
  target.focus();
});
pickup.addEventListener('submit', (event) => {
  event.preventDefault();
  renderCart();
  if (!cart.size || !pickup.reportValidity()) return;
  const [year, month, day] = pickupDate.value.split('-').map(Number);
  const date = new Intl.DateTimeFormat(es ? 'es' : 'en', { dateStyle: 'long' }).format(new Date(year, month - 1, day));
  cart.clear();
  pickup.reset();
  persistCart();
  renderCart();
  cartResult.textContent = t(`Pedido de prueba listo para el ${date}.`, `Sample order ready for ${date}.`);
});

for (const dialog of [details, bag, one('#assistant')]) {
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
}
renderProducts();
persistCart();
