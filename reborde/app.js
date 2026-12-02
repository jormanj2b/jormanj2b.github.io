'use strict';

document.documentElement.classList.add('js');

const home = document.querySelector('#home');
const view = document.querySelector('#view');
const main = document.querySelector('#content');
const drawer = document.querySelector('#drawer');
const menuButton = document.querySelector('#menu-open');
const newsletter = document.querySelector('#newsletter');
const form = document.querySelector('#newsletter-form');
const newsletterStatus = document.querySelector('#newsletter-status');
const motion = document.querySelector('#motion');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const icon = (name, className = '') =>
  `<svg class="${className}" aria-hidden="true"><use href="#${name}"/></svg>`;
const nameOf = ({ lead, name }) => `${lead} ${name}`;
const productLink = (product) => `#/productos/${product.slug}`;
const recipeLink = (recipe) => `#/recetas/${recipe.slug}`;
const button = (href, label) => `<a class="button button-dark" href="${href}">${label}</a>`;
const eyebrow = (label) => `<p class="eyebrow">${icon('spark', 'mini-spark')}${label}</p>`;

function photoSrcset(key) {
  return `assets/${key}-480.webp 480w, ${assets[key]} 1024w`;
}

function imageMarkup(key, alt = '', className = '', eager = false, sizes = '(max-width: 760px) 90vw, 46vw') {
  const responsive = photoSizes.has(key) ? ` srcset="${photoSrcset(key)}" sizes="${sizes}"` : '';
  return `<img data-asset="${key}" src="${assets[key]}" alt="${alt}" class="${className}" loading="${eager ? 'eager' : 'lazy'}" decoding="async"${responsive}>`;
}

function replaceFailedImage(img) {
  if (img.dataset.fallback === 'true') return;
  img.dataset.fallback = 'true';
  img.closest('picture')?.querySelectorAll('source').forEach((source) => source.remove());
  img.removeAttribute('srcset');
  img.removeAttribute('sizes');
  img.src = fallbackArtwork(img.dataset.asset);
}

function wireImageFallbacks(root) {
  root.querySelectorAll('img[data-asset]').forEach((img) => {
    img.onerror = () => replaceFailedImage(img);
    if (img.complete && img.currentSrc && !img.naturalWidth) replaceFailedImage(img);
  });
}

function packaging(product, eager = false) {
  return `<picture>
    <source media="(max-width: 760px)" srcset="${photoSrcset(product.theme)}" sizes="90vw">
    ${imageMarkup(product.theme + '-wide', product.packAlt, '', eager)}
  </picture>`;
}

function marquee(id, content) {
  document.querySelector(id).innerHTML = `<div class="marquee-group">${content}</div><div class="marquee-group">${content}</div>`;
}

const phrases = ['Porciona', 'Hornea', 'Deja que se derrita', 'Parte y comparte'];
marquee('#tagline', Array.from({ length: 5 }, () => phrases.map((phrase) =>
  `<span>${phrase}</span>${icon('spark')}`).join('')).join(''));
marquee('#stockist-track', Array.from({ length: 5 }, () => stockists.map(({ image }) =>
  imageMarkup(image)).join('')).join(''));

function productSlide(product, index) {
  return `<article class="slide flavour-slide ${product.theme}" aria-roledescription="diapositiva" aria-label="${nameOf(product)}">
    <div class="flavour-copy">
      ${eyebrow(product.texture)}
      <h3><span>${product.lead}</span> ${product.name}</h3>
      <p>${product.short}</p>
      ${button(productLink(product), 'Ver producto')}
    </div>
    <div class="flavour-art">
      ${imageMarkup(product.theme, product.packAlt, 'flavour-photo', index === 0)}
      <div class="bake-stamp">
        <svg viewBox="0 0 100 100" aria-hidden="true"><path fill="#ffca62" stroke="#281432" stroke-width="1.3" d="M50 2 61 9 73 8 78 19 90 24 90 37 98 50 91 60 92 72 81 78 76 90 63 90 50 98 38 91 25 93 20 81 9 76 9 63 2 50 9 38 8 25 20 20 25 8 38 10Z"/></svg>
        <strong>${product.time}</strong><span>Min de horno</span>
      </div>
    </div>
  </article>`;
}

document.querySelector('#product-slides').innerHTML = products.map(productSlide).join('');
document.querySelector('#showcase-slides').innerHTML = products.map((product) =>
  `<div class="slide pack-slide" aria-roledescription="diapositiva" aria-label="${nameOf(product)}">
    <a href="${productLink(product)}">${packaging(product)}</a>
  </div>`).join('');

let motionPaused = reducedMotion.matches;
function updateMotion() {
  document.documentElement.classList.toggle('motion-paused', motionPaused);
  motion.setAttribute('aria-pressed', String(motionPaused));
  motion.querySelector('use').setAttribute('href', motionPaused ? '#play-icon' : '#pause-icon');
}
motion.addEventListener('click', () => {
  motionPaused = !motionPaused;
  updateMotion();
});
reducedMotion.addEventListener('change', ({ matches }) => {
  motionPaused = matches;
  updateMotion();
});
updateMotion();

function initCarousel(id, controlsId, autoplay = false) {
  const root = document.querySelector(id);
  const slides = Array.from(root.querySelectorAll('.slide'));
  const controls = document.querySelector(controlsId);
  let index = 0;
  let nextAutomatic = performance.now() + 6800;
  const dots = slides.map((slide, position) => {
    const dot = document.createElement('button');
    dot.className = 'dot';
    dot.type = 'button';
    dot.setAttribute('aria-label', `Mostrar ${slide.getAttribute('aria-label')}`);
    dot.addEventListener('click', () => activate(position));
    controls.append(dot);
    return dot;
  });

  function activate(position) {
    index = (position + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const selected = slideIndex === index;
      slide.classList.toggle('active', selected);
      slide.inert = !selected;
      slide.setAttribute('aria-hidden', String(!selected));
      dots[slideIndex].setAttribute('aria-pressed', String(selected));
    });
    nextAutomatic = performance.now() + 6800;
  }

  root.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    activate(index + (event.key === 'ArrowRight' ? 1 : -1));
    dots[index].focus();
  });

  if (autoplay) {
    setInterval(() => {
      if (motionPaused || home.hidden || document.hidden ||
          document.querySelector('dialog[open]') ||
          root.matches(':hover, :focus-within') ||
          root.getBoundingClientRect().top >= window.innerHeight ||
          root.getBoundingClientRect().bottom <= 0) {
        nextAutomatic = performance.now() + 6800;
        return;
      }
      if (performance.now() >= nextAutomatic) activate(index + 1);
    }, 350);
  }
  activate(0);
}

initCarousel('#product-carousel', '#product-controls', true);
initCarousel('#showcase-carousel', '#showcase-controls');

function recipeCard(recipe) {
  return `<article class="recipe-card">
    <a href="${recipeLink(recipe)}">
      <div class="recipe-media">
        ${imageMarkup(recipe.asset, recipe.alt, '', false, '(max-width: 650px) 90vw, (max-width: 1050px) 592px, 30vw')}
        <span class="time-badge"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="36" fill="none" stroke="currentColor" stroke-dasharray="1 3"/></svg><strong>${recipe.time}</strong> min<br>de horno</span>
      </div>
      <div class="recipe-copy"><h3><span>${recipe.lead}</span>${recipe.name}</h3>${icon('chevron')}</div>
    </a>
  </article>`;
}

const recipeTrack = document.querySelector('#recipe-track');
const previousRecipe = document.querySelector('#recipe-prev');
const nextRecipe = document.querySelector('#recipe-next');
const recipePosition = document.querySelector('#recipe-position');
recipeTrack.innerHTML = recipes.map(recipeCard).join('');

function recipeStride() {
  return recipeTrack.children[1].offsetLeft - recipeTrack.children[0].offsetLeft;
}

function moveRecipes(direction) {
  const stride = recipeStride();
  if (stride > 0) {
    const position = Math.round(recipeTrack.scrollLeft / stride);
    recipeTrack.scrollTo({ left: (position + direction) * stride, behavior: motionPaused ? 'instant' : 'smooth' });
  }
}

function updateRecipeControls() {
  if (home.hidden) return;
  const max = recipeTrack.scrollWidth - recipeTrack.clientWidth;
  const stride = recipeStride();
  if (!stride) return;
  previousRecipe.setAttribute('aria-disabled', String(recipeTrack.scrollLeft <= 1));
  nextRecipe.setAttribute('aria-disabled', String(recipeTrack.scrollLeft >= max - 1));
  const first = Math.round(recipeTrack.scrollLeft / stride) + 1;
  const visible = Math.round((recipeTrack.scrollWidth - max) / stride);
  recipePosition.textContent = visible === 1
    ? `Receta ${first} de ${recipes.length}`
    : `Recetas ${first}–${first + visible - 1} de ${recipes.length}`;
}

previousRecipe.addEventListener('click', () => moveRecipes(-1));
nextRecipe.addEventListener('click', () => moveRecipes(1));
recipeTrack.addEventListener('scroll', updateRecipeControls, { passive: true });
new ResizeObserver(updateRecipeControls).observe(recipeTrack);

function page(content, parentLabel = 'Inicio', parentLink = '#/') {
  return `<section class="view-section shell">
    <a class="breadcrumb" href="${parentLink}">${parentLabel}</a>
    ${content}
  </section>`;
}

function viewHeading(label, heading, description = '') {
  return `<div class="view-heading">${eyebrow(label)}<h1>${heading}</h1>${description ? `<p>${description}</p>` : ''}</div>`;
}

function catalog() {
  return page(`${viewHeading('Masa lista para hornear', 'Elige tu antojo', 'Cacao con sal marina o toffee con avellana. Porciona la masa y hornea cuando te apetezca.')}
    <div class="catalog-grid">${products.map((product) =>
      `<article class="catalog-card ${product.theme}"><a href="${productLink(product)}">
        ${packaging(product, true)}<h2>${nameOf(product)}</h2></a></article>`).join('')}
    </div>`);
}

function bakingGuide() {
  return `<section class="detail-subsection"><h2>Del paquete al horno</h2>
    <ol class="steps">
      <li><h3>Porciona</h3><p>Forma bolitas del mismo tamaño. Ponlas en una bandeja con papel de hornear y deja espacio entre ellas.</p></li>
      <li><h3>Hornea</h3><p>Precalienta a 175 °C. Hornea según el tiempo indicado para el sabor o la receta que elijas.</p></li>
      <li><h3>Deja reposar</h3><p>Espera cinco minutos antes de mover las galletas. El borde se asentará y el centro seguirá tierno.</p></li>
    </ol>
  </section>`;
}

function productDetail(product) {
  return page(`<div class="detail-grid">
      ${packaging(product, true)}
      <div class="detail-copy">${eyebrow(`${product.time} min de horno · ${product.texture}`)}<h1>${nameOf(product)}</h1>
        <p>${product.short}</p><p>${product.description}</p>${button('#/donde', 'Dónde encontrar')}
      </div>
    </div>
    ${bakingGuide()}`, 'Todos los sabores', '#/productos');
}

function recipeDetail(recipe) {
  return page(`<div class="detail-grid">
      ${imageMarkup(recipe.asset, recipe.alt, '', true)}
      <div class="detail-copy">${eyebrow(`${recipe.time} min de horno`)}<h1>${nameOf(recipe)}</h1><p>${recipe.intro}</p></div>
    </div>
    <section class="detail-subsection"><h2>Ingredientes</h2><ul>${recipe.ingredients.map((item) => `<li>${item}</li>`).join('')}</ul></section>
    <section class="detail-subsection"><h2>Preparación</h2><ol>${recipe.method.map((item) => `<li>${item}</li>`).join('')}</ol></section>`, 'Todas las recetas', '#/recetas');
}

function contact() {
  return page(`${viewHeading('Contacto', 'Escríbenos', 'Cuéntanos qué quieres saber sobre los sabores, una receta o la marca.')}
    <form id="contact-form">
      <label>Nombre<input name="name" autocomplete="name" required></label>
      <label>Correo electrónico<input name="email" type="email" autocomplete="email" required></label>
      <label>Mensaje<textarea name="message" rows="5" required></textarea></label>
      <p class="form-note">Formulario de demostración.</p>
      <button type="submit" class="button button-dark">Probar formulario</button>
      <p id="contact-status" role="status"></p>
    </form>`);
}

function stockistPage() {
  return page(`${viewHeading('Puntos de venta', 'Dónde encontrar', 'Estas tiendas son ficticias y muestran cómo funcionaría el directorio de Reborde.')}
    <div class="stockist-grid">${stockists.map(({ image, name, kind, slug }) =>
      `<a class="stockist-card" href="#/donde/${slug}">${imageMarkup(image, name)}<span>${kind}</span></a>`).join('')}</div>`);
}

function socialPage(network) {
  const heading = network === 'instagram' ? 'Instagram' : 'TikTok';
  return page(`${viewHeading('Redes', heading, '@rebordemasa es el nombre propuesto para este prototipo.')}
    <div class="simple-copy"><p>Descubre las recetas que formarían parte de nuestras publicaciones.</p>
    ${button('#/recetas', 'Explorar recetas')}</div>`);
}

const routes = new Map([
  ['/productos', ['Productos', catalog]],
  ['/recetas', ['Recetas', () => page(`${viewHeading('Recetas Reborde', 'Algo más que galletas')}
    <div class="catalog-grid recipe-grid">${recipes.map(recipeCard).join('')}</div>`)]],
  ['/nosotros', ['Nosotros', () => page(`
    <div class="detail-grid">${imageMarkup('duo', 'Dos bolsas de masa Reborde sobre pedestales rosas', '', true)}
      <div class="detail-copy">${eyebrow('Nosotros')}<h1>El centro se derrite.</h1>
        <p>Reborde nace del contraste entre el borde dorado y el centro que aún está tibio cuando partes una galleta.</p>
        <p>Preparamos masa para que tú decidas cuánto hornear y cómo servirlo. En un disco, en sartén o con una bola de helado encima.</p>
        ${button('#/productos', 'Conoce los sabores')}
      </div>
    </div>`)]],
  ['/contacto', ['Contacto', contact]],
  ['/donde', ['Dónde encontrar', stockistPage]],
  ['/guia', ['Guía de horneado', () => page(viewHeading('Guía', 'Cómo hornear') + bakingGuide())]],
  ['/privacidad', ['Privacidad', () => page(viewHeading('Información del prototipo', 'Privacidad',
    'Los formularios de esta demostración se procesan en el navegador. Los datos se borran del formulario al completar la simulación. El sitio carece de scripts de seguimiento de terceros.'))]],
  ['/redes/instagram', ['Instagram', () => socialPage('instagram')]],
  ['/redes/tiktok', ['TikTok', () => socialPage('tiktok')]]
]);
products.forEach((product) => routes.set(productLink(product).slice(1), [nameOf(product), () => productDetail(product)]));
recipes.forEach((recipe) => routes.set(recipeLink(recipe).slice(1), [nameOf(recipe), () => recipeDetail(recipe)]));
stockists.forEach(({ image, name, kind, slug }) => routes.set(`/donde/${slug}`, [name, () =>
  page(`${viewHeading('Comercio de muestra', name, kind)}
    <div class="simple-copy"><p>Ficha ficticia para ilustrar cómo se mostraría un punto de venta.</p></div>`,
    'Puntos de venta', '#/donde')]));

function renderRoute(moveFocus = false) {
  const path = location.hash.startsWith('#/') ? location.hash.slice(1).replace(/\/$/, '') || '/' : '/';
  const isHome = path === '/';
  const [title, render] = routes.get(path) ?? ['Página no encontrada', () =>
    page(viewHeading('Reborde', 'Página no encontrada') + button('#/', 'Volver al inicio'))];
  home.hidden = !isHome;
  view.hidden = isHome;
  view.innerHTML = isHome ? '' : render();
  document.title = isHome ? 'Reborde — Masa para galletas' : `${title} | Reborde`;
  document.querySelectorAll('.site-header a[href^="#/"], .drawer a[href^="#/"]').forEach((link) => {
    if (link.getAttribute('href') === `#${path}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (isHome) updateRecipeControls();
  else wireImageFallbacks(view);
  view.querySelector('#contact-form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    event.currentTarget.reset();
    view.querySelector('#contact-status').textContent = 'Prueba completada. Los datos del formulario se borraron.';
  });
  if (moveFocus) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    const heading = main.querySelector(isHome ? '#home-title' : '#view h1');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

window.addEventListener('hashchange', () => renderRoute(true));
document.querySelector('.skip').addEventListener('click', (event) => {
  event.preventDefault();
  main.focus();
  main.scrollIntoView({ behavior: 'instant' });
});

let idleTimer;
let completed = false;
let submissionTimer;
const idleEvents = ['mousemove', 'mousedown', 'touchstart', 'keydown', 'scroll'];

function scheduleNewsletter() {
  clearTimeout(idleTimer);
  if (completed || document.hidden || document.querySelector('dialog[open]')) return;
  idleTimer = setTimeout(() => {
    if (!document.hidden && !document.querySelector('dialog[open]')) newsletter.showModal();
  }, 5000);
}

idleEvents.forEach((type) => addEventListener(type, scheduleNewsletter, { passive: true }));
document.addEventListener('visibilitychange', scheduleNewsletter);
menuButton.addEventListener('click', () => {
  drawer.showModal();
  menuButton.setAttribute('aria-expanded', 'true');
  scheduleNewsletter();
});
drawer.addEventListener('close', () => {
  menuButton.setAttribute('aria-expanded', 'false');
  scheduleNewsletter();
});
drawer.addEventListener('click', (event) => {
  if (event.target.closest('a')) drawer.close();
});
document.querySelectorAll('dialog').forEach((dialog) => {
  dialog.addEventListener('click', (event) => {
    const box = dialog.getBoundingClientRect();
    const outside = event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom;
    if (event.target.closest('[data-close]') || (event.target === dialog && outside)) dialog.close();
  });
});

document.querySelector('[data-newsletter]').addEventListener('click', () => {
  newsletter.showModal();
  scheduleNewsletter();
});
newsletter.addEventListener('close', () => {
  if (submissionTimer) {
    clearTimeout(submissionTimer);
    submissionTimer = undefined;
    form.querySelector('[type="submit"]').disabled = false;
    form.querySelector('[type="submit"]').textContent = 'Apuntarme';
    form.removeAttribute('aria-busy');
    newsletterStatus.textContent = '';
  }
  scheduleNewsletter();
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const submit = form.querySelector('[type="submit"]');
  submit.disabled = true;
  submit.textContent = 'Procesando…';
  form.setAttribute('aria-busy', 'true');
  newsletterStatus.textContent = 'Validando el registro…';
  submissionTimer = setTimeout(() => {
    completed = true;
    submissionTimer = undefined;
    form.reset();
    form.hidden = true;
    form.removeAttribute('aria-busy');
    newsletterStatus.textContent = '¡Listo! Completaste el registro de prueba.';
    newsletter.querySelector('[data-close]').focus();
  }, 650);
});

wireImageFallbacks(document);
renderRoute();
scheduleNewsletter();
