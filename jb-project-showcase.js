'use strict';

const jbProjectShowcase = (() => {
  const languageKey = 'jb_lang';
  const params = new URLSearchParams(location.search);
  const pageLanguage = () => document.documentElement.lang === 'en' ? 'en' : 'es';
  const validLanguage = (value) => value === 'es' || value === 'en';
  let locale = validLanguage(params.get('preview-lang')) ? params.get('preview-lang') : pageLanguage();
  const t = (es, en) => locale === 'en' ? en : es;
  const pick = (value) => value[locale];
  const projectsById = new Map(portfolioProjects.map((project) => [project.id, project]));
  const projectsByCase = new Map(portfolioProjects.map((project) => [project.caseStudyUrl, project]));
  const filters = new Map([
    ['all', { es: 'Ver todo', en: 'All projects' }],
    ['reservas', { es: 'Gestionar citas', en: 'Book appointments' }],
    ['hosteleria', { es: 'Mostrar mi carta', en: 'Browse a menu' }],
    ['comercio', { es: 'Mostrar productos', en: 'Shop online' }],
    ['servicios', { es: 'Presentar servicios', en: 'Explore services' }],
  ]);
  const copy = {
    demo: { es: 'Ver demo', en: 'Live demo' },
    panel: { es: 'Ver panel demo', en: 'Admin panel' },
    case: { es: 'Ver caso de estudio', en: 'Case study' },
  };
  let refreshLanguage;
  const warmedImages = new Map();
  let filter = filters.has(params.get('filter')) ? params.get('filter') : 'all';
  let active = projectsByCase.get(location.hash) ?? projectsById.get(params.get('project')) ?? projectsById.get('hearth-and-crumb');

  const create = (tag, className, content) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content) node.textContent = content;
    return node;
  };

  function getProjects() {
    return filter === 'all' ? portfolioProjects : portfolioProjects.filter((project) => project.filterKey === filter);
  }

  function screenCopy() {
    return `<div class="jb-screen-copy">
      <p class="jb-screen-eyebrow" data-preview="eyebrow"></p>
      <p class="jb-screen-headline" data-preview="headline"></p>
      <p class="jb-screen-lead" data-preview="lead"></p>
      <span class="jb-screen-cta" data-preview="action"></span>
    </div>`;
  }

  function screenPhoto() {
    return '<div class="jb-screen-photo"><img alt="" decoding="async" loading="eager"></div>';
  }

  function screenHeader() {
    return `<div class="jb-screen-header">
      <span data-preview="title"></span><span class="jb-screen-menu"></span>
    </div>`;
  }

  function createStage(compact = false) {
    const stage = create('div', compact ? 'jb-showcase-stage jb-showcase-stage--compact' : 'jb-showcase-stage');
    stage.setAttribute('role', 'img');
    const keys = [15, 14, 13, 12, 9].map((count) =>
      `<div class="jb-key-row">${'<span class="jb-key"></span>'.repeat(count)}</div>`
    ).join('');
    stage.innerHTML = `
      <div class="jb-laptop-3d">
        <div class="jb-laptop-lid">
          <div class="jb-laptop-screen">
            <img class="jb-screen-capture" data-screen="laptop" alt="" decoding="async" hidden>
            ${screenHeader()}
            <div class="jb-laptop-page">${screenCopy()}${screenPhoto()}</div>
          </div>
        </div>
        <div class="jb-laptop-deck">
          <div class="jb-laptop-keyboard">${keys}</div>
          <div class="jb-laptop-trackpad"></div>
        </div>
      </div>
      <div class="jb-phone-3d">
        <div class="jb-phone-chassis">
          <div class="jb-phone-screen">
            <img class="jb-screen-capture" data-screen="phone" alt="" decoding="async" hidden>
            ${screenHeader()}${screenCopy()}${screenPhoto()}
            <div class="jb-screen-section" data-preview="section"></div>
          </div>
        </div>
      </div>`;
    return stage;
  }

  const photoSources = (project) => `${project.storeImage} 1x, ${project.storeImageRetina} 2x`;

  function updateStage(stage, project) {
    const { preview, deviceTheme, screenCaptures } = project;
    stage.lang = locale;
    stage.classList.toggle('jb-showcase-stage--bronze', Boolean(deviceTheme.laptopBronze));
    const title = pick(project.title);
    const headline = pick(preview.headline);
    stage.setAttribute('aria-label', t(`Vista de ${title} en portátil y móvil. ${headline}`, `${title} on laptop and phone. ${headline}`));
    const palette = {
      '--active-phone-chassis': deviceTheme.phoneChassis,
      '--active-phone-trim': deviceTheme.phoneTrim,
      '--active-ambient-glow': deviceTheme.ambientGlow,
      '--laptop-chassis': deviceTheme.laptopChassis,
      '--laptop-bronze': deviceTheme.laptopBronze,
      '--jb-screen-bg': preview.heroBg,
      '--jb-screen-ink': preview.inkColor,
      '--jb-screen-accent': preview.accentColor,
      '--jb-screen-accent-ink': preview.accentInk,
      '--jb-photo-position': preview.photoPosition,
    };
    for (const [property, value] of Object.entries(palette)) {
      if (value) stage.style.setProperty(property, value);
      else stage.style.removeProperty(property);
    }
    for (const image of stage.querySelectorAll('[data-screen]')) {
      const url = screenCaptures?.[locale]?.[image.dataset.screen];
      image.hidden = !url;
      if (url && image.getAttribute('src') !== url) image.src = url;
      if (!url) image.removeAttribute('src');
    }
    if (!project.storeImage) {
      stage.dataset.project = project.id;
      return;
    }
    const values = {
      title, headline, eyebrow: pick(preview.eyebrow), action: pick(preview.action),
      lead: pick(preview.lead), section: pick(preview.section),
    };
    for (const element of stage.querySelectorAll('[data-preview]')) {
      element.textContent = values[element.dataset.preview];
    }
    if (stage.dataset.project !== project.id) {
      for (const image of stage.querySelectorAll('.jb-screen-photo img')) {
        image.srcset = photoSources(project);
        image.src = project.storeImage;
      }
      stage.dataset.project = project.id;
    }
  }

  function warmAdjacent(list, index) {
    if (active.id === 'cafe-almendro') {
      const alternate = active.screenCaptures[locale === 'en' ? 'es' : 'en'];
      for (const source of Object.values(alternate)) {
        if (warmedImages.has(source)) continue;
        const image = new Image();
        image.decoding = 'async';
        image.fetchPriority = 'low';
        image.src = source;
        warmedImages.set(source, image);
      }
    }
    const positions = new Set([(index - 1 + list.length) % list.length, (index + 1) % list.length]);
    positions.delete(index);
    for (const position of positions) {
      const project = list[position];
      if (project.screenCaptures || warmedImages.has(project.id)) continue;
      const image = new Image();
      image.loading = 'eager';
      image.decoding = 'async';
      image.fetchPriority = 'low';
      image.srcset = photoSources(project);
      image.src = project.storeImage;
      warmedImages.set(project.id, image);
    }
  }

  function setDemoLink(link, project) {
    const language = project.demoUrl.en === project.demoUrl.es ? 'es' : locale;
    link.href = project.demoUrl[locale];
    link.hreflang = language;
    link.textContent = pick(copy.demo);
    const hint = locale !== language ? ' (Spanish)' : '';
    link.setAttribute('aria-label', `${pick(copy.demo)} · ${pick(project.title)}${hint}`);
  }

  function languageUrl(pathname) {
    const url = new URL(location.href);
    url.pathname = pathname;
    url.searchParams.delete('preview-lang');
    url.searchParams.set('project', active.id);
    if (filter === 'all') url.searchParams.delete('filter');
    else url.searchParams.set('filter', filter);
    return url.pathname + url.search + url.hash;
  }

  function init(onQuote) {
    const viewer = document.getElementById('proyectos');
    const filtersEl = document.getElementById('sp-filters');
    const dotsEl = document.getElementById('sp-dots');
    const previous = document.getElementById('sp-prev');
    const next = document.getElementById('sp-next');
    const counter = document.getElementById('sp-counter');
    const dialog = document.getElementById('sp-case');
    const stage = createStage();
    const caseStage = createStage(true);
    const article = create('article', 'jb-project-card');
    const meta = create('div', 'jb-project-meta');
    const details = create('div', 'jb-project-details');
    const heading = create('div', 'jb-project-heading');
    const title = create('h2', 'jb-project-title');
    const category = create('p', 'jb-project-category');
    const description = create('p', 'jb-project-description');
    const actions = create('div', 'jb-project-actions');
    const demo = create('a', 'jb-btn-demo');
    const panel = create('a', 'jb-btn-panel');
    const caseLink = create('a', 'jb-btn-case project-case-button');
    const previewLanguages = create('div', 'jb-preview-languages');
    previewLanguages.setAttribute('role', 'group');
    for (const language of ['es', 'en']) {
      const button = create('button', '', language.toUpperCase());
      button.type = 'button';
      button.dataset.previewLang = language;
      button.addEventListener('click', () => {
        const url = new URL(location.href);
        url.searchParams.set('project', active.id);
        url.searchParams.set('preview-lang', language);
        history.replaceState(history.state, '', url);
        setLanguage(language);
      });
      previewLanguages.append(button);
    }
    let previousHash = '';
    let renderedFilter;

    caseLink.setAttribute('aria-haspopup', 'dialog');
    for (const link of [demo, panel]) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    panel.innerHTML = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
      <rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>
    </svg>`;
    const panelText = create('span');
    panel.append(panelText);

    heading.append(title, category);
    details.append(heading, description);
    actions.append(demo, caseLink, previewLanguages);
    meta.append(details, actions);
    article.append(stage, meta);
    document.getElementById('sp-cards').append(article);
    document.getElementById('sp-case-views').append(caseStage);

    if (!getProjects().includes(active)) {
      if (projectsByCase.has(location.hash)) filter = 'all';
      else active = getProjects()[0];
    }

    for (const [key, label] of filters) {
      const button = create('button', '', pick(label));
      button.type = 'button';
      button.setAttribute('aria-controls', 'sp-cards');
      button.dataset.filter = key;
      button.addEventListener('click', () => {
        if (filter === key) return;
        filter = key;
        active = getProjects()[0];
        render();
      });
      filtersEl.append(button);
    }

    function render() {
      if (active.id === 'cafe-almendro' && locale !== pageLanguage()) {
        locale = pageLanguage();
        renderedFilter = undefined;
        for (const button of filtersEl.children) button.textContent = pick(filters.get(button.dataset.filter));
      }
      const list = getProjects();
      const index = list.indexOf(active);
      const ordinal = filter === 'all' ? active.index : String(index + 1).padStart(2, '0');
      counter.textContent = `${ordinal} / ${String(list.length).padStart(2, '0')}`;
      previous.disabled = next.disabled = list.length === 1;

      article.lang = locale;
      filtersEl.lang = locale;
      dotsEl.lang = locale;
      caseLink.textContent = pick(copy.case);
      previewLanguages.hidden = !active.screenCaptures || active.id === 'cafe-almendro';
      previewLanguages.setAttribute('aria-label', t('Idioma de la vista previa', 'Preview language'));
      for (const button of previewLanguages.children) {
        button.setAttribute('aria-pressed', String(button.dataset.previewLang === locale));
      }
      title.textContent = pick(active.title);
      category.textContent = pick(active.category);
      description.textContent = pick(active.description);
      setDemoLink(demo, active);
      const panelUrl = (locale === 'en' && active.panelUrlEn) || active.panelUrl;
      if (panelUrl) {
        if (!panel.isConnected) caseLink.before(panel);
        panel.href = panelUrl;
        panel.hreflang = active.panelLabel || (locale === 'en' && active.panelUrlEn) ? locale : 'es';
        panelText.textContent = pick(active.panelLabel || copy.panel);
        panel.setAttribute('aria-label', `${panelText.textContent} · ${pick(active.title)}`);
      } else {
        panel.remove();
      }
      caseLink.href = active.caseStudyUrl;
      updateStage(stage, active);

      if (renderedFilter !== filter) {
        for (const button of filtersEl.children) {
          button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
        }
        dotsEl.replaceChildren();
        if (list.length > 1) {
          for (const project of list) {
            const dot = create('button', 'project-dot');
            dot.type = 'button';
            dot.dataset.project = project.id;
            dot.setAttribute('aria-label', t(`Ir a ${pick(project.title)}`, `Go to ${pick(project.title)}`));
            dot.addEventListener('click', () => {
              active = project;
              render();
            });
            dotsEl.append(dot);
          }
        }
        renderedFilter = filter;
      }

      for (const dot of dotsEl.children) {
        dot.setAttribute('aria-current', String(dot.dataset.project === active.id));
      }
      warmAdjacent(list, index);
    }

    function move(delta) {
      const list = getProjects();
      active = list[(list.indexOf(active) + delta + list.length) % list.length];
      render();
    }

    function openCase(project) {
      dialog.lang = locale;
      document.getElementById('sp-close').setAttribute('aria-label', t('Cerrar caso', 'Close case study'));
      document.getElementById('sp-case-quote').textContent = t('Configurar un proyecto similar →', 'Get an estimate for a similar project →');
      document.getElementById('sp-case-category').textContent = pick(project.category);
      document.getElementById('sp-case-title').textContent = pick(project.title);
      document.getElementById('sp-case-description').textContent = pick(project.description);
      document.getElementById('sp-case-highlights').replaceChildren(...project.highlights.map((item) =>
        create('span', 'px-3 py-1 rounded-lg bg-cream border border-line text-xs font-medium text-ink', pick(item))
      ));
      updateStage(caseStage, project);
      setDemoLink(document.getElementById('sp-case-demo'), project);
      if (!dialog.open) dialog.showModal();
    }

    function syncCase() {
      const project = projectsByCase.get(location.hash);
      if (project) openCase(project);
      else if (dialog.open) dialog.close();
    }

    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    viewer.addEventListener('keydown', (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || previous.disabled) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        move(event.key === 'ArrowLeft' ? -1 : 1);
        if (event.target.closest('.project-dot')) dotsEl.querySelector('[aria-current="true"]').focus();
      }
    });
    caseLink.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      previousHash = location.hash;
      history.pushState(null, '', active.caseStudyUrl);
      openCase(active);
    });
    document.getElementById('sp-close').addEventListener('click', () => dialog.close());
    document.getElementById('sp-case-demo').addEventListener('click', () => dialog.close());
    document.getElementById('sp-case-quote').addEventListener('click', () => {
      dialog.close();
      onQuote();
    });
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (projectsByCase.has(location.hash)) {
        history.replaceState(null, '', location.pathname + location.search + previousHash);
      }
      previousHash = '';
    });
    window.addEventListener('hashchange', syncCase);

    refreshLanguage = () => {
      for (const button of filtersEl.children) button.textContent = pick(filters.get(button.dataset.filter));
      renderedFilter = undefined;
      render();
      syncCase();
    };
    setLanguage(locale);
    render();
    syncCase();
  }

  function setLanguage(language, persist = true) {
    if (!validLanguage(language)) return;
    if (persist) {
      try { localStorage.setItem(languageKey, language); }
      catch { /* The selected preview still updates. */ }
    }
    if (locale === language) return;
    locale = language;
    refreshLanguage?.();
  }
  window.addEventListener('storage', (event) => {
    if (event.key === languageKey) setLanguage(event.newValue, false);
  });
  document.addEventListener('jb:language', ({ detail }) => setLanguage(detail, false));

  return { init, languageUrl, setLanguage };
})();
