import { readFile, writeFile } from 'node:fs/promises';
import translations from '../translations.js';
import { verifiedReviews } from './verified-reviews.mjs';

const template = await readFile(new URL('storefront.html', import.meta.url), 'utf8');
const reviewTemplate = await readFile(new URL('reviews.html', import.meta.url), 'utf8');
const baseUrl = 'https://jormanbravo.com/hearth-and-crumb/';
const whatsappUrl = 'https://wa.me/';
const escapeHtml = (value) => value.replace(/[&<>"']/g, (char) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]
);

function render(source, values, language) {
  return source.replace(/\{\{\{([\w.]+)\}\}\}|\{\{([\w.]+)\}\}/g, (_, raw, escaped) => {
    const path = raw ?? escaped;
    const value = path.split('.').reduce((object, key) => object?.[key], values);
    if (typeof value !== 'string') throw new Error(`Missing ${language} translation for ${path}`);
    return raw ? value : escapeHtml(value);
  });
}

function renderReviews(language, dictionary) {
  const { rating, cards } = verifiedReviews[language];
  if (!verifiedReviews.url || !rating || cards.length === 0) return '';

  const html = cards.map(({ quote, author }) => `          <figure class="review">
            <blockquote><p>“${escapeHtml(quote)}”</p></blockquote>
            <figcaption>${escapeHtml(author)}</figcaption>
          </figure>`).join('\n');

  return render(reviewTemplate, {
    cards: html,
    rating,
    title: dictionary.sections.reviewsTitle,
    cta: dictionary.sections.reviewsCta,
    googleReviewsUrl: verifiedReviews.url,
  }, language) + '\n';
}

for (const [language, dictionary] of Object.entries(translations)) {
  const english = language === 'en';
  const values = {
    ...dictionary,
    language,
    whatsappUrl,
    reviewsSection: renderReviews(language, dictionary),
    canonical: english ? baseUrl + 'en.html' : baseUrl,
    panelUrl: english ? 'panel/?lang=en' : 'panel/',
    languageEsCurrent: english ? '' : ' aria-current="page"',
    languageEnCurrent: english ? ' aria-current="page"' : '',
  };
  const html = render(template, values, language);
  const output = new URL(english ? '../en.html' : '../index.html', import.meta.url);
  if (process.argv.includes('--check')) {
    if (await readFile(output, 'utf8') !== html) throw new Error(`${output.pathname} needs to be rebuilt`);
  } else {
    await writeFile(output, html);
  }
}
