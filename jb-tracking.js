/* JB Studios shared tracking for demo pages: Google Tag Manager (GA4 + Microsoft Clarity tags inside the container).
   Nothing loads until the visitor accepts analytics in the cookie banner; reject keeps everything off.
   Listens to the 'cookieconsent' event that every cookies.js copy dispatches. */
(function () {
  'use strict';
  var GTM = 'GTM-WWR7R2WB', GA = 'G-YM7CZR1NV0';
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  function state(c) {
    var m = c && c.marketing ? 'granted' : 'denied';
    return { analytics_storage: c && c.analitica ? 'granted' : 'denied', ad_storage: m, ad_user_data: m, ad_personalization: m };
  }
  if (!window.__jbConsentDefault) {
    window.__jbConsentDefault = true;
    window['ga-disable-' + GA] = true;
    gtag('consent', 'default', state(null));
  }
  function sync(c) {
    if (!c) return;
    window['ga-disable-' + GA] = !c.analitica;
    gtag('consent', 'update', state(c));
    if (!c.analitica) {
      if (typeof window.clarity === 'function') window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
      return;
    }
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
    if (window.__jbGtmLoaded) return;
    window.__jbGtmLoaded = true;
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM;
    document.head.appendChild(s);
  }
  document.addEventListener('cookieconsent', function (e) { sync(e.detail); });
  function initial() {
    try { if (window.CookieConsent && window.CookieConsent.get) sync(window.CookieConsent.get()); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initial); else initial();
})();
