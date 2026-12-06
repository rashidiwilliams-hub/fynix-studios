/*
 * Social Media & Content Management page.
 *
 * - Renders package cards, the comparison (table on desktop, tier tabs on mobile),
 *   add-ons and the sample content calendar from window.FX_SOCIAL (social-config.js).
 * - Builds every WhatsApp link from the config so messages are edited in one place.
 * - Tracks enquiry clicks through the existing GA4 setup (window.fxTrack from analytics.js).
 *   Analytics can never block an enquiry: CTAs are ordinary links.
 *
 * Events: social_package_view, social_package_cta_click (package),
 *         social_custom_cta_click, social_consult_cta_click, social_whatsapp_click,
 *         social_faq_interaction, social_portfolio_view
 */
(function () {
  'use strict';

  var C = window.FX_SOCIAL;
  if (!C) return;
  var IMG = '../assets/images/';
  var NS = 'social_media_packages';

  function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function wa(key) { return 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(C.messages[key] || C.messages.general); }
  function fmt(n) { return n.toLocaleString('en-US'); }

  var CHECK = '<svg class="sm-ic" aria-hidden="true" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  var WA = '<svg class="sm-ic" aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.28-1.38a9.9 9.9 0 0 0 4.76 1.21h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.5 2 12.04 2Zm5.8 14.14c-.24.68-1.4 1.32-1.93 1.4-.5.08-1.12.11-1.8-.11-.42-.13-.96-.31-1.65-.6-2.9-1.25-4.79-4.17-4.94-4.36-.14-.2-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.26-.29.58-.36.77-.36.19 0 .39 0 .55.01.18.01.42-.07.65.5.24.58.81 2 .88 2.14.07.14.12.31.02.5-.09.19-.14.31-.28.47-.14.16-.29.36-.42.48-.14.13-.29.28-.13.55.17.28.75 1.24 1.6 2.01 1.1 1 2.03 1.31 2.31 1.46.28.14.44.12.6-.07.17-.19.71-.83.9-1.11.19-.28.38-.24.63-.14.26.09 1.65.78 1.93.92.28.14.47.21.54.33.07.12.07.68-.17 1.36Z"/></svg>';

  // ---- Static WhatsApp links: <a data-wa="custom"> ---------------------------
  document.querySelectorAll('a[data-wa]').forEach(function (a) {
    a.href = wa(a.getAttribute('data-wa'));
    a.target = '_blank';
    a.rel = 'noopener';
  });

  // ---- Price text ---------------------------------------------------------------
  function priceHtml(p) {
    if (typeof p.price === 'number') {
      return '<span class="sm-price-main">' + (p.showFrom ? '<small>From</small> ' : '') + esc(C.currency) + ' ' + fmt(p.price) + '</span><span class="sm-price-per">per ' + esc(C.period) + '</span>';
    }
    return '<span class="sm-price-main sm-price-main--quote">Custom quote</span><span class="sm-price-per">Pricing confirmed on WhatsApp</span>';
  }

  function cell(v, unit) {
    if (v === true) return '<span class="sm-yes">' + CHECK + '<span>Included</span></span>';
    if (v === false || v == null) return '<span class="sm-no" aria-label="Not included">&mdash;</span>';
    return '<strong>' + esc(v) + '</strong>';
  }

  // ---- Package cards ------------------------------------------------------------
  var cardsHost = document.getElementById('sm-cards');
  if (cardsHost) {
    C.packages.forEach(function (p, i) {
      var heads = C.rows.filter(function (r) { return r.headline; });
      var inc = C.rows.filter(function (r) { return !r.headline && r.values[i] === true; });
      var prev = i > 0 ? C.packages[i - 1].name : null;
      var featured = C.featured === p.id;
      var card = el(
        '<article class="sm-card' + (featured ? ' is-featured' : '') + '" id="pkg-' + p.id + '" data-pkg="' + p.id + '">' +
          (p.badge ? '<p class="sm-badge">' + esc(p.badge) + '</p>' : '') +
          '<p class="sm-tier">0' + (i + 1) + ' &middot; ' + esc(p.name) + '</p>' +
          '<h3>' + esc(p.tagline) + '</h3>' +
          '<p class="sm-card-blurb">' + esc(p.blurb) + '</p>' +
          '<dl class="sm-big">' + heads.map(function (r) {
            return '<div><dt>' + esc(r.unit || r.label) + '</dt><dd>' + esc(r.values[i]) + '</dd></div>';
          }).join('') + '</dl>' +
          '<ul class="sm-feat">' +
            (prev ? '<li class="sm-feat-prev">' + CHECK + '<span>Everything in ' + esc(prev) + ', plus:</span></li>' : '') +
            inc.filter(function (r) { return !prev || r.values[i - 1] !== true; }).map(function (r) {
              return '<li>' + CHECK + '<span>' + esc(r.label) + '</span></li>';
            }).join('') +
          '</ul>' +
          '<div class="sm-card-foot">' +
            '<p class="sm-price">' + priceHtml(p) + '</p>' +
            '<a class="sm-btn sm-btn--' + (featured ? 'solid' : 'line') + '" data-cta="package" data-package="' + p.id + '" href="' + wa(p.id) + '" target="_blank" rel="noopener">' + WA + esc(p.cta) + '</a>' +
          '</div>' +
        '</article>'
      );
      cardsHost.appendChild(card);
    });
  }

  // ---- Comparison: table (desktop) + tier tabs (mobile) -----------------------
  var cmp = document.getElementById('sm-compare');
  if (cmp) {
    var P = C.packages;
    var table = '<div class="sm-table-wrap"><table class="sm-table"><caption class="sm-sr">Social media package comparison</caption><thead><tr><th scope="col">What you get</th>' +
      P.map(function (p) { return '<th scope="col"' + (C.featured === p.id ? ' class="is-featured"' : '') + '>' + esc(p.name) + '</th>'; }).join('') +
      '</tr></thead><tbody>' +
      C.rows.map(function (r) {
        return '<tr><th scope="row">' + esc(r.label) + '</th>' + r.values.map(function (v, i) {
          return '<td' + (C.featured === P[i].id ? ' class="is-featured"' : '') + '>' + cell(v) + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>';

    var tabs = '<div class="sm-tabs" role="tablist" aria-label="Choose a package to compare">' +
      P.map(function (p, i) {
        return '<button type="button" role="tab" id="tab-' + p.id + '" aria-controls="panel-' + p.id + '" aria-selected="' + (C.featured === p.id ? 'true' : 'false') + '" data-tab="' + p.id + '">' + esc(p.name) + '</button>';
      }).join('') + '</div>';
    var panels = P.map(function (p, i) {
      return '<div class="sm-panel" role="tabpanel" id="panel-' + p.id + '" aria-labelledby="tab-' + p.id + '"' + (C.featured === p.id ? '' : ' hidden') + '><ul>' +
        C.rows.map(function (r) {
          var v = r.values[i], off = (v === false || v == null);
          return '<li class="' + (off ? 'is-off' : '') + '"><span>' + esc(r.label) + '</span>' + cell(v) + '</li>';
        }).join('') + '</ul></div>';
    }).join('');

    cmp.innerHTML = table + '<div class="sm-mobile-cmp">' + tabs + panels + '</div>';

    var tabBtns = cmp.querySelectorAll('[role=tab]');
    function pick(id) {
      tabBtns.forEach(function (b) {
        var on = b.getAttribute('data-tab') === id;
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.tabIndex = on ? 0 : -1;
      });
      cmp.querySelectorAll('.sm-panel').forEach(function (pn) { pn.hidden = pn.id !== 'panel-' + id; });
    }
    tabBtns.forEach(function (b, i) {
      b.tabIndex = b.getAttribute('aria-selected') === 'true' ? 0 : -1;
      b.addEventListener('click', function () { pick(b.getAttribute('data-tab')); });
      b.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!n) return;
        var t = tabBtns[(i + n + tabBtns.length) % tabBtns.length];
        t.focus(); pick(t.getAttribute('data-tab')); e.preventDefault();
      });
    });
  }

  // ---- Add-ons ----------------------------------------------------------------
  var addHost = document.getElementById('sm-addons');
  if (addHost) addHost.innerHTML = C.addons.map(function (a) { return '<li>' + CHECK + '<span>' + esc(a) + '</span></li>'; }).join('');

  // ---- Sample content calendar -----------------------------------------------
  var calHost = document.getElementById('sm-cal-grid');
  if (calHost && C.calendar) {
    var cal = C.calendar, byDay = {};
    cal.posts.forEach(function (p) { byDay[p.day] = p; });
    var html = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(function (d) { return '<div class="sm-cal-dow" aria-hidden="true">' + d + '</div>'; }).join('');
    for (var b = 1; b < cal.startsOn; b++) html += '<div class="sm-cal-cell is-blank" aria-hidden="true"></div>';
    for (var d = 1; d <= cal.days; d++) {
      var p = byDay[d];
      html += p
        ? '<div class="sm-cal-cell has-post' + (p.reel ? ' is-reel' : '') + '"><span class="sm-cal-n">' + d + '</span><img src="' + IMG + esc(p.img) + '" alt="" width="120" height="120" loading="lazy" decoding="async" /><span class="sm-cal-t">' + esc(p.type) + '</span></div>'
        : '<div class="sm-cal-cell"><span class="sm-cal-n">' + d + '</span></div>';
    }
    calHost.innerHTML = html;
    var t = document.getElementById('sm-cal-title'); if (t) t.textContent = cal.title;
  }

  // ---- Tracking ----------------------------------------------------------------
  var utm = {};
  try {
    var qs = new URLSearchParams(location.search);
    ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) { if (qs.get(k)) utm[k] = qs.get(k); });
    if (Object.keys(utm).length) sessionStorage.setItem('fxUtm', JSON.stringify(utm));
    else utm = JSON.parse(sessionStorage.getItem('fxUtm') || '{}') || {};
  } catch (e) { utm = {}; }

  function track(name, extra) {
    try {
      if (typeof window.fxTrack !== 'function') return;
      var p = { page_path: location.pathname, package_name: NS, landing_utm_source: utm.utm_source || '(not set)' };
      if (utm.utm_medium) p.landing_utm_medium = utm.utm_medium;
      if (utm.utm_campaign) p.landing_utm_campaign = utm.utm_campaign;
      for (var k in extra) p[k] = extra[k];
      window.fxTrack(name, p);
    } catch (e) {}
  }

  document.addEventListener('click', function (ev) {
    try {
      var a = ev.target.closest && ev.target.closest('a[data-cta]');
      if (!a) return;
      var loc = a.getAttribute('data-cta');
      var pkg = a.getAttribute('data-package') || '';
      var isWa = /^https?:\/\/wa\.me\//.test(a.getAttribute('href') || '');
      var name = loc === 'package' ? 'social_package_cta_click'
        : loc === 'custom' ? 'social_custom_cta_click'
        : loc === 'consult' ? 'social_consult_cta_click'
        : isWa ? 'social_whatsapp_click' : null;
      if (!name) return;
      var p = { cta_location: loc, cta_label: (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60), cta_destination: isWa ? 'whatsapp' : 'internal', conversion_type: isWa ? 'enquiry_click' : 'navigation' };
      if (pkg) p.package_tier = pkg;
      track(name, p);
    } catch (e) {}
  }, true);

  document.addEventListener('toggle', function (ev) {
    try {
      var d = ev.target;
      if (!d || d.tagName !== 'DETAILS' || !d.closest('#faq')) return;
      var s = d.querySelector('summary');
      track('social_faq_interaction', { faq_question: ((s && s.textContent) || '').replace(/\s+/g, ' ').trim().slice(0, 80), faq_action: d.open ? 'open' : 'close' });
    } catch (e) {}
  }, true);

  track('social_package_view', { page_title: document.title });

  var work = document.getElementById('work');
  if (work && 'IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (es) {
      if (es.some(function (e) { return e.isIntersecting; })) { track('social_portfolio_view', { cta_location: 'work' }); seen.disconnect(); }
    }, { threshold: 0.2 });
    seen.observe(work);
  }
})();
