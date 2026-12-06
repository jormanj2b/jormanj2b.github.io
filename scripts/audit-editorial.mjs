import assert from 'node:assert/strict';
import {mkdir, writeFile, readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {chromium} from 'playwright';
import axe from 'axe-core';
import {projects, services, site} from '../editorial/catalog.mjs';

const origin = process.env.JB_TEST_URL || 'http://127.0.0.1:3000';
const output = resolve(process.env.JB_TEST_OUTPUT || 'audit-output');
await mkdir(output,{recursive:true});
const browser = await chromium.launch(process.env.JB_TEST_CHROMIUM ? {executablePath:process.env.JB_TEST_CHROMIUM} : {});
const errors = [];
const viewports = [];
const assets = [];
const a11y = [];
const flow = [];
const performance = [];
const blockedAsset = request => !request.startsWith(origin);
const widths = [[320,740],[375,812],[390,844],[430,932],[768,1024],[1024,768],[1440,900],[1920,1080],[844,390]];
const home = ['/','/en/'];
const caps = {es:{reject:'Rechazar todas', accept:'Aceptar todas'},en:{reject:'Reject all',accept:'Accept all'}};

function watch(page,test) {
  page.on('pageerror',error=>errors.push([test,'pageerror',error.message]));
  page.on('console',message=>{
    if (message.type()==='error') errors.push([test,'console',message.text()]);
  });
  page.on('response',response=>{
    if (!response.ok() && response.status()!==304 && response.url().startsWith(origin)) assets.push([test,response.status(),response.url()]);
  });
}
async function fixtureDemos(context) {
  await context.route(site.origin+'/**',route=>route.fulfill({
    contentType:'text/html; charset=utf-8',
    body:`<!doctype html><html lang="es"><title>Demo de prueba</title><h1>Demo de prueba</h1>
      <button type="button" aria-pressed="false" onclick="this.setAttribute('aria-pressed','true')">Probar control del sitio</button>
      <p>${new URL(route.request().url()).pathname}</p></html>`,
  }));
}
async function ready(page, lang) {
  await page.getByRole('button',{name:caps[lang].reject,exact:true}).click();
  await page.evaluate(()=>document.fonts.ready);
}
async function scan(page,test) {
  await page.evaluate(axe.source);
  const {violations,incomplete} = await page.evaluate(()=>window.axe.run({runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}));
  a11y.push({test,violations:violations.map(result=>({
    id:result.id,impact:result.impact,nodes:result.nodes.map(node=>({target:node.target,summary:node.failureSummary}))
  })),manual:incomplete.map(result=>({id:result.id,targets:result.nodes.map(node=>node.target)}))});
}
async function click(page, name) {
  await page.getByRole('button',{name,exact:true}).click();
}
async function screenshots(page,file,fullPage=false) {
  if (fullPage) {
    await page.evaluate(async()=>{
      document.activeElement?.blur();
      for (const image of document.images) {
        if (!image.getClientRects().length) continue;
        image.loading = 'eager';
        await image.decode();
      }
      window.scrollTo({top:0,behavior:'instant'});
    });
  }
  await page.screenshot({path:resolve(output,file+'.png'),fullPage,animations:'disabled'});
}

try {
  for (const [i,lang] of ['es','en'].entries()) {
    for (const [width,height] of widths) {
      const touch = width <= 430 || height === 390;
      const context = await browser.newContext({viewport:{width,height},hasTouch:touch,reducedMotion:'reduce'});
      const page = await context.newPage();
      watch(page,`${lang}-${width}`);
      await page.route('**/*',route=>blockedAsset(route.request().url())?route.abort():route.continue());
      const response = await page.goto(origin+home[i]);
      assert.equal(response.status(),200);
      assert.equal(await page.locator('html').getAttribute('lang'),lang);
      await ready(page,lang);
      const rendered = await page.evaluate(()=>({
        width:document.documentElement.scrollWidth,
        heading:document.querySelector('h1').getBoundingClientRect().width,
        heroImages:[...document.querySelectorAll('.hero-plane img')].filter(image=>image.complete && image.naturalWidth>0).length,
        cards:document.querySelectorAll('[data-project-card]').length,
      }));
      assert.equal(rendered.width,width);
      assert.ok(rendered.heading>0);
      assert.equal(rendered.heroImages,5);
      assert.equal(rendered.cards,projects.length);
      assert.equal(await page.locator('.menu-toggle').isVisible(),width<=900);
      assert.equal(await page.locator('[data-portfolio]').getAttribute('data-mode'),'index');
      viewports.push({lang,width,height,...rendered,actualWidth:rendered.width});
      await context.close();
    }
  }

  for (const [i,lang] of ['es','en'].entries()) {
    const paths = [home[i],i?'/en/projects/':'/proyectos/',i?'/en/agencies/':'/agencias/',i?'/en/services/wordpress/':'/servicios/wordpress/',i?'/en/cookies.html':'/cookies.html',...services.map(service=>service.route[i])];
    for (const path of paths) {
      const response = await fetch(origin+path);
      const body = await response.text();
      assert.equal(response.status,200,path);
      assert.match(body,new RegExp('<html lang="'+lang+'"'));
      assert.ok(body.includes('rel="canonical" href="'+site.origin+path+'"'),path);
    }
  }
  await fetch(origin+'/sitemap.xml').then(response=>response.text()).then(body=>{
    for (const service of services) for (const path of service.route) assert.ok(body.includes(site.origin+path));
    assert.doesNotMatch(body,/prospeccion|lead-research|digital-content/);
  });

  const desktop = await browser.newContext({viewport:{width:1440,height:900}});
  await fixtureDemos(desktop);
  const page = await desktop.newPage();
  watch(page,'desktop');
  await page.goto(origin+'/');
  await ready(page,'es');
  assert.equal(await page.locator('[data-portfolio]').getAttribute('data-mode'),'spatial');
  await screenshots(page,'portada-es-1440',true);
  await scan(page,'home-spatial');
  const hero = page.getByRole('region',{name:'Vistas previas de proyectos'});
  assert.match(await hero.locator('[data-hero-status]').innerText(),/Barro Lento/);
  assert.equal(await hero.locator('[data-hero-image]').evaluate(image=>getComputedStyle(image).filter),'none');
  await hero.getByRole('button',{name:'Vista anterior'}).click();
  assert.match(await hero.locator('[data-hero-count]').innerText(),/09 \/ 09/);
  await hero.getByRole('button',{name:'Vista siguiente'}).click();
  await hero.getByRole('button',{name:'Vista siguiente'}).click();
  const featured = hero.locator('[data-hero-preview]');
  assert.match(await featured.getAttribute('aria-label'),/Probar aquí · Atelier Trazo/);
  assert.equal(await page.locator('[data-demo-frame-slot] iframe').count(),0);
  await featured.focus();
  await page.keyboard.press('Enter');
  const portfolio = page.locator('[data-portfolio]');
  const catalogue = portfolio.locator('[data-live-catalogue]');
  const gallery = portfolio.locator('[data-portfolio-browser]');
  await catalogue.waitFor();
  assert.equal(await page.locator('[data-live-catalogue]').count(),1);
  assert.equal(await gallery.isVisible(),false);
  assert.equal(await catalogue.locator('[data-catalogue-name]').innerText(),'Atelier Trazo');
  const iframe = catalogue.locator('iframe');
  const frame = iframe.contentFrame();
  const control = frame.getByRole('button',{name:'Probar control del sitio'});
  await frame.getByText('/atelier-trazo/',{exact:true}).waitFor();
  await catalogue.getByRole('button',{name:'Demo siguiente'}).click();
  await frame.getByText('/demo-tienda/',{exact:true}).waitFor();
  assert.equal(await catalogue.locator('[data-demo-position]').textContent(),'02 / 09');
  assert.equal(await catalogue.locator('[data-catalogue-demo]').getAttribute('href'),site.origin+'/demo-tienda/');
  await catalogue.locator('[data-catalogue-loading]').waitFor({state:'hidden'});
  await control.click();
  assert.equal(await control.getAttribute('aria-pressed'),'true');
  const widthBefore = (await iframe.boundingBox()).width;
  await catalogue.getByRole('button',{name:'Móvil',exact:true}).click();
  assert.ok(widthBefore > 390);
  assert.equal(await iframe.evaluate(element=>element.clientWidth),390);
  assert.equal(await control.getAttribute('aria-pressed'),'true');
  await catalogue.getByRole('button',{name:'Recargar la demo'}).click();
  await catalogue.locator('[data-catalogue-loading]').waitFor({state:'hidden'});
  assert.equal(await control.getAttribute('aria-pressed'),'false');
  await catalogue.getByRole('button',{name:'Ancho completo'}).click();
  await scan(page,'live-catalogue');
  await page.keyboard.press('Escape');
  await catalogue.waitFor({state:'hidden'});
  assert.equal(await iframe.count(),0);
  assert.equal(await portfolio.locator('#project-tienda [data-open-demo]:focus').count(),1);

  await portfolio.getByRole('button',{name:'Proyecto siguiente'}).click();
  assert.match(await portfolio.locator('[data-portfolio-status]').textContent(),/VOID/);
  await portfolio.getByRole('link',{name:'Probar aquí · VOID / UNIT',exact:true}).click();
  await frame.getByText('/streetwear-drop/',{exact:true}).waitFor();
  await catalogue.getByRole('button',{name:'Volver a los proyectos'}).click();
  assert.equal(await portfolio.getAttribute('data-mode'),'spatial');

  await click(page,'Índice');
  assert.equal(await page.locator('[data-project-card]:visible').count(),9);
  await portfolio.getByRole('link',{name:'Probar aquí · Café Almendro',exact:true}).click();
  await frame.getByText('/demo-cafe/',{exact:true}).waitFor();
  assert.match(await iframe.getAttribute('src'),/mesa=7$/);
  await catalogue.getByRole('button',{name:'Volver a los proyectos'}).click();
  assert.equal(await portfolio.getAttribute('data-mode'),'index');
  const details = page.locator('[data-project-card]').first();
  await details.getByText('Ficha del proyecto').click();
  assert.match(await details.innerText(),/SVG/);
  await scan(page,'home-index');
  for (const link of await portfolio.locator('[data-open-demo]').all()) assert.ok((await link.getAttribute('href')).length>1);

  const orbit = page.locator('[data-agency-orbit]');
  const drawing = orbit.locator('.wire-art');
  await orbit.scrollIntoViewIfNeeded();
  await orbit.locator('.orbit-satellite').first().waitFor();
  const time = await drawing.evaluate(svg=>svg.getCurrentTime());
  await page.waitForFunction(after=>document.querySelector('.wire-art').getCurrentTime()>after+.1,time);
  const pause = orbit.getByRole('button',{name:'Pausar órbita'});
  await pause.click();
  assert.equal(await pause.getAttribute('aria-pressed'),'true');
  assert.equal(await drawing.evaluate(svg=>svg.animationsPaused()),true);
  await pause.click();
  assert.equal(await drawing.evaluate(svg=>svg.animationsPaused()),false);
  await page.emulateMedia({reducedMotion:'reduce'});
  await pause.waitFor({state:'hidden'});
  assert.equal(await drawing.evaluate(svg=>svg.animationsPaused()),true);
  await page.emulateMedia({reducedMotion:'no-preference'});
  flow.push('One live viewer inside the projects section, accessible from the hero, spatial gallery and index, with sequential demos, viewport sizing, reload and focus return.');
  await click(page,'Proyecto a medida');
  await click(page,'Continuar');
  assert.match(await page.locator('.builder-status').innerText(),/Selecciona/);
  assert.equal(await page.locator('input[name=need]:focus').count(),1);
  await page.getByLabel('Crear una web').check();
  await click(page,'Continuar');
  await page.getByLabel('Comercio electrónico').check();
  await click(page,'Continuar');
  await page.getByLabel('Catálogo de productos').check();
  await page.getByLabel('Tienda y pagos en línea').check();
  assert.equal(await page.getByLabel('Catálogo de productos').isDisabled(),true);
  assert.equal(await page.getByLabel('Catálogo de productos').isChecked(),false);
  await page.getByLabel('Mantenimiento mensual').check();
  await page.locator('#configurar').scrollIntoViewIfNeeded();
  await screenshots(page,'configurador-funcionalidades-1440');
  await click(page,'Ver resumen');
  assert.match(await page.locator('.builder-summary').innerText(),/Avanzado/);
  assert.match(await page.locator('.builder-summary').innerText(),/comisiones/);
  assert.match(await page.locator('.builder-summary').innerText(),/Mantenimiento mensual por cotizar/);
  await scan(page,'builder-summary');
  await page.reload();
  assert.match(await page.locator('.builder-summary').innerText(),/Avanzado/);
  await click(page,'Volver');
  await page.getByLabel('Tienda y pagos en línea').uncheck();
  assert.equal(await page.getByLabel('Catálogo de productos').isEnabled(),true);
  await page.getByLabel('Catálogo de productos').check();
  await click(page,'Ver resumen');
  assert.match(await page.locator('.builder-summary').innerText(),/Profesional/);
  assert.doesNotMatch(await page.locator('.builder-summary').innerText(),/Avanzado/);
  await click(page,'Preparar solicitud');
  await click(page,'Adjuntar al formulario');
  assert.equal(await page.locator('[name=service]').inputValue(),'web');
  assert.equal(await page.locator('[name=message]:focus').count(),1);
  await page.locator('[data-included-summary] summary').click();
  assert.match(await page.locator('[data-included-summary]').innerText(),/Catálogo de productos/);
  await page.getByLabel('Nombre',{exact:true}).fill('Jean-Luc Muñoz O’Neill');
  await page.getByLabel('Correo electrónico').fill('jean@example.test');
  await page.getByLabel('Mensaje',{exact:true}).fill('Prueba local del formulario del estudio.');
  await page.locator('#form-privacy').check();
  await page.locator('form [type=submit]').click();
  assert.match(await page.locator('[data-contact-status]').textContent(),/Vista previa/);
  flow.push('Desktop configuration, dependent options, reload, quote attachment and local form guard.');
  await page.goto(origin+'/servicios/automatizacion/');
  await page.getByRole('link',{name:'Configurar mi proyecto',exact:true}).click();
  assert.match(await page.locator('.builder-top').innerText(),/Paso 2/);
  await page.getByLabel('Negocio local').check();
  await click(page,'Continuar');
  assert.equal(await page.getByLabel('Tienda y pagos en línea').count(),0);
  await page.getByLabel('Chatbot o asistente').check();
  await click(page,'Ver resumen');
  assert.doesNotMatch(await page.locator('.builder-summary').innerText(),/Plan sugerido/);
  flow.push('Contextual service links and non-web configuration.');
  await desktop.close();

  const mobile = await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  await fixtureDemos(mobile);
  const phone = await mobile.newPage();
  watch(phone,'mobile');
  await phone.goto(origin+'/en/');
  await ready(phone,'en');
  const menu = phone.getByRole('button',{name:'Menu',exact:true});
  await menu.tap();
  assert.equal(await menu.getAttribute('aria-expanded'),'true');
  await phone.keyboard.press('Escape');
  assert.equal(await menu.getAttribute('aria-expanded'),'false');
  assert.equal(await phone.locator('.menu-toggle:focus').count(),1);
  await phone.getByRole('link',{name:/Leer en español/}).tap();
  await phone.waitForURL(origin+'/');
  await phone.getByRole('link',{name:'Ver catálogo',exact:true}).tap();
  await phone.waitForURL(origin+'/#proyectos');
  const mobilePortfolio = phone.locator('[data-portfolio]');
  const mobileCatalogue = mobilePortfolio.locator('[data-live-catalogue]');
  assert.equal(await mobileCatalogue.isVisible(),false);
  await mobilePortfolio.getByRole('link',{name:'Probar aquí · Hearth & Crumb',exact:true}).tap();
  await mobileCatalogue.locator('iframe').contentFrame().getByText('/hearth-and-crumb/',{exact:true}).waitFor();
  assert.equal(await mobileCatalogue.locator('[data-catalogue-name]').textContent(),'Hearth & Crumb');
  assert.ok((await mobileCatalogue.locator('iframe').boundingBox()).width < 390);
  await mobileCatalogue.locator('iframe').contentFrame().getByRole('button',{name:'Probar control del sitio'}).tap();
  assert.equal(await mobileCatalogue.locator('iframe').contentFrame().getByRole('button',{name:'Probar control del sitio'}).getAttribute('aria-pressed'),'true');
  await mobileCatalogue.getByRole('button',{name:'Volver a los proyectos'}).tap();
  await phone.getByRole('button',{name:'Espacial',exact:true}).tap();
  await screenshots(phone,'portada-es-390',true);
  await scan(phone,'mobile-spatial');
  await phone.getByRole('button',{name:'Proyecto a medida',exact:true}).tap();
  await phone.getByLabel('Auditar una web').tap();
  await phone.getByRole('button',{name:'Continuar',exact:true}).tap();
  await phone.getByLabel('Empresa',{exact:true}).tap();
  await phone.getByRole('button',{name:'Continuar',exact:true}).tap();
  await phone.getByLabel('Experiencia móvil y accesibilidad').tap();
  await phone.getByRole('button',{name:'Ver resumen',exact:true}).tap();
  await phone.locator('[data-custom]').scrollIntoViewIfNeeded();
  await screenshots(phone,'configurador-resumen-390');
  await scan(phone,'mobile-summary');
  await phone.goto(origin+'/en/projects/');
  await phone.getByRole('link',{name:'Try it here · Barro Lento',exact:true}).tap();
  const standalone = phone.locator('[data-live-catalogue] iframe');
  await standalone.contentFrame().getByText('/demo-tienda/en/',{exact:true}).waitFor();
  assert.equal(await phone.locator('[data-catalogue-name]').textContent(),'Barro Lento');
  flow.push('Touch menu, Escape focus recovery, language change and reduced-motion view.');
  await mobile.close();

  const scripted = await browser.newContext();
  const sandboxed = await scripted.newPage();
  const production = site.origin;
  let submissions = [];
  let tags = 0;
  let captcha = 0;
  let allow = false;
  const tracking = [];
  await sandboxed.route('**/*',async route=>{
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin === production && req.method() === 'GET') {
      const result = await route.fetch({url:origin+url.pathname+url.search});
      return route.fulfill({response:result});
    }
    if (url.hostname==='www.googletagmanager.com') {
      tags++;
      tracking.push(url.pathname);
      return route.fulfill({contentType:'application/javascript',body:''});
    }
    if (url.hostname==='www.google.com' && url.pathname==='/recaptcha/api.js') {
      captcha++;
      return route.fulfill({contentType:'application/javascript',body:"window.grecaptcha={render(el){el.textContent='Mock reCAPTCHA';return 0},getResponse(){return 'test-token'},reset(){}};window.jbEditorialCaptchaReady();"});
    }
    if (url.href===site.form) {
      submissions.push(req.postDataJSON());
      return route.fulfill({status:allow?200:500,contentType:'application/json',body:JSON.stringify({ok:allow}),headers:{'access-control-allow-origin':production}});
    }
    return route.abort();
  });
  await sandboxed.goto(production);
  await sandboxed.getByRole('button',{name:'Configurar',exact:true}).click();
  const preferences = sandboxed.getByRole('dialog',{name:'Preferencias de cookies'});
  await preferences.getByRole('switch',{name:'Analítica',exact:true}).check();
  await preferences.getByRole('button',{name:'Guardar mi selección'}).click();
  await sandboxed.waitForFunction(()=>window.dataLayer.some(value=>value.event==='gtm.js'));
  assert.equal(tags,1);
  await sandboxed.getByRole('button',{name:'Preferencias de cookies',exact:true}).click();
  await preferences.getByRole('button',{name:'Rechazar todas',exact:true}).click();
  await sandboxed.waitForLoadState('load');
  assert.equal(await sandboxed.evaluate(()=>window.CookieConsent.get().analitica),false);
  assert.equal(tags,1);
  assert.equal(captcha,0);

  await sandboxed.getByRole('link',{name:'Elegir Esencial'}).click();
  const form = sandboxed.locator('#form');
  await form.getByLabel('Nombre',{exact:true}).fill('Jean-Luc Muñoz O’Neill');
  await form.getByLabel('Correo electrónico').fill('jean@example.test');
  await form.getByLabel('Mensaje',{exact:true}).fill('Consulta de prueba sin entrega externa.');
  await form.locator('#form-privacy').check();
  assert.equal(captcha,0);
  await form.getByRole('button',{name:'Cargar verificación'}).click();
  await form.getByText('Mock reCAPTCHA').waitFor();
  assert.equal(captcha,1);
  await form.getByRole('button',{name:'Enviar consulta'}).click();
  await form.getByText(/No pude confirmar/).waitFor();
  assert.match(await form.getByLabel('Mensaje',{exact:true}).inputValue(),/Consulta/);
  allow = true;
  await form.getByRole('button',{name:'Enviar consulta'}).click();
  await form.getByText(/Consulta enviada/).waitFor();
  assert.equal(submissions.length,2);
  assert.equal(submissions[1].name,'Jean-Luc Muñoz O’Neill');
  assert.match(submissions[1].projectEstimate,/Esencial/);
  assert.equal(submissions[1]['g-recaptcha-response'],'test-token');
  assert.equal(submissions[1].privacyAcknowledged,'yes');
  assert.equal(await form.getByLabel('Mensaje',{exact:true}).inputValue(),'');
  assert.deepEqual(tracking,['/gtm.js']);
  flow.push('Cookie categories and revocation, reCAPTCHA on demand, failed request recovery and confirmed Formspree response (intercepted).');
  await scripted.close();

  const slow = await browser.newPage();
  let releasePreview;
  const pendingPreview = new Promise(resolve=>{ releasePreview = resolve; });
  await slow.route('**/tienda-es-plane.webp',async route=>{
    await pendingPreview;
    await route.continue();
  });
  try {
    await slow.goto(origin+'/',{waitUntil:'domcontentloaded'});
    const bot = slow.locator('[data-hero-loading]');
    await bot.waitFor();
    assert.equal(await slow.locator('h1').isVisible(),true);
    assert.equal(await bot.locator('svg').isVisible(),true);
    await bot.screenshot({path:resolve(output,'bot-cargando.png')});
    releasePreview();
    await bot.waitFor({state:'hidden'});
    assert.ok(await slow.locator('[data-hero-image]').evaluate(image=>image.naturalWidth>0));
    flow.push('Animated bot during delayed hero image loading, immediate heading, and automatic preview reveal.');
  } finally {
    releasePreview();
    await slow.close();
  }

  const noScript = await browser.newContext({javaScriptEnabled:false});
  const plain = await noScript.newPage();
  await plain.goto(origin+'/');
  assert.equal(await plain.locator('h1').isVisible(),true);
  assert.equal(await plain.locator('[data-project-card]:visible').count(),9);
  assert.equal(await plain.locator('[data-plan-order]:visible').count(),3);
  assert.equal(await plain.getByRole('link',{name:'Ver catálogo',exact:true}).getAttribute('href'),'#proyectos');
  await noScript.close();
  flow.push('Static hero, plans, links and index without JavaScript or WebGL.');

  for (const [name,width,height] of [['mobile',390,844],['desktop',1440,900]]) {
    const context = await browser.newContext({viewport:{width,height}});
    const perfPage = await context.newPage();
    await perfPage.addInitScript(()=>{
      window.jbPerf={lcp:0,cls:0};
      new PerformanceObserver(list=>{
        const entries=list.getEntries();
        window.jbPerf.lcp=entries.at(-1)?.startTime || window.jbPerf.lcp;
      }).observe({type:'largest-contentful-paint',buffered:true});
      new PerformanceObserver(list=>{
        window.jbPerf.cls+=list.getEntries().filter(entry=>!entry.hadRecentInput).reduce((sum,entry)=>sum+entry.value,0);
      }).observe({type:'layout-shift',buffered:true});
    });
    await context.route('**/*',route=>blockedAsset(route.request().url())?route.abort():route.continue());
    const session=await context.newCDPSession(perfPage);
    await session.send('Network.emulateNetworkConditions',{offline:false,latency:90,downloadThroughput:197500,uploadThroughput:93750});
    await session.send('Emulation.setCPUThrottlingRate',{rate:4});
    await perfPage.goto(origin+'/',{waitUntil:'networkidle'});
    await perfPage.waitForTimeout(900);
    performance.push({name,...await perfPage.evaluate(()=>window.jbPerf)});
    await context.close();
  }
  const manifest = JSON.parse(await readFile(new URL('../editorial/capture-manifest.json',import.meta.url),'utf8'));
  assert.equal(manifest.length,projects.reduce((total,project)=>total+project.path.length*2,0));
  assert.ok(manifest.every(entry=>entry.status===200));
} finally {
  await browser.close();
  await writeFile(resolve(output,'informe.json'),JSON.stringify({viewports,flow,assets,errors,a11y,performance},null,2)+'\n');
}
assert.deepEqual(assets,[]);
assert.deepEqual(errors,[]);
assert.deepEqual(a11y.flatMap(result=>result.violations),[]);
console.log(JSON.stringify({viewports:viewports.length,flows:flow.length,axe:a11y.length,performance,output},null,2));
