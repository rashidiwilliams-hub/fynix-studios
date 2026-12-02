/*
 * Christmas Business Package 2026: page behaviour.
 *
 * - Tracks enquiry clicks and engagement through the existing GA4 setup
 *   (analytics.js exposes window.fxTrack). No second GA installation.
 * - Keeps UTM attribution when visitors move to other pages on the site.
 * - Controls the mobile sticky bar, the days-left note and the optional
 *   price comparison.
 *
 * Analytics can never block an enquiry: every call is wrapped, and CTAs are
 * ordinary links that work with or without this script.
 *
 * Events (all carry cta_location where relevant, page_path, package_name,
 * landing_utm_source / _medium / _campaign and offer_status):
 *   christmas_package_view        once per page load
 *   christmas_hero_cta_click      hero primary and secondary buttons
 *   christmas_pricing_cta_click   pricing section button
 *   christmas_sticky_cta_click    mobile sticky bar button
 *   christmas_final_cta_click     final section buttons
 *   christmas_whatsapp_click      any other WhatsApp link (header, industry,
 *                                 urgency, footer, expired state)
 *   christmas_portfolio_view      once, when the industry showcase is seen
 *   christmas_faq_interaction     a question opened or closed
 *
 * These are ENQUIRY clicks, not completed sales. Sales happen on WhatsApp and
 * should be recorded separately (see the report).
 */
(function () {
  'use strict';

  var PACKAGE = 'christmas_business_package_2026';
  var root = document.documentElement;
  var expired = root.getAttribute('data-offer') === 'expired';

  // Expired state: the page then has no active hero, so promote its heading to the
  // single primary heading and say so in the tab title.
  if (expired) {
    var xt = document.getElementById('expired-title');
    if (xt) xt.setAttribute('aria-level', '1');
    document.title = 'Christmas Business Package 2026 (offer ended) | Fynix Studios';
  }

  // ---- UTM attribution ---------------------------------------------------
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
  var utm = {};
  try {
    var qs = new URLSearchParams(location.search);
    UTM_KEYS.forEach(function (k) { if (qs.get(k)) utm[k] = qs.get(k); });
    if (Object.keys(utm).length) sessionStorage.setItem('fxUtm', JSON.stringify(utm));
    else utm = JSON.parse(sessionStorage.getItem('fxUtm') || '{}') || {};
  } catch (e) { utm = utm || {}; }

  // Carry UTMs onto internal links so attribution survives a click-through.
  try {
    if (Object.keys(utm).length) {
      document.querySelectorAll('a[data-keep-utm]').forEach(function (a) {
        var u = new URL(a.getAttribute('href'), location.href);
        UTM_KEYS.forEach(function (k) { if (utm[k] && !u.searchParams.has(k)) u.searchParams.set(k, utm[k]); });
        a.href = u.href;
      });
    }
  } catch (e) {}

  // ---- Tracking ------------------------------------------------------------
  function track(name, extra) {
    try {
      if (typeof window.fxTrack !== 'function') return;
      var p = {
        page_path: location.pathname,
        package_name: PACKAGE,
        landing_utm_source: utm.utm_source || '(not set)',
        offer_status: expired ? 'expired' : 'active'
      };
      if (utm.utm_medium) p.landing_utm_medium = utm.utm_medium;
      if (utm.utm_campaign) p.landing_utm_campaign = utm.utm_campaign;
      for (var k in extra) p[k] = extra[k];
      window.fxTrack(name, p);
    } catch (e) {}
  }

  var CTA_EVENT = {
    'hero': 'christmas_hero_cta_click',
    'hero-secondary': 'christmas_hero_cta_click',
    'pricing': 'christmas_pricing_cta_click',
    'sticky': 'christmas_sticky_cta_click',
    'final': 'christmas_final_cta_click',
    'final-secondary': 'christmas_final_cta_click'
  };

  document.addEventListener('click', function (ev) {
    try {
      var a = ev.target.closest && ev.target.closest('a[data-cta]');
      if (!a) return;
      var loc = a.getAttribute('data-cta');
      var isWa = /^https?:\/\/wa\.me\//.test(a.getAttribute('href') || '');
      var name = CTA_EVENT[loc] || (isWa ? 'christmas_whatsapp_click' : null);
      if (!name) return;
      track(name, {
        cta_location: loc,
        cta_label: (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60),
        cta_destination: isWa ? 'whatsapp' : 'internal',
        conversion_type: isWa ? 'enquiry_click' : 'navigation'
      });
    } catch (e) {}
  }, true);

  document.addEventListener('toggle', function (ev) {
    try {
      var d = ev.target;
      if (!d || d.tagName !== 'DETAILS' || !d.closest('#faq')) return;
      var s = d.querySelector('summary');
      track('christmas_faq_interaction', {
        faq_question: ((s && s.textContent) || '').replace(/\s+/g, ' ').trim().slice(0, 80),
        faq_action: d.open ? 'open' : 'close'
      });
    } catch (e) {}
  }, true);

  track('christmas_package_view', { page_title: document.title });

  // ---- One-time section view ---------------------------------------------
  var industry = document.getElementById('industry');
  if (industry && 'IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) {
        track('christmas_portfolio_view', { cta_location: 'industry' });
        seen.disconnect();
      }
    }, { threshold: 0.3 });
    seen.observe(industry);
  }

  // ---- Mobile sticky bar: hide while a primary conversion area is in view ---
  var sticky = document.getElementById('sticky');
  if (sticky && 'IntersectionObserver' in window) {
    var visible = [];
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var i = visible.indexOf(e.target);
        if (e.isIntersecting && i < 0) visible.push(e.target);
        if (!e.isIntersecting && i >= 0) visible.splice(i, 1);
      });
      sticky.classList.toggle('is-hidden', visible.length > 0);
    }, { rootMargin: '0px 0px -72px 0px' });
    document.querySelectorAll('[data-hide-sticky]').forEach(function (el) { io.observe(el); });
  }

  // ---- Genuine days-left note (real deadline, Guyana time) ------------------
  var left = document.getElementById('days-left');
  if (left && !expired) {
    var end = Date.parse(root.getAttribute('data-deadline'));
    if (!isNaN(end)) {
      var days = Math.ceil((end - Date.now()) / 86400000);
      if (days > 1) left.textContent = ' · ' + days + ' days left';
      else if (days === 1) left.textContent = ' · Last day';
    }
  }

  // ---- Optional price comparison ---------------------------------------------
  // Hidden unless the section is marked data-compare-verified="true" AND every
  // line has a real standalone price in data-standalone (numbers, GYD). Never
  // shows invented or partial figures.
  var pricing = document.getElementById('pricing');
  if (pricing && pricing.getAttribute('data-compare-verified') === 'true') {
    var items = Array.prototype.slice.call(document.querySelectorAll('#price-list li'));
    var vals = items.map(function (li) { return parseFloat(li.getAttribute('data-standalone')); });
    var offer = 90000;
    if (items.length && vals.every(function (v) { return v > 0; })) {
      var total = vals.reduce(function (a, b) { return a + b; }, 0);
      if (total > offer) {
        var fmt = function (n) { return 'GYD ' + n.toLocaleString('en-US'); };
        items.forEach(function (li, i) {
          var was = li.querySelector('.was');
          if (was) { was.textContent = fmt(vals[i]); was.hidden = false; }
        });
        var c = document.getElementById('price-compare');
        if (c) { c.textContent = 'Bought separately: ' + fmt(total) + '. Package price: ' + fmt(offer) + '. You save ' + fmt(total - offer) + '.'; c.hidden = false; }
      }
    }
  }
})();
