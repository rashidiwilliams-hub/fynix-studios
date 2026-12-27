/*
 * Fynix Studios analytics (Google Analytics 4)
 *
 * Setup: paste your GA4 Measurement ID below (Admin > Data streams > your web stream).
 * Until it is set, this file does nothing. It never runs on localhost.
 *
 * Standard GA4 reports already give visits per page, so every service page,
 * the packages page and each demo (/portfolio/<template>/) is counted by path.
 * This file adds:
 *   page_type / page_name   home | service | package | demo | other, and which one
 *   section_view            first time a section or package card is on screen
 *   section_time            seconds a section or package card was on screen
 *                           (sent when the visitor leaves or switches tab)
 *   whatsapp_click          any WhatsApp link, with the section and package
 *   package_click           a click inside a package card / package row
 *   demo_open               a click through to a demo (template name)
 *   service_click           a click through to a service page
 *
 * Debug: in the browser console run localStorage.fxAnalyticsDebug = "1" and
 * reload. Events are then printed to the console and nothing is sent to Google.
 */
(function () {
  'use strict';

  var GA_ID = 'G-1KCNZLP1DY';

  var debug = false;
  try { debug = localStorage.getItem('fxAnalyticsDebug') === '1'; } catch (e) {}

  var configured = /^G-[A-Z0-9]{6,}$/.test(GA_ID) && GA_ID !== 'G-XXXXXXXXXX';
  var isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  if (!debug && (!configured || isLocal)) return;
  if (navigator.doNotTrack === '1' && !debug) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  function send(name, params) {
    if (debug) { console.log('[analytics]', name, params || {}); return; }
    gtag('event', name, params || {});
  }

  // ---- Classify the page --------------------------------------------------
  var path = location.pathname.replace(/index\.html$/, '').replace(/\.html$/, '');
  var page = { type: 'other', name: path || '/' };
  var m;
  if (path === '/' || path === '') {
    page = { type: 'home', name: 'home' };
  } else if ((m = path.match(/^\/portfolio\/([^\/]+)/))) {
    page = { type: 'demo', name: decodeURIComponent(m[1]) };
  } else if ((m = path.match(/^\/services\/([^\/]+)/))) {
    page = { type: (m[1] === 'packages' || m[1] === 'christmas' || m[1] === 'social-media') ? 'package' : 'service', name: m[1] };
  }

  // ---- Load GA4 -----------------------------------------------------------
  if (!debug) {
    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    gtag('js', new Date());
    gtag('config', GA_ID, {
      page_type: page.type,
      page_name: page.name,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
    document.head.appendChild(s);
  } else {
    console.log('[analytics] page', page);
  }

  function base(extra) {
    var o = { page_type: page.type, page_name: page.name };
    for (var k in extra) o[k] = extra[k];
    return o;
  }

  // Lets page-specific scripts (e.g. christmas.js) send custom events through
  // this single GA4 installation. Honours debug mode, localhost and Do Not Track
  // because this file returns early above in those cases (fxTrack is then undefined).
  window.fxTrack = function (name, params) { send(name, base(params || {})); };

  // ---- Section and package-card timing ------------------------------------
  function clean(t) { return (t || '').replace(/\s+/g, ' ').trim().slice(0, 40); }

  function labelFor(el) {
    if (el.getAttribute('data-analytics')) return el.getAttribute('data-analytics');
    if (el.classList.contains('tp-package-card') || el.classList.contains('bd-card') || el.classList.contains('pk-card')) {
      var h = el.querySelector('.tp-portfolio-6-item-title, h3, h2');
      return 'package:' + clean(h && h.textContent);
    }
    if (el.classList.contains('tp-package-feature')) return 'package:christmas';
    if (el.id) return el.id;
    if (/(^|[\s-])hero/.test(el.className || '')) return 'hero';
    var head = el.querySelector('h1, h2, h3');
    if (head && clean(head.textContent)) return clean(head.textContent);
    var c = (el.className && el.className.split ? el.className.split(/\s+/)[0] : '') || el.tagName.toLowerCase();
    return c;
  }

  var targets = [];
  var seenLabels = {};
  function collect() {
    var nodes = document.querySelectorAll('main section, body > section, section[id], .tp-package-card, .bd-card, .pk-card, .tp-package-feature');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.__fx) continue;
      var label = labelFor(el);
      if (!label) continue;
      // keep labels unique on a page
      var n = (seenLabels[label] = (seenLabels[label] || 0) + 1);
      el.__fx = { label: n > 1 ? label + ' #' + n : label, ms: 0, seen: false, active: false };
      targets.push(el);
    }
  }

  var lastActivity = Date.now();
  ['scroll', 'mousemove', 'keydown', 'touchstart', 'click'].forEach(function (ev) {
    window.addEventListener(ev, function () { lastActivity = Date.now(); }, { passive: true });
  });

  // Homepage screen transitions keep hidden sections pinned in place, so ask which one is really showing
  function onScreen(el) { return !window.FX_SCREENS || window.FX_SCREENS.shows(el); }
  function markSeen(st) {
    if (st.seen) return;
    st.seen = true;
    send('section_view', base({ section: st.label }));
  }

  var io = null;
  function setupObserver() {
    var before = targets.length;
    collect();
    if (!('IntersectionObserver' in window)) return;
    if (!io) io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var st = e.target.__fx;
        if (!st) return;
        var big = e.intersectionRect.height >= window.innerHeight * 0.4;
        st.active = e.isIntersecting && (e.intersectionRatio >= 0.3 || big);
        if (st.active && onScreen(e.target)) markSeen(st);
      });
    }, { threshold: [0, 0.3, 0.6, 1] });
    for (var i = before; i < targets.length; i++) io.observe(targets[i]);
  }

  // Count one second at a time while the tab is visible and the visitor active.
  setInterval(function () {
    if (document.hidden || Date.now() - lastActivity > 30000) return;
    for (var i = 0; i < targets.length; i++) {
      var st = targets[i].__fx;
      if (st.active && onScreen(targets[i])) { markSeen(st); st.ms += 1000; }
    }
  }, 1000);

  function flush() {
    for (var i = 0; i < targets.length; i++) {
      var st = targets[i].__fx;
      if (st.ms >= 1000) {
        var p = base({ section: st.label, seconds: Math.round(st.ms / 1000) });
        if (!debug) p.transport_type = 'beacon';
        send('section_time', p);
        st.ms = 0;
      }
    }
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) flush(); });
  window.addEventListener('pagehide', flush);

  // ---- Click tracking -----------------------------------------------------
  function packageContext(el) {
    var card = el.closest('.tp-package-card, .bd-card, .pk-card');
    if (card) {
      var h = card.querySelector('.tp-portfolio-6-item-title, h3');
      return clean(h && h.textContent);
    }
    if (el.closest('.tp-package-feature')) return 'christmas';
    var row = el.closest('.pk-row');
    if (row) return row.id;
    if (page.name === 'christmas') return 'christmas';
    return '';
  }

  function sectionContext(el) {
    var s = el.closest('section[id], section');
    return s && s.__fx ? s.__fx.label : (s && s.id) || '';
  }

  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href]');
    if (!a) return;
    // Links marked data-cta are tracked by their own page script (christmas.js)
    // with richer event names; skip the generic events so nothing is counted twice.
    if (a.hasAttribute('data-cta')) return;
    var href = a.getAttribute('href') || '';
    var text = clean(a.textContent) || clean(a.getAttribute('aria-label'));
    var pkg = packageContext(a);

    if (/^https?:\/\/wa\.me\//.test(href)) {
      send('whatsapp_click', base({ link_text: text, section: sectionContext(a), package: pkg }));
    }
    if (pkg) {
      var action = /wa\.me/.test(href) ? 'whatsapp' : (/packages\.html/.test(href) ? 'details' : 'other');
      send('package_click', base({ package: pkg, action: action }));
    }
    var d = href.match(/portfolio\/([^\/?#]+)/);
    if (d && page.type !== 'demo') send('demo_open', base({ template: decodeURIComponent(d[1]), link_text: text }));
    var sv = href.match(/(?:^|\/)services\/([a-z0-9-]+)\.html/) || (page.type !== 'home' && href.match(/^([a-z0-9-]+)\.html/));
    if (sv && !pkg) send('service_click', base({ service: sv[1], link_text: text }));
  }, true);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupObserver);
  else setupObserver();
  // Sections added later (rendered by page scripts)
  window.addEventListener('load', function () { setTimeout(setupObserver, 1500); });
})();
