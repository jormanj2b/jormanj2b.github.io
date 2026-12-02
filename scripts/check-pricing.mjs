#!/usr/bin/env node
/*
 * Home pricing: one source of truth.
 *
 * Prices live in two data files only:
 *   - jb-studio.js        `data.{es,en}.plans`, `.maintenance`, `.packs`, `.bundlePrice`
 *   - jb-project-catalog.js  project types (Landing express = types.landing[5])
 *
 * This script derives the expected facts from those files, regenerates the
 * schema.org OfferCatalog in index.html and en/index.html (`--write`) and
 * fails (`exit 1`) if any visible copy, meta tag, JSON-LD offer, FAQ entry or
 * static fallback disagrees with the data.
 *
 *   node scripts/check-pricing.mjs          # check only
 *   node scripts/check-pricing.mjs --write  # rewrite JSON-LD offers, then check
 */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const write = process.argv.includes('--write');

function studioData() {
  const src = read('jb-studio.js');
  const start = src.indexOf('const data=') + 'const data='.length;
  const end = src.indexOf(';let lang=', start);
  return JSON.parse(src.slice(start, end));
}
function catalog() {
  const sandbox = {window: {}};
  vm.runInNewContext(read('jb-project-catalog.js'), sandbox);
  return sandbox.window.JBProjectCatalog;
}

const data = studioData(), cat = catalog();
const landing = cat.types.find(t => t[0] === 'landing')[5];
const errors = [];
const expect = (ok, msg) => { if (!ok) errors.push(msg); };
const usd = n => '$' + n;

function offers(lang) {
  const d = data[lang], es = lang === 'es', base = es ? 'https://jormanbravo.com/' : 'https://jormanbravo.com/en/';
  const o = (name, price, description, anchor, monthly) => {
    const offer = {'@type': 'Offer', name, price: String(price), priceCurrency: 'USD', url: base + anchor, description, availability: 'https://schema.org/InStock'};
    if (monthly) offer.priceSpecification = {'@type': 'UnitPriceSpecification', price: String(price), priceCurrency: 'USD', unitCode: 'MON'};
    return offer;
  };
  const web = d.plans.web, s = d.services;
  const from = es ? 'Precio de partida: desde ' : 'Starting price: from ';
  return [
    o(es ? 'Landing express' : 'Express landing page', landing, (es ? 'Landing express de una página. ' : 'One-page express landing. ') + from + usd(landing) + '.', '#configurar'),
    ...web.map(p => o(es ? 'Plan web ' + p[0] : p[0] + ' website plan', p[1], (es ? 'Sitio web completo, plan ' + p[0] + '. ' : 'Full website, ' + p[0] + ' plan. ') + from + usd(p[1]) + '.', '#configurar')),
    o(s[1][1], d.plans.lead[0][1], s[1][3] + ' ' + from + usd(d.plans.lead[0][1]) + '.', '#planes'),
    o(es ? 'Auditoría digital' : 'Website audit', d.plans.audit[0][1], s[2][3] + ' ' + from + usd(d.plans.audit[0][1]) + '.', '#planes'),
    o(es ? 'Automatización empresarial' : 'Business automation', d.plans.automation[0][1], s[3][3] + ' ' + from + usd(d.plans.automation[0][1]) + '.', '#configurar'),
    o(s[4][1], d.plans.content[0][1], s[4][3] + ' ' + from + usd(d.plans.content[0][1]) + (es ? ' al mes.' : ' per month.'), '#planes', true),
    ...d.packs.map(p => o(p[1], Number(p[2].replace(/\D/g, '')), p[3] + (es ? ' Precio publicado: ' : ' Published price: ') + p[2] + '.', '#agencias')),
    o('Agency Growth Bundle', d.bundlePrice, d.bundleDesc.replace(/\.$/, '') + (es ? '. Precio publicado: ' : '. Published price: ') + usd(d.bundlePrice) + '.', '#agencias'),
  ];
}

// 1. Internal coherence of the data file itself.
for (const lang of ['es', 'en']) {
  const d = data[lang], s = d.services, web0 = d.plans.web[0][1];
  expect(s[0][2].includes(usd(landing)), `${lang}: web card price "${s[0][2]}" != landing ${usd(landing)}`);
  expect(s[0][3].includes(usd(landing)) && s[0][3].includes(usd(web0)), `${lang}: web card text "${s[0][3]}"`);
  [['lead', 1], ['audit', 2], ['automation', 3], ['content', 4]].forEach(([k, i]) =>
    expect(s[i][2].includes(usd(d.plans[k][0][1])), `${lang}: ${k} card "${s[i][2]}" != ${usd(d.plans[k][0][1])}`));
  expect(s[5][2].includes(usd(d.bundlePrice)) && d.bundleTitle.includes(usd(d.bundlePrice)), `${lang}: bundle price`);
  expect(d.priceNote.includes(usd(landing)) && d.priceNote.includes(usd(web0)), `${lang}: priceNote "${d.priceNote}"`);
  expect(d.packs[0][2] === usd(d.plans.lead[1][1]), `${lang}: Lead Research Pack ${d.packs[0][2]} != lead tier 2 ${usd(d.plans.lead[1][1])}`);
  for (const k of Object.keys(d.plans)) expect(JSON.stringify(d.plans[k].map(p => p[1])) === JSON.stringify(data.es.plans[k].map(p => p[1])), `${lang}: ${k} tiers differ from ES`);
  expect(JSON.stringify(d.maintenance.map(m => m[1])) === JSON.stringify(data.es.maintenance.map(m => m[1])), `${lang}: maintenance differs from ES`);
}

// 2. HTML: JSON-LD, meta tags, static fallbacks.
const files = {es: 'index.html', en: 'en/index.html'};
const report = [];
for (const [lang, file] of Object.entries(files)) {
  const d = data[lang];
  let html = read(file);
  const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  const graph = JSON.parse(m[1]);
  const node = graph['@graph'].find(n => n['@type'] === 'OfferCatalog');
  const want = offers(lang);
  if (write && JSON.stringify(node.itemListElement) !== JSON.stringify(want)) {
    node.itemListElement = want;
    html = html.replace(m[1], JSON.stringify(graph));
    fs.writeFileSync(path.join(root, file), html);
    console.log(`wrote OfferCatalog -> ${file}`);
  }
  expect(JSON.stringify(node.itemListElement) === JSON.stringify(want) || write, `${file}: JSON-LD OfferCatalog is stale (run --write)`);
  const faq = graph['@graph'].find(n => n['@type'] === 'FAQPage').mainEntity.map(q => [q.name, q.acceptedAnswer.text]);
  expect(JSON.stringify(faq) === JSON.stringify(d.faq), `${file}: JSON-LD FAQ differs from data.faq`);

  const meta = name => (html.match(new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`)) || [])[1] || '';
  for (const k of ['description', 'og:description', 'og:image:alt', 'twitter:description', 'twitter:image:alt']) {
    const v = meta(k), prices = [...v.matchAll(/\$(\d+)/g)].map(x => Number(x[1]));
    for (const p of prices) expect([landing, d.plans.web[0][1]].includes(p), `${file}: ${k} mentions $${p} ("${v}")`);
    report.push([lang, k, prices.map(usd).join(' ') || '—']);
  }
  const note = (html.match(/<p class="sp-price-note"[^>]*>([^<]*)</) || [])[1];
  expect(note === d.priceNote, `${file}: static price note "${note}" != data "${d.priceNote}"`);
  const cards = [...html.matchAll(/<article class="service[^"]*"><span class="n">[^<]*<\/span><h3>[^<]*<\/h3><span class="price">([^<]*)<\/span><p>([^<]*)<\/p>/g)].map(x => [x[1], x[2].replace(/&amp;/g, '&')]);
  expect(JSON.stringify(cards) === JSON.stringify(d.services.map(s => [s[2], s[3]])), `${file}: static service cards differ from data.services`);
  const bundle = (html.match(/data-t="bundleTitle"[^>]*>([^<]*)</) || [])[1];
  expect(bundle === d.bundleTitle, `${file}: static bundle title "${bundle}"`);
  for (const o of want) report.push([lang, 'JSON-LD ' + o.name, usd(o.price)]);
}

console.log('\nLanding express (catalog):', usd(landing));
for (const lang of ['es', 'en']) {
  const d = data[lang];
  console.log(`${lang} plans:`, Object.entries(d.plans).map(([k, v]) => k + ' ' + v.map(p => usd(p[1])).join('/')).join(' | '),
    '| care', d.maintenance.map(m => usd(m[1])).join('/'), '| packs', d.packs.map(p => p[2]).join('/'), '| bundle', usd(d.bundlePrice));
}
if (process.argv.includes('--report')) for (const r of report) console.log(r.join(' | '));
if (errors.length) { console.error('\nPRICING MISMATCHES:\n- ' + errors.join('\n- ')); process.exit(1); }
console.log('\nPricing coherent: data, static HTML, meta tags and JSON-LD agree.');
