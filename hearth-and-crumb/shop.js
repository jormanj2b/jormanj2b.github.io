'use strict';

const locale = document.documentElement.lang;
const es = locale === 'es';
const t = (spanish, english) => es ? spanish : english;
const copy = translations[locale];
const one = (selector) => document.querySelector(selector);
const catalogData = window.HC_DEMO_CATALOG;
const menu = catalogData[locale].filter((item) => item.active);
const byId = new Map(menu.map((item) => [item.id, item]));
const money = new Intl.NumberFormat(es ? 'es-US' : 'en-US', { style: 'currency', currency: 'USD' });
const filters = one('#filters');
const grid = one('#products');
const search = one('#search');
const showMore = one('#show-more');
const bag = one('#cart');
const cartItems = one('#cart-items');
const pickup = one('#pickup');
const pickupDate = one('#pickup-date');
const checkout = one('#cart-checkout');
const cartResult = one('#cart-result');
const details = one('#product-dialog');
const productInfo = one('#product-info');
const announcer = one('#announce');
const cart = new Map();
const cartKey = 'hc-pickup-bag-v2';
const bakeryClock = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', hourCycle: 'h23',
});
const pickupCalendar = new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' });
const selected = ['3-0', '0-0', '1-0', '10-0', '4-0', '22-0'];
const featuredCount = 6;
const categories = Object.keys(copy.categories);
const spanishCategoryKeys = new Map(Object.entries(translations.es.categories).map(([key, label]) => [label, key]));
const categoryById = new Map(catalogData.es.map((item) => [item.id, spanishCategoryKeys.get(item.group)]));
const categoryFor = (item) => copy.categories[categoryById.get(item.id)] ?? item.group;
const presentations = new Map(
  ['whole', 'slice', 'unit', 'box'].map((key) => [translations.es.card[key], copy.card[key]])
);
const spanishLabelById = new Map(catalogData.es.map((item) => [item.id, item.label]));
const presentationFor = (item) => presentations.get(spanishLabelById.get(item.id)) ?? item.label;
const normalized = (value) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
const alternateLocale = es ? 'en' : 'es';
const otherProducts = new Map(catalogData[alternateLocale].map((item) => [item.id, item]));
const searchIndex = new Map(menu.map((item) => {
  const other = otherProducts.get(item.id);
  const otherCategory = translations[alternateLocale].categories[categoryById.get(item.id)];
  return [item.id, [item.name, categoryFor(item), presentationFor(item), other?.name, otherCategory, other?.label].map((value) => normalized(value ?? ''))];
}));
const ordered = [...selected.map((id) => byId.get(id)).filter(Boolean), ...menu.filter((item) => !selected.includes(item.id))];
const params = new URLSearchParams(location.search);
let category = categories.includes(params.get('category')) ? params.get('category') : 'all';
let expanded = params.get('expanded') === '1';
search.value = params.get('q') || '';

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(cartKey) || '{}');
    cart.clear();
    for (const [id, quantity] of Object.entries(saved || {})) {
      const item = byId.get(id);
      if (item && Number.isInteger(quantity) && quantity >= item.min && item.stock >= item.min) {
        cart.set(id, Math.min(quantity, item.stock));
      }
    }
  } catch {
    // Keep the in-memory bag when storage is unavailable.
  }
  updateBagCount();
}

function updateBagCount() {
  const count = [...cart.values()].reduce((sum, quantity) => sum + quantity, 0);
  one('#cart-count').textContent = String(count);
}

function persistCart() {
  try {
    localStorage.setItem(cartKey, JSON.stringify(Object.fromEntries(cart)));
  } catch {
    // The bag still works for the current page.
  }
  updateBagCount();
}

function image(item, eager = false) {
  return `<img src="${item.img}" alt="" loading="${eager ? 'eager' : 'lazy'}" decoding="async">`;
}

function updateLanguageLink() {
  const link = one(`.languages a[hreflang="${alternateLocale}"]`);
  const target = new URL(es ? 'en.html' : './', location.href);
  if (category !== 'all') target.searchParams.set('category', category);
  if (search.value.trim()) target.searchParams.set('q', search.value.trim());
  if (expanded) target.searchParams.set('expanded', '1');
  target.hash = location.hash || (target.search ? '#catalogo' : '');
  link.href = target.href;
}

function renderProducts() {
  const query = normalized(search.value);
  const words = query.split(/\s+/);
  const results = ordered.filter((item) => {
    const inCategory = category === 'all' || categoryById.get(item.id) === category;
    return inCategory && words.every((word) => searchIndex.get(item.id).some((text) => text.includes(word)));
  });
  const visible = expanded || query || category !== 'all' ? results : results.slice(0, featuredCount);
  grid.innerHTML = visible.map((item, index) => `<article class="product">
    <button class="product-photo" type="button" data-detail="${item.id}" aria-label="${copy.card.detailPrefix} ${item.name}, ${presentationFor(item)}">${image(item, index < 3)}</button>
    <div class="product-copy">
      <p class="product-category">${categoryFor(item)} · ${presentationFor(item)}</p>
      <h3>${item.name}</h3>
      <div class="product-action">
        <span>${money.format(item.price)}</span>
        <button class="button button-outline" type="button" data-detail="${item.id}" aria-label="${copy.card.viewProduct}: ${item.name}, ${presentationFor(item)}">${copy.card.viewProduct}</button>
      </div>
    </div>
  </article>`).join('');
  one('#empty').hidden = results.length > 0;
  showMore.hidden = visible.length >= results.length;
  updateLanguageLink();
}

filters.innerHTML = categories.map((key) =>
  `<button type="button" data-group="${key}" aria-pressed="${key === category}">${copy.categories[key]}</button>`
).join('');
filters.addEventListener('click', (event) => {
  const button = event.target.closest('[data-group]');
  if (!button) return;
  category = button.dataset.group;
  expanded = false;
  for (const option of filters.children) option.setAttribute('aria-pressed', String(option === button));
  renderProducts();
});
search.addEventListener('input', renderProducts);
window.addEventListener('hashchange', updateLanguageLink);
showMore.addEventListener('click', () => {
  expanded = true;
  renderProducts();
  grid.children[featuredCount]?.querySelector('button').focus();
});

function openProduct(item) {
  const related = menu.filter((candidate) => candidate.id.split('-')[0] === item.id.split('-')[0]);
  const variants = related.length > 1 ? `<label for="variant">${copy.card.presentation}</label>
    <select id="variant">${related.map((candidate) =>
      `<option value="${candidate.id}"${candidate.id === item.id ? ' selected' : ''}>${presentationFor(candidate)}</option>`
    ).join('')}</select>` : '';
  productInfo.innerHTML = `<div class="detail-photo">${image(item, true)}</div><div class="detail-copy">
    <p class="eyebrow">${categoryFor(item)} · ${presentationFor(item)}</p>
    <h2 id="product-title">${item.name}</h2>
    <p>${item.desc}</p>
    <p class="detail-price">${money.format(item.price)}</p>
    <p class="detail-meta">${copy.card.allergens}: ${item.allergens}<br>
    ${copy.card.leadTime}: ${item.lead ? `${item.lead} ${copy.card.hour}` : copy.card.sameDay}</p>
    ${variants}
    <button class="button button-primary" type="button" data-add="${item.id}">${copy.card.add}</button>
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
    button.textContent = copy.card.limit;
    return;
  }
  cart.set(item.id, current + item.min);
  persistCart();
  details.close();
  announcer.textContent = `${copy.card.added}: ${item.name}`;
  cartResult.hidden = true;
  openCart();
});

function earliestPickup(hours) {
  const ready = new Date(Date.now() + hours * 3600000);
  const local = Object.fromEntries(bakeryClock.formatToParts(ready).map(({ type, value }) => [type, value]));
  const day = new Date(`${local.year}-${local.month}-${local.day}T12:00:00Z`);
  const closing = day.getUTCDay() === 0 ? 14 : 19;
  if (Number(local.hour) >= closing) day.setUTCDate(day.getUTCDate() + 1);
  if (day.getUTCDay() === 1) day.setUTCDate(day.getUTCDate() + 1);
  return day;
}

function checkPickupDate() {
  const day = new Date(`${pickupDate.value}T12:00:00Z`);
  pickupDate.setCustomValidity(day.getUTCDay() === 1 ? copy.bag.closed : '');
}

function renderCart() {
  const lines = [...cart.entries()].map(([id, quantity]) => ({ item: byId.get(id), quantity }));
  checkout.hidden = pickup.hidden = lines.length === 0;
  cartItems.hidden = lines.length === 0 && !cartResult.hidden;
  if (!lines.length) {
    cartItems.innerHTML = `<div class="cart-empty"><p>${copy.bag.empty}</p>
      <a class="button button-outline" href="#catalogo" data-cart-browse>${copy.bag.browse}</a></div>`;
    return;
  }
  cartItems.innerHTML = lines.map(({ item, quantity }) => `<article class="cart-item">
      <div class="cart-photo">${image(item, true)}</div>
      <div class="cart-item-copy"><h3>${item.name}</h3>
        <p>${presentationFor(item)} · ${money.format(item.price)} ${copy.bag.each}</p>
        <div class="quantity">
          <button type="button" data-step="-1" data-id="${item.id}" aria-label="${copy.bag.decrease} ${item.name}"${quantity <= item.min ? ' disabled' : ''}>−</button>
          <span><span class="sr">${copy.bag.quantity} </span>${quantity}</span>
          <button type="button" data-step="1" data-id="${item.id}" aria-label="${copy.bag.increase} ${item.name}"${quantity >= item.stock ? ' disabled' : ''}>+</button>
        </div>
        <p class="cart-minimum">${copy.bag.minimum}: ${item.min}</p>
      </div>
      <div class="cart-item-side">
        <strong>${money.format(item.price * quantity)}</strong>
        <button class="remove" type="button" data-remove="${item.id}" aria-label="${copy.bag.remove} ${item.name}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 7.5h15M9 7.5V5h6v2.5m2.5 0-.8 12h-9.4l-.8-12M10 10.5v6m4-6v6"/></svg>
          <span class="sr">${copy.bag.remove}</span>
        </button>
      </div>
    </article>`).join('');

  const longest = lines.reduce((current, { item }) => item.lead > current.lead ? item : current, lines[0].item);
  const prepHours = longest.lead || 0;
  const earliest = earliestPickup(prepHours);
  const min = earliest.toISOString().slice(0, 10);
  const total = lines.reduce((sum, { item, quantity }) => sum + item.price * quantity, 0);
  one('#subtotal').textContent = money.format(total);
  one('#prep-time').textContent = prepHours ? copy.bag.prepHours.replace('{hours}', prepHours) : copy.card.sameDay;
  one('#prep-detail').textContent = copy.bag.prepLead.replace('{product}', longest.name);
  one('#pickup-help').textContent = `${copy.bag.earliest}: ${pickupCalendar.format(earliest)}.`;
  pickupDate.min = min;
  if (pickupDate.value && pickupDate.value < min) pickupDate.value = '';
  checkPickupDate();
}

function openCart() {
  renderCart();
  if (!bag.open) bag.showModal();
}
one('#cart-open').addEventListener('click', openCart);
cartItems.addEventListener('click', (event) => {
  if (event.target.closest('[data-cart-browse]')) {
    bag.close();
    return;
  }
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
pickupDate.addEventListener('input', checkPickupDate);
pickup.addEventListener('submit', (event) => {
  event.preventDefault();
  renderCart();
  if (!cart.size || !pickup.reportValidity()) return;
  const date = pickupCalendar.format(new Date(`${pickupDate.value}T12:00:00Z`));
  const name = one('#pickup-name').value.trim();
  const notes = one('#pickup-notes').value.trim();
  const title = document.createElement('strong');
  title.textContent = `${copy.bag.confirmed} ${date}.`;
  const summary = [
    name && `${copy.bag.name}: ${name}`,
    `${copy.bag.pickup} · ${copy.bag.subtotal}: ${one('#subtotal').textContent}`,
    notes && `${copy.bag.notes}: ${notes}`,
    copy.bag.note,
  ].filter(Boolean).map((line) => {
    const paragraph = document.createElement('p');
    paragraph.textContent = line;
    return paragraph;
  });
  cartResult.replaceChildren(title, ...summary);
  cartResult.hidden = false;
  cart.clear();
  pickup.reset();
  persistCart();
  renderCart();
  bag.querySelector('[data-close]').focus();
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
loadCart();
window.addEventListener('storage', (event) => {
  if (event.key !== null && event.key !== cartKey) return;
  loadCart();
  if (bag.open) renderCart();
});
