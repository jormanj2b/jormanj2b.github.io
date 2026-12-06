import { businesses, catalogueProjects, compatible, features, needs, plans, projectDemoUrl, projectShot, recommendation, services, site } from './catalog.mjs';

const lang = document.documentElement.lang === 'en' ? 'en' : 'es';
const en = lang === 'en';
const l = en ? 1 : 0;
const choose = (es, english) => en ? english : es;
const text = item => item[l];
const optionLabel = item => item[l+1];
const button = (label, attrs = '', kind = 'outline') => `<button type="button" class="button ${kind}" ${attrs}>${label}</button>`;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const arrows = '[data-project-prev], [data-project-next]';

const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#site-menu');
menuToggle.disabled = false;
function setMenu(open) {
  menuToggle.setAttribute('aria-expanded',String(open));
  nav.toggleAttribute('data-open',open);
}
menuToggle.addEventListener('click',()=>setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click',event=>{
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown',event=>{
  if (event.key === 'Escape' && nav.hasAttribute('data-open')) {
    setMenu(false);
    menuToggle.focus();
  }
});

const heroCatalogue = document.querySelector('[data-hero-catalogue]');
const liveCatalogue = document.querySelector('[data-live-catalogue]');

if (heroCatalogue && liveCatalogue) {
  const heroPreview = heroCatalogue.querySelector('[data-hero-preview]');
  const heroImage = heroCatalogue.querySelector('[data-hero-image]');
  const loader = heroPreview.querySelector('[data-hero-loading]');
  const unavailable = heroPreview.querySelector('[data-hero-unavailable]');
  const pagination = heroCatalogue.querySelector('[data-hero-pagination]');
  const status = heroCatalogue.querySelector('[data-hero-status] strong');
  const count = heroCatalogue.querySelector('[data-hero-count]');
  const triggers = [...heroCatalogue.querySelectorAll('[data-open-catalogue]')];
  const heading = liveCatalogue.querySelector('h2');
  const picks = [...liveCatalogue.querySelectorAll('[data-catalogue-pick]')];
  const frameSlot = liveCatalogue.querySelector('[data-demo-frame-slot]');
  const demoWindow = liveCatalogue.querySelector('[data-demo-window]');
  const detailLoader = liveCatalogue.querySelector('[data-catalogue-loading]');
  const name = liveCatalogue.querySelector('[data-catalogue-name]');
  const description = liveCatalogue.querySelector('[data-catalogue-description]');
  const demo = liveCatalogue.querySelector('[data-catalogue-demo]');
  let active = 0;
  let previewRequest = 0;
  let opener;

  async function loadPreview(src) {
    const request = ++previewRequest;
    if (heroImage.getAttribute('src') !== src) heroImage.src = src;
    loader.hidden = heroImage.complete && heroImage.naturalWidth > 0;
    unavailable.hidden = true;
    try {
      await heroImage.decode();
    } catch {
      if (request === previewRequest) unavailable.hidden = false;
    } finally {
      if (request === previewRequest) loader.hidden = true;
    }
  }

  function showDemo() {
    const project = catalogueProjects[active];
    const url = new URL(projectDemoUrl(project,l),site.origin);
    name.textContent = project.name;
    description.textContent = text(project.description);
    demo.href = url.href;
    for (const [index,pick] of picks.entries()) pick.setAttribute('aria-pressed',String(index===active));

    const frame = document.createElement('iframe');
    frame.title = choose('Demo en vivo de ','Live demo of ')+project.name;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    if (url.origin !== location.origin) frame.sandbox = 'allow-scripts allow-same-origin allow-forms';
    frame.addEventListener('load',()=>{
      if (frame.parentNode === frameSlot) detailLoader.hidden = true;
    },{once:true});
    frame.src = url.href;
    detailLoader.hidden = false;
    frameSlot.replaceChildren(frame);
  }

  function select(index) {
    const next = (index + catalogueProjects.length) % catalogueProjects.length;
    if (active === next) return;
    active = next;
    const project = catalogueProjects[active];
    heroPreview.href = projectDemoUrl(project,l);
    heroPreview.setAttribute('aria-label',choose('Probar aquí · ','Try it here · ')+project.name);
    status.textContent = project.name;
    count.textContent = String(active+1).padStart(2,'0')+' / '+String(catalogueProjects.length).padStart(2,'0');
    void loadPreview(projectShot(project,l,'plane'));
    if (!liveCatalogue.hidden) showDemo();
  }

  function setExpanded(open) {
    liveCatalogue.hidden = !open;
    for (const trigger of triggers) trigger.setAttribute('aria-expanded',String(open));
  }

  function closeCatalogue() {
    setExpanded(false);
    frameSlot.replaceChildren();
    opener?.focus();
  }

  for (const link of triggers) {
    link.setAttribute('aria-controls',liveCatalogue.id);
    link.setAttribute('aria-expanded','false');
    link.addEventListener('click',event=>{
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      if (link.hasAttribute('data-hero-pick')) select(Number(link.dataset.heroPick));
      if (liveCatalogue.hidden) {
        setExpanded(true);
        showDemo();
      }
      heading.focus({preventScroll:true});
      liveCatalogue.scrollIntoView();
    });
  }

  liveCatalogue.addEventListener('click',event=>{
    const pick = event.target.closest('[data-catalogue-pick]');
    if (pick) select(Number(pick.dataset.cataloguePick));
    if (event.target.closest('[data-catalogue-close]')) closeCatalogue();
    if (event.target.closest('[data-demo-reload]')) showDemo();
    const viewport = event.target.closest('[data-demo-viewport]');
    if (viewport) {
      demoWindow.dataset.viewport = viewport.dataset.demoViewport;
      for (const btn of viewport.parentElement.querySelectorAll('button')) {
        btn.setAttribute('aria-pressed',String(btn === viewport));
      }
    }
    if (event.target.closest('[data-catalogue-demo]') && demo.hostname !== location.hostname) {
      window.JBTrack?.('click_demo',false,demo.pathname);
    }
  });
  liveCatalogue.addEventListener('keydown',event=>{
    if (event.key === 'Escape') closeCatalogue();
  });
  pagination.addEventListener('click',event=>{
    const arrow = event.target.closest('button');
    if (arrow) select(active+(arrow.hasAttribute('data-hero-next')?1:-1));
  });
  pagination.hidden = false;
  count.hidden = false;
  void loadPreview(heroImage.getAttribute('src'));
}

for (const orbit of document.querySelectorAll('[data-agency-orbit]')) {
  const drawing = orbit.querySelector('svg.wire-art');
  const toggle = orbit.querySelector('[data-orbit-toggle]');
  const particles = [...drawing.querySelectorAll('[data-orbit-motion]')];
  if (typeof drawing.pauseAnimations !== 'function' || typeof particles[0]?.beginElement !== 'function') continue;
  let started = false;
  let visible = !('IntersectionObserver' in window);
  let paused = false;

  function syncOrbit() {
    const reduced = motion.matches;
    toggle.hidden = reduced;
    if (!visible || paused || reduced) {
      drawing.pauseAnimations();
      return;
    }
    drawing.unpauseAnimations();
    if (started) return;
    for (const particle of particles) particle.beginElement();
    orbit.dataset.orbitStarted = '';
    started = true;
  }
  toggle.addEventListener('click',()=>{
    paused = !paused;
    toggle.setAttribute('aria-pressed',String(paused));
    syncOrbit();
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry])=>{
      visible = entry.isIntersecting;
      syncOrbit();
    });
    observer.observe(orbit);
  }
  motion.addEventListener('change',syncOrbit);
  syncOrbit();
}

const portfolio = document.querySelector('[data-portfolio]');
if (portfolio) {
  const cards = [...portfolio.querySelectorAll('[data-project-card]')];
  const controls = portfolio.querySelector('[data-portfolio-controls]');
  const status = controls.querySelector('[data-portfolio-status]');
  const viewButtons = portfolio.querySelector('[data-view-switch]');
  let active = Math.max(0,cards.findIndex(card=>('#'+card.id) === location.hash));
  let mode = 'index';
  function selectProject(index) {
    active = (index + cards.length) % cards.length;
    const positions = ['current','next','after'];
    cards.forEach((card,j)=>{
      const distance = (j-active+cards.length)%cards.length;
      if (mode === 'spatial' && distance < positions.length) card.dataset.position = positions[distance];
      else delete card.dataset.position;
      card.inert = mode === 'spatial' && distance !== 0;
    });
    status.textContent = `${String(active+1).padStart(2,'0')} / ${String(cards.length).padStart(2,'0')} · ${cards[active].querySelector('h3').textContent}`;
  }
  function setView(view) {
    mode = view;
    portfolio.dataset.mode = mode;
    controls.hidden = mode !== 'spatial';
    for (const btn of viewButtons.querySelectorAll('button')) btn.setAttribute('aria-pressed',String(btn.dataset.view === mode));
    selectProject(active);
  }
  viewButtons.hidden = false;
  viewButtons.addEventListener('click',event=>{
    const view = event.target.closest('[data-view]')?.dataset.view;
    if (view) setView(view);
  });
  controls.addEventListener('click',event=>{
    const arrow = event.target.closest(arrows);
    if (arrow) selectProject(active+(arrow.hasAttribute('data-project-next')?1:-1));
  });
  portfolio.addEventListener('keydown',event=>{
    if (mode !== 'spatial' || !event.target.closest(arrows) || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    selectProject(active+(event.key === 'ArrowRight'?1:-1));
  });
  for (const link of portfolio.querySelectorAll('[data-demo-link]')) {
    if (link.hostname === location.hostname && link.origin === location.origin && !link.pathname.startsWith('/demo-')) continue;
    link.addEventListener('click',()=>{
      if (location.hostname === new URL(site.origin).hostname && link.hostname === location.hostname) return;
      window.JBTrack?.('click_demo',false,link.pathname);
    });
  }
  // A hash always opens the archive view so the target remains available.
  setView(portfolio.classList.contains('portfolio-page') || location.hash.startsWith('#project-') || motion.matches ? 'index' : 'spatial');
  motion.addEventListener('change',event=>{ if (event.matches) setView('index'); });
}

const contact = document.querySelector('[data-contact-form]');
let briefing = '';
function sendToContact(service, summary) {
  if (!contact) return;
  briefing = summary;
  contact.elements.service.value = service;
  const existing = contact.querySelector('[data-included-summary]');
  existing?.remove();
  const feedback = document.createElement('details');
  feedback.dataset.includedSummary = '';
  const title = document.createElement('summary');
  title.textContent = choose('Configuración adjunta','Project configuration attached');
  const body = document.createElement('p');
  body.textContent = briefing;
  body.style.whiteSpace = 'pre-line';
  const remove = document.createElement('button');
  remove.className = 'quiet';
  remove.type = 'button';
  remove.textContent = choose('Quitar configuración','Remove configuration');
  remove.addEventListener('click',()=>{
    briefing = '';
    feedback.remove();
    contact.elements.message.focus();
  });
  feedback.append(title,body,remove);
  contact.prepend(feedback);
  window.JBTrack?.('request_quote',false,service);
  if (location.hash !== '#contacto') location.hash = 'contacto';
  contact.elements.message.scrollIntoView({block:'center'});
  contact.elements.message.focus({preventScroll:true});
}

const builder = document.querySelector('#projectBuilder');
if (builder) {
  const modeBar = builder.querySelector('[data-builder-modes]');
  const planPanel = builder.querySelector('[data-plans]');
  const panel = builder.querySelector('[data-custom]');
  const storageKey = 'jb-editorial-brief-v1';
  const defaultState = {mode:'plans',step:1,need:'',business:'',selected:[]};
  let state = defaultState;
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey));
    if (saved && typeof saved === 'object') {
      const need = needs.some(item=>item[0] === saved.need) ? saved.need : '';
      const business = businesses.some(item=>item[0] === saved.business) ? saved.business : '';
      const allowedStep = need && business ? 5 : need ? 2 : 1;
      const ids = Array.isArray(saved.selected) ? saved.selected : [];
      state = {
        mode:saved.mode === 'custom' ? 'custom' : 'plans',
        step:Number.isInteger(saved.step) ? Math.max(1,Math.min(allowedStep,saved.step)) : 1,
        need,business,
        selected:features.filter(feature=>feature.for.includes(need) && ids.includes(feature.id) && compatible(ids,feature.id)).map(feature=>feature.id),
      };
    }
  } catch {}
  function save() {
    try { sessionStorage.setItem(storageKey,JSON.stringify(state)); } catch {}
  }
  const needLabel = ()=>optionLabel(needs.find(item=>item[0] === state.need));
  const businessLabel = ()=>optionLabel(businesses.find(item=>item[0] === state.business));
  const activePlan = ()=>plans.find(item=>item.id === recommendation(state.need,state.business,state.selected));
  function summaryRows() {
    const selected = features.filter(feature=>state.selected.includes(feature.id));
    const external = [...new Set(selected.flatMap(item=>item.external ? [text(item.external)] : []))];
    const plan = activePlan();
    const reason = plan?.id === 'advanced' ? selected.filter(item=>['store','spatial'].includes(item.id)).map(item=>text(item.text)).join(', ') :
      plan?.id === 'professional' ? choose('Sitio con contenido estructurado o integraciones','Website with structured content or integrations') :
      choose('Web informativa de alcance inicial','Entry-level informational site');
    const recurring = state.need === 'maintenance' || state.selected.includes('care');
    return [
      [choose('Servicio','Service'),needLabel()],
      [choose('Tipo de negocio','Business type'),businessLabel()],
      [choose('Funcionalidades','Features'),selected.map(item=>text(item.text)).join(', ') || choose('Por definir','To be defined')],
      ...(plan ? [[choose('Plan sugerido','Suggested plan'),text(plan.name)+' · '+reason]] : []),
      [choose('Pago único','One-time fee'),state.need === 'maintenance' ? choose('Puesta a punto inicial, si se necesita','Initial setup if needed') : choose('Por cotizar según alcance','Quoted after scoping')],
      [choose('Costes recurrentes','Recurring costs'),recurring ? choose('Mantenimiento mensual por cotizar','Monthly maintenance to be quoted') : choose('Alojamiento y dominio si aplican','Hosting and domain if applicable')],
      [choose('Servicios externos','External services'),external.join(' · ') || choose('Por confirmar según el proyecto','To be confirmed for the project')],
    ];
  }
  function controls(next) {
    return `<div class="actions">${state.step>1 ? button(choose('Volver','Back'),'data-step-back') : ''}${next}</div><p class="builder-status" role="status"></p>`;
  }
  function option(id,name,value,label,type,checked,disabled=false) {
    return `<label class="option"><input id="${id}" type="${type}" name="${name}" value="${value}" ${checked?'checked':''} ${disabled?'disabled':''}> ${label}</label>`;
  }
  function fields(legend, choices) {
    return `<fieldset class="builder-fields"><legend tabindex="-1">${legend}</legend><div class="option-grid">${choices}</div></fieldset>`;
  }
  const nextButton = label=>button(label,'data-step-next','primary');
  function drawStep(focus = false) {
    const progressLabel = choose('Paso '+state.step+' de 5','Step '+state.step+' of 5');
    const top = `<div class="builder-top"><span>${progressLabel}</span><progress value="${state.step}" max="5" aria-label="${progressLabel}"></progress></div>`;
    let content;
    if (state.step <= 2) {
      const need = state.step === 1;
      const group = need ? 'need' : 'business';
      const label = need ? choose('¿Qué necesitas?','What do you need?') : choose('¿Para quién es el proyecto?','Who is the project for?');
      const choices = (need ? needs : businesses).map(item=>option('pick-'+item[0],group,item[0],optionLabel(item),'radio',state[group] === item[0])).join('');
      content = fields(label,choices)+controls(nextButton(choose('Continuar','Continue')));
    } else if (state.step === 3) {
      const choices = features.filter(item=>item.for.includes(state.need))
        .map(item=>option('pick-'+item.id,'feature',item.id,text(item.text),'checkbox',state.selected.includes(item.id),!compatible(state.selected,item.id))).join('');
      content = fields(choose('¿Qué funcionalidades necesitas?','What features do you need?'),choices)
        +controls(nextButton(choose('Ver resumen','View summary')));
    } else if (state.step === 4) {
      const rows = summaryRows().map(([label,value])=>`<dt>${label}</dt><dd>${value}</dd>`).join('');
      content = `<div class="builder-summary"><h3 tabindex="-1">${choose('Resumen del proyecto','Project summary')}</h3><dl>${rows}</dl><p>${choose('El presupuesto definitivo, la garantía por defectos y el alcance del soporte se acuerdan por escrito.','The final quote, defect warranty and support scope are agreed in writing.')}</p></div>`+controls(nextButton(choose('Preparar solicitud','Prepare enquiry')));
    } else {
      const service = ['new','redesign'].includes(state.need) ? 'web' : state.need;
      const whatsappText = summaryRows().map(([label,value])=>label+': '+value).join('\n');
      const whatsapp = site.whatsapp ? `<a class="button outline" href="https://wa.me/${site.whatsapp}?text=${encodeURIComponent(whatsappText)}">${choose('Enviar por WhatsApp','Send via WhatsApp')}</a>` : '';
      content = `<div class="builder-summary"><h3 tabindex="-1">${choose('Envía tu configuración','Send your configuration')}</h3><p>${choose('Adjunta el resumen al formulario y añade los detalles de tu consulta.','Attach the summary to the contact form and add your enquiry details.')}</p></div>`+
        controls(button(choose('Adjuntar al formulario','Attach to contact form'),`data-attach="${service}"`,'primary')+whatsapp);
    }
    panel.innerHTML = top+content;
    if (focus) panel.querySelector('[tabindex="-1"]')?.focus();
  }
  function setMode(mode) {
    state.mode = mode;
    const custom = mode === 'custom';
    panel.hidden = !custom;
    planPanel.hidden = custom;
    for (const btn of modeBar.querySelectorAll('button')) btn.setAttribute('aria-pressed',String(btn.dataset.mode === mode));
    if (custom) drawStep();
    save();
  }
  const requested = new URLSearchParams(location.search).get('servicio');
  if (['automation','audit','maintenance'].includes(requested)) {
    if (state.need !== requested) state = {...defaultState,need:requested,mode:'custom',step:2};
    else state = {...state,mode:'custom',step:Math.max(2,state.step)};
  }
  modeBar.hidden = false;
  setMode(state.mode);
  modeBar.addEventListener('click',event=>{
    const btn = event.target.closest('[data-mode]');
    if (btn) setMode(btn.dataset.mode);
  });
  panel.addEventListener('change',event=>{
    const {name,value,checked} = event.target;
    if (name === 'need' && value !== state.need) {
      const old = state.selected;
      state.need = value;
      state.selected = features.filter(item=>old.includes(item.id) && item.for.includes(value)).map(item=>item.id);
    }
    if (name === 'business') state.business = value;
    if (name === 'feature') {
      if (checked) {
        const exclusions = features.find(item=>item.id === value).replaces || [];
        state.selected = [...new Set([...state.selected.filter(id=>!exclusions.includes(id)),value])];
        if (exclusions.length) panel.querySelector('.builder-status').textContent = choose('La tienda ya incluye el catálogo de productos.','The store already includes the product catalogue.');
      } else state.selected = state.selected.filter(id=>id !== value);
      for (const input of panel.querySelectorAll('[name=feature]')) {
        input.checked = state.selected.includes(input.value);
        input.disabled = !compatible(state.selected,input.value);
      }
    }
    save();
  });
  panel.addEventListener('click',event=>{
    const btn = event.target.closest('button');
    if (!btn) return;
    if (btn.hasAttribute('data-step-next')) {
      if ((state.step === 1 && !state.need) || (state.step === 2 && !state.business)) {
        panel.querySelector('.builder-status').textContent = choose('Selecciona una opción para continuar.','Select an option to continue.');
        panel.querySelector('input')?.focus();
        return;
      }
      state.step += 1;
    } else if (btn.hasAttribute('data-step-back')) state.step -= 1;
    else if (btn.dataset.attach) {
      sendToContact(btn.dataset.attach,summaryRows().map(([label,value])=>label+': '+value).join('\n'));
      return;
    } else return;
    save();
    drawStep(true);
  });
  planPanel.addEventListener('click',event=>{
    const link = event.target.closest('[data-plan-order]');
    if (!link || !contact) return;
    const plan = plans.find(item=>item.id===link.dataset.planOrder);
    event.preventDefault();
    sendToContact('web',choose('Plan web solicitado','Requested web plan')+': '+text(plan.name)+'\n'+text(plan.intro)+'\n'+text(plan.features).join(' · '));
  });
}

if (contact) {
  const verification = contact.querySelector('#contact-verification');
  const captchaButton = contact.querySelector('[data-captcha-load]');
  const widget = contact.querySelector('[data-captcha-widget]');
  const submitButton = contact.querySelector('[type=submit]');
  const status = contact.querySelector('[data-contact-status]');
  const privacy = contact.elements.privacy;
  const canSend = location.hostname === new URL(site.origin).hostname || location.hostname === 'www.jormanbravo.com';
  let captchaScript;
  let captchaId = null;
  let sending = false;
  const view = message=>{status.textContent = message;};
  const reset = ()=>{
    if (captchaId !== null) window.grecaptcha?.reset(captchaId);
  };
  submitButton.disabled = false;
  privacy.addEventListener('change',()=>{
    verification.hidden = !privacy.checked || !canSend;
    if (!privacy.checked) reset();
  });
  captchaButton.addEventListener('click',()=>{
    if (captchaScript || !privacy.checked || !canSend) return;
    captchaButton.disabled = true;
    view(choose('Cargando verificación…','Loading security check…'));
    const failure = ()=>{
      captchaScript?.remove();
      captchaScript = undefined;
      captchaButton.disabled = false;
      view(choose('No se pudo cargar la verificación. Inténtalo de nuevo.','The security check could not load. Try again.'));
    };
    window.jbEditorialCaptchaReady = ()=>{
      try {
        const size = widget.clientWidth < 310 ? 'compact' : 'normal';
        captchaId = window.grecaptcha.render(widget,{
          sitekey:site.captchaKey,size,
          callback:()=>view(''),
          'expired-callback':()=>view(choose('La verificación caducó. Complétala de nuevo.','The security check expired. Complete it again.')),
          'error-callback':()=>view(choose('Comprueba tu conexión y vuelve a intentarlo.','Check your connection and try again.')),
        });
        captchaButton.hidden = true;
        view('');
      } catch { failure(); }
    };
    captchaScript = document.createElement('script');
    captchaScript.src = 'https://www.google.com/recaptcha/api.js?onload=jbEditorialCaptchaReady&render=explicit&hl='+lang;
    captchaScript.async = true;
    captchaScript.onerror = failure;
    document.head.append(captchaScript);
  });
  contact.addEventListener('submit',async event=>{
    event.preventDefault();
    if (sending || !contact.reportValidity()) return;
    if (!canSend) {
      view(choose('Vista previa. Tu consulta todavía no se ha enviado.','Preview. Your enquiry has not been sent.'));
      return;
    }
    if (contact.elements._gotcha.value) {
      view(choose('Revisa los datos de la consulta e inténtalo de nuevo.','Check your enquiry details and try again.'));
      return;
    }
    const token = captchaId === null ? '' : window.grecaptcha.getResponse(captchaId);
    if (!token) {
      view(choose('Carga y completa la verificación antes de enviar.','Load and complete the security check before sending.'));
      (captchaId === null ? captchaButton : widget.querySelector('iframe'))?.focus();
      return;
    }
    const fields = new FormData(contact);
    const enteredName = String(fields.get('name')).trim().normalize('NFC');
    const message = String(fields.get('message')).trim();
    if (enteredName.length < 2 || message.length < 10) {
      view(choose('Revisa tu nombre y escribe un mensaje de al menos 10 caracteres.','Check your name and write a message of at least 10 characters.'));
      return;
    }
    const payload = {
      name:enteredName,email:String(fields.get('email')).trim(),message,
      service:services.find(item=>item.id === fields.get('service'))?.name[l] || '',
      projectEstimate:briefing,privacyAcknowledged:'yes',privacyNoticeVersion:'2026-12-06',
      language:lang,_subject:choose('JB Studio — Nueva consulta','JB Studio — New enquiry'),
      _gotcha:'','g-recaptcha-response':token,
    };
    sending = true;
    submitButton.disabled = true;
    view(choose('Enviando consulta…','Sending enquiry…'));
    try {
      const response = await fetch(site.form,{
        method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(payload),
        signal:AbortSignal.timeout(16000),
      });
      if (!response.ok || (await response.json()).ok !== true) throw new Error('Delivery unavailable');
      contact.reset();
      contact.querySelector('[data-included-summary]')?.remove();
      briefing = '';
      verification.hidden = true;
      window.JBTrack?.('generate_lead');
      view(choose('Consulta enviada. Te responderé por correo.','Enquiry sent. I’ll reply by email.'));
    } catch {
      view(choose('No pude confirmar el envío. Tu texto sigue aquí. Verifica de nuevo o usa otro canal de contacto.','Delivery could not be confirmed. Your text is still here. Verify again or use another contact channel.'));
    } finally {
      sending = false;
      submitButton.disabled = false;
      reset();
    }
  });
}
