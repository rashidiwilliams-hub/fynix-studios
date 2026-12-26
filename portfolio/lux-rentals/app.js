// ===========================================================
// Lux Rentals — shared app shell, theme, and utility helpers.
// Loaded on every page after data.js. Pure vanilla JS, no build step.
// ===========================================================

const LS_THEME = 'luxrentals_theme';
const LS_LAST_VEHICLE = 'luxrentals_last_vehicle';
const LS_SETTINGS = 'luxrentals_settings';

const STUDIO_CONTACT = { phone: '+592 713 5786', email: 'hello@luxrentals.com' };

/* ---------- Theme ---------- */
function applyTheme(mode) {
  document.documentElement.setAttribute('data-theme', mode);
  const btn = document.getElementById('themeToggleBtn');
  if (btn) btn.innerHTML = mode === 'dark' ? ICONS.moon : ICONS.sun;
}
function initTheme() {
  const saved = localStorage.getItem(LS_THEME) || 'dark';
  applyTheme(saved);
  const btn = document.getElementById('themeToggleBtn');
  if (btn) {
    btn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      localStorage.setItem(LS_THEME, next);
      applyTheme(next);
    });
  }
}

/* ---------- Formatting helpers ---------- */
function money(n) {
  return 'GYD ' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function moneyShort(n) {
  return 'GYD ' + Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
}
function numFmt(n) { return Number(n || 0).toLocaleString('en-US'); }
function slugifyBadge(s) { return String(s).toLowerCase().replace(/[^a-z0-9]/g, ''); }
function initials(name) {
  return String(name).split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase();
}
function getParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}
function getVehicle(slug) {
  return FLEET.find(v => v.slug === slug) || null;
}

/* ---------- Icon set (inline SVG strings, stroke=currentColor) ---------- */
const ICONS = {
  help: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.3a2.6 2.6 0 0 1 5 .8c0 1.7-2.5 2.2-2.5 3.9M12 17v.1"/></svg>',
  panel: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16M13.5 9.5 16 12l-2.5 2.5"/></svg>',
  legal: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/></svg>',
  chevron: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
  next: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
  arrow: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg>',
  check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  eye: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12S6 5.5 12 5.5 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="2.800"/></svg>',
  plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  calendar: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"><rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 3v4M16 3v4"/></svg>',
  card: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"><rect x="2.500" y="5" width="19" height="14" rx="3"/><path d="M2.500 10h19M6.500 15h4"/></svg>',
  sun: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2.5M12 19v2.5M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2.5 12H5M19 12h2.5M4.2 19.8L6 18M18 6l1.8-1.8"/></svg>',
  moon: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>',
  bell: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>',
  menu: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
  dashboard: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
  car: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13l1.6-4.8A2 2 0 0 1 6.5 7h11a2 2 0 0 1 1.9 1.2L21 13"/><rect x="2.5" y="13" width="19" height="6" rx="1.8"/><circle cx="7" cy="19.5" r="1.6"/><circle cx="17" cy="19.5" r="1.6"/></svg>',
  fleet: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 17l1.4-4.5A2 2 0 0 1 5.3 11h5.4a2 2 0 0 1 1.9 1.5L14 17"/><rect x="1.5" y="17" width="13" height="4" rx="1.2"/><circle cx="5" cy="21" r="1.2"/><circle cx="11" cy="21" r="1.2"/><path d="M14 14h5.2a2 2 0 0 1 1.9 1.4L22 19v2h-3"/><circle cx="18" cy="21" r="1.2"/></svg>',
  users: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M2.5 20c0-3.4 2.9-6 6.5-6s6.5 2.6 6.5 6"/><circle cx="17.5" cy="9" r="2.6"/><path d="M15.8 14.3c2.9.4 5.2 2.6 5.2 5.7"/></svg>',
  financials: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l5-5 4 3 7-8"/><path d="M14 7h5v5"/></svg>',
  damage: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 2 20h20L12 2Z"/><path d="M12 9v5M12 17.2v.1"/></svg>',
  wrench: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.700 6.300a1 1 0 0 0 0 1.400l1.600 1.600a1 1 0 0 0 1.400 0l3.770-3.770a6 6 0 0 1-7.940 7.940l-6.910 6.910a2.120 2.120 0 0 1-3-3l6.910-6.910a6 6 0 0 1 7.940-7.940z"/></svg>',
  settings: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 13.5a7.5 7.5 0 0 0 0-3l1.9-1.4-2-3.4-2.2.8a7.6 7.6 0 0 0-2.6-1.5L14 2.5h-4l-.5 2.5a7.6 7.6 0 0 0-2.6 1.5l-2.2-.8-2 3.4L4.6 10.5a7.5 7.5 0 0 0 0 3L2.7 15l2 3.4 2.2-.8c.76.66 1.64 1.17 2.6 1.5l.5 2.4h4l.5-2.5a7.6 7.6 0 0 0 2.6-1.5l2.2.8 2-3.4-1.9-1.4Z"/></svg>',
  logout: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></svg>',
  user: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c0-4.1 3.4-7 7.5-7s7.5 2.9 7.5 7"/></svg>',
  phone: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5c0 8.3 6.7 15 15 15l3-4-6-3-1.5 2A12 12 0 0 1 8.5 9.5L10.5 8 7.5 2 4 5Z"/></svg>',
  mail: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="M3 6l9 7 9-7"/></svg>',
  pin: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s7-6.3 7-11.5a7 7 0 1 0-14 0C5 14.7 12 21 12 21Z"/><circle cx="12" cy="9.4" r="2.4" fill="currentColor" stroke="none"/></svg>',
  search: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
  info: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7.5v.1"/></svg>'
};

/* ---------- Wordmark (drawn, so it follows the theme) ---------- */
const WORDMARK = `<svg viewBox="0 0 218 14" width="218" height="14" fill="none" stroke="currentColor" stroke-linejoin="round" role="img" aria-label="Lux Rentals">
  <g stroke-width="3.2"><path d="M1.6 0V12.4H14"/><path d="M20.6 0V7Q20.6 12.4 26 12.4H29Q34.4 12.4 34.4 7V0"/><path d="M41.5.4 57 13.6"/><path d="M57 .4 41.5 13.6" stroke="var(--accent)"/></g>
  <g stroke-width="1.7"><path d="M71 14V.9H79.6a3.75 3.75 0 0 1 0 7.5H71M78.4 8.4 83.6 14"/><path d="M91 .9H103M91 7H103M91 13.1H103"/><path d="M111 14V1.2L122.6 12.8V0"/><path d="M130 .9H144M137 .9V14"/><path d="M149.6 14 156.8.9 164 14"/><path d="M172 0V13.1H183"/><path d="M202 .9H193.4a3 3 0 0 0 0 6.1H199a3 3 0 0 1 0 6.1H190"/></g>
</svg>`;

/* ---------- Navigation ---------- */
const LS_RAIL = 'luxrentals_rail';
const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', title: 'Operations Dashboard', href: 'index.html', icon: ICONS.dashboard },
  { key: 'rental-overview', label: 'Rental Overview', hrefFn: () => `rental-overview.html?id=${encodeURIComponent(localStorage.getItem(LS_LAST_VEHICLE) || FLEET[0].slug)}`, icon: ICONS.car },
  { key: 'fleet-management', label: 'Fleet Management', href: 'fleet-management.html', icon: ICONS.fleet },
  { key: 'customer-profiles', label: 'Customer Profiles', href: 'customer-profiles.html', icon: ICONS.users },
  { key: 'financials', label: 'Financials', href: 'financials.html', icon: ICONS.financials },
  { key: 'damage-reports', label: 'Damage Reports', href: 'damage-reports.html', icon: ICONS.damage },
  { key: 'maintenance-reports', label: 'Maintenance Reports', href: 'maintenance-reports.html', icon: ICONS.wrench },
  { key: 'settings', label: 'Settings', href: 'settings.html', icon: ICONS.settings }
];

const INFO_PANELS = {
  about: {
    title: 'About Lux Rentals',
    body: `<p>Lux Rentals is the internal fleet-operations console used by Lux Rentals staff to track vehicles, renters, financials, and maintenance across the whole fleet.</p>
    <p>Built and maintained as part of the Fynix Studios portfolio, a design &amp; engineering studio crafting bespoke digital products.</p>`
  },
  policy: {
    title: 'Rental Policy',
    body: `<ul>
      <li>Renters must present a valid driver's license and hold full insurance coverage or purchase Lux Rentals coverage at checkout.</li>
      <li>Vehicles are inspected against the 11-point Parts Overview before and after every rental; new damage is logged to Damage Reports.</li>
      <li>Late returns are billed at 1.5x the daily rate per additional day, starting one hour after the scheduled return time.</li>
      <li>A refundable security hold is authorized at pickup and released within 5 business days of a clean return.</li>
    </ul>`
  },
  legal: {
    title: 'Legal Information',
    body: `<p>Lux Rentals is a fictional operations demo built by Fynix Studios to showcase dashboard-grade product design. No real rental transactions occur here.</p>
    <p>Studio contact: ${STUDIO_CONTACT.phone} &middot; ${STUDIO_CONTACT.email}</p>`
  }
};

const NOTIFICATIONS = [
  ['Blaze Sport Sedan return is due in 2 days.', '2h ago'],
  ['New damage report filed on Glacier Overland SUV.', '1d ago'],
  ['Halcyon Sport Coupe maintenance is in progress.', '2d ago'],
  ['Priya Nair cleared an Ember Coupe rental.', '3d ago']
];

function escapeHTML(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* opts: { title, crumbs: [[label, href], ...] } */
function renderChrome(activeKey, subtitle, opts) {
  opts = opts || {};
  const sidebarMount = document.getElementById('sidebarMount');
  const topbarMount = document.getElementById('topbarMount');
  if (!sidebarMount) return;
  const current = NAV_ITEMS.find(n => n.key === activeKey);
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(LS_SETTINGS) || '{}'); } catch (e) {}
  const userName = saved.name || 'Ops Console';
  const userRole = saved.role || 'Fleet Manager';

  const link = item => `<a class="side-link${item.key === activeKey ? ' active' : ''}" href="${item.hrefFn ? item.hrefFn() : item.href}" data-tip="${item.label}" aria-label="${item.label}"${item.key === activeKey ? ' aria-current="page"' : ''}>${item.icon}<span>${item.label}</span></a>`;
  sidebarMount.innerHTML = `
    <a class="rail-brand wordmark" href="index.html" aria-label="Lux Rentals dashboard">${WORDMARK}</a>
    <nav class="side-nav" aria-label="Operations">${NAV_ITEMS.filter(n => n.key !== 'settings').map(link).join('')}</nav>
    <div class="rail-foot">
      <button class="side-link" data-info="policy" data-tip="Rental Policy" aria-label="Rental Policy">${ICONS.help}<span>Rental Policy</span></button>
      ${link(current && current.key === 'settings' ? current : NAV_ITEMS[NAV_ITEMS.length - 1])}
      <div class="rail-rule"></div>
      <button class="side-link" id="logoutBtn" data-tip="Log Out" aria-label="Log Out">${ICONS.logout}<span>Log Out</span></button>
      <button class="side-link" id="railToggle" data-tip="Expand menu" aria-label="Expand or collapse menu">${ICONS.panel}<span>Collapse menu</span></button>
    </div>`;

  const scrim = document.createElement('div');
  scrim.className = 'sidebar-scrim';
  scrim.id = 'sidebarScrim';
  document.body.appendChild(scrim);

  const count = s => FLEET.filter(v => v.status === s).length;
  const fact = (icon, label, value, opt) => `<span class="fact${opt ? ' opt' : ''}">${icon}${label}: <b>${value}</b></span>`;
  topbarMount.innerHTML = `
    <button class="icon-btn hamburger-btn" id="hamburgerBtn" aria-label="Open menu">${ICONS.menu}</button>
    <a class="wordmark" href="index.html" aria-label="Lux Rentals dashboard">${WORDMARK}</a>
    <div class="fact-pills">
      ${fact(ICONS.car, 'Available', count('Available') + '/' + FLEET.length)}
      ${fact(ICONS.fleet, 'On rental', count('Rented') + '/' + FLEET.length)}
      ${fact(ICONS.wrench, 'Workshop', count('Maintenance'))}
      ${fact(ICONS.financials, 'Utilisation', Math.round(count('Rented') / FLEET.length * 100) + '%', true)}
    </div>
    <div class="topbar-actions">
      <button class="search-open" id="searchOpen" aria-label="Search vehicles, customers and pages">${ICONS.search}<span>Search vehicles, customers…</span><kbd>${/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl'} K</kbd></button>
      <button class="icon-btn" id="themeToggleBtn" aria-label="Toggle theme"></button>
      <div class="topbar-anchor">
        <button class="icon-btn" id="notifBtn" aria-label="Notifications" aria-expanded="false">${ICONS.bell}<span class="count">${NOTIFICATIONS.length}</span></button>
        <div class="popover" id="notifPopover" hidden>
          <div class="popover-head">Notifications</div>
          ${NOTIFICATIONS.map(n => `<div class="notif-item"><div class="notif-dot"></div><div class="notif-body"><p>${n[0]}</p><span>${n[1]}</span></div></div>`).join('')}
        </div>
      </div>
      <div class="topbar-anchor">
        <button class="user-btn" id="userBtn" aria-label="Account menu" aria-expanded="false"><span class="face">${escapeHTML(initials(userName))}</span><span><b>${escapeHTML(userName)}</b><small>${escapeHTML(userRole)}</small></span>${ICONS.chevron}</button>
        <div class="popover" id="userPopover" hidden>
          <div class="popover-head">${escapeHTML(userName)}</div>
          <div class="popover-meta"><span>${ICONS.phone}${STUDIO_CONTACT.phone}</span><span>${ICONS.mail}${STUDIO_CONTACT.email}</span></div>
          <button class="menu-item" data-info="about">${ICONS.info}About</button>
          <button class="menu-item" data-info="policy">${ICONS.help}Rental Policy</button>
          <button class="menu-item" data-info="legal">${ICONS.legal}Legal Information</button>
          <button class="menu-item out" data-logout>${ICONS.logout}Log Out</button>
        </div>
      </div>
    </div>`;

  const crumbs = opts.crumbs ? `<nav class="crumbs" aria-label="Breadcrumb">${opts.crumbs.map(c => `<a href="${c[1]}">${c[0]}</a>${ICONS.next}`).join('')}<b id="crumbCurrent"></b></nav>` : '';
  document.querySelector('main').insertAdjacentHTML('afterbegin', `
    <div class="page-head">
      <div>${crumbs}<h1 id="pageTitle">${opts.title || (current && (current.title || current.label)) || 'Lux Rentals'}</h1><p id="topbarSubtitle">${subtitle || ''}</p></div>
      <div class="page-actions" id="pageActions"></div>
    </div>`);

  // Mobile menu
  const sidebar = document.querySelector('.sidebar');
  const closeSidebar = () => { sidebar.classList.remove('open'); scrim.classList.remove('show'); };
  document.getElementById('hamburgerBtn').addEventListener('click', () => { sidebar.classList.add('open'); scrim.classList.add('show'); });
  scrim.addEventListener('click', closeSidebar);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSidebar(); });

  // Expand / collapse the rail (remembered)
  document.getElementById('railToggle').addEventListener('click', () => {
    const open = document.documentElement.getAttribute('data-rail') !== 'open';
    document.documentElement.classList.add('rail-anim');
    document.documentElement.setAttribute('data-rail', open ? 'open' : 'closed');
    localStorage.setItem(LS_RAIL, open ? 'open' : 'closed');
    hideTip();
  });

  // Labels beside the collapsed rail
  const tip = document.createElement('div');
  tip.className = 'rail-tip';
  tip.hidden = true;
  tip.setAttribute('aria-hidden', 'true');
  document.body.appendChild(tip);
  function hideTip() { tip.hidden = true; }
  sidebarMount.querySelectorAll('[data-tip]').forEach(el => {
    const show = () => {
      if (document.documentElement.getAttribute('data-rail') === 'open') return;
      const r = el.getBoundingClientRect();
      tip.textContent = el.dataset.tip;
      tip.style.left = (r.right + 18) + 'px';
      tip.style.top = (r.top + r.height / 2) + 'px';
      tip.hidden = false;
    };
    el.addEventListener('mouseenter', show);
    el.addEventListener('focus', () => { if (el.matches(':focus-visible')) show(); });
    el.addEventListener('mouseleave', hideTip);
    el.addEventListener('blur', hideTip);
  });

  // Popovers
  [['notifBtn', 'notifPopover'], ['userBtn', 'userPopover']].forEach(([b, p]) => {
    const btn = document.getElementById(b), pop = document.getElementById(p);
    const set = open => { pop.hidden = !open; btn.setAttribute('aria-expanded', String(open)); };
    btn.addEventListener('click', () => set(pop.hidden));
    document.addEventListener('click', e => { if (!pop.hidden && !btn.contains(e.target) && (!pop.contains(e.target) || e.target.closest('.menu-item'))) set(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) { set(false); btn.focus(); } });
  });

  document.querySelectorAll('[data-info]').forEach(btn => btn.addEventListener('click', () => { closeSidebar(); openInfoModal(btn.getAttribute('data-info')); }));
  document.querySelectorAll('#logoutBtn, [data-logout]').forEach(b => b.addEventListener('click', () => showToast('Signed out (demo). Session unchanged.')));

  document.getElementById('searchOpen').addEventListener('click', openSearch);
  document.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); } });

  initTheme();
}

/* ---------- Generic modal system ---------- */
function ensureModalRoot() {
  let root = document.getElementById('modalRoot');
  if (!root) {
    root = document.createElement('div');
    root.id = 'modalRoot';
    document.body.appendChild(root);
  }
  return root;
}
function mountOverlay(html, onOpen) {
  const root = ensureModalRoot();
  const opener = document.activeElement;
  root.innerHTML = html;
  const overlay = document.getElementById('modalOverlay');
  const keys = e => {
    if (!overlay.isConnected) return document.removeEventListener('keydown', keys);
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const f = [...overlay.querySelectorAll('button, input, select, a[href]')];
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };
  function close() {
    overlay.remove();
    document.removeEventListener('keydown', keys);
    if (opener && opener.focus) opener.focus({ preventScroll: true });
  }
  overlay.addEventListener('mousedown', e => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', keys);
  if (onOpen) onOpen(overlay, close);
}
function openModal(title, bodyHTML, onOpen) {
  mountOverlay(`
    <div class="modal-overlay" id="modalOverlay">
      <div class="modal-box" role="dialog" aria-modal="true" aria-label="${title}">
        <div class="modal-head"><h2>${title}</h2><button class="modal-close" id="modalCloseBtn" aria-label="Close">✕</button></div>
        <div class="modal-body">${bodyHTML}</div>
      </div>
    </div>`, (overlay, close) => {
    document.getElementById('modalCloseBtn').addEventListener('click', close);
    (overlay.querySelector('input, select') || document.getElementById('modalCloseBtn')).focus();
    if (onOpen) onOpen(overlay, close);
  });
}
function openInfoModal(key) {
  const panel = INFO_PANELS[key];
  if (panel) openModal(panel.title, panel.body);
}

/* ---------- Search across the console (button or Cmd/Ctrl + K) ---------- */
function openSearch() {
  const index = [
    ...FLEET.map(v => ({ t: v.name, s: `${v.plate} · ${v.category} · ${v.status}`, img: v.images[0], href: `rental-overview.html?id=${v.slug}` })),
    ...CUSTOMERS.map(c => ({ t: c.name, s: c.email, img: c.avatar, href: `customer-profiles.html?q=${encodeURIComponent(c.name)}` })),
    ...NAV_ITEMS.map(n => ({ t: n.label, s: 'Page', icon: n.icon, href: n.hrefFn ? n.hrefFn() : n.href }))
  ];
  mountOverlay(`
    <div class="modal-overlay palette" id="modalOverlay">
      <div class="modal-box" role="dialog" aria-modal="true" aria-label="Search">
        <div class="search-box">${ICONS.search}<input id="paletteInput" type="text" autocomplete="off" placeholder="Search vehicles, customers and pages" aria-label="Search" aria-controls="paletteResults"></div>
        <div class="palette-results" id="paletteResults" role="listbox"></div>
      </div>
    </div>`, () => {
    const input = document.getElementById('paletteInput');
    const box = document.getElementById('paletteResults');
    let sel = 0;
    const mark = n => {
      const items = [...box.querySelectorAll('.palette-item')];
      if (!items.length) return;
      sel = (n + items.length) % items.length;
      items.forEach((it, i) => it.setAttribute('aria-selected', String(i === sel)));
      items[sel].scrollIntoView({ block: 'nearest' });
    };
    const draw = () => {
      const q = input.value.trim().toLowerCase();
      const hits = index.filter(i => (i.t + ' ' + i.s).toLowerCase().includes(q)).slice(0, q ? 20 : 6);
      box.innerHTML = hits.length ? hits.map(i => `<a class="palette-item" role="option" href="${i.href}">${i.img ? `<img src="${i.img}" alt="">` : `<span class="ic">${i.icon}</span>`}<div>${i.t}<small>${i.s}</small></div></a>`).join('') : `<div class="palette-none">Nothing matches that search.</div>`;
      mark(0);
    };
    input.addEventListener('input', draw);
    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); mark(sel + 1); }
      if (e.key === 'ArrowUp') { e.preventDefault(); mark(sel - 1); }
      if (e.key === 'Enter') { const a = box.querySelector('[aria-selected="true"]'); if (a) a.click(); }
    });
    draw();
    input.focus();
  });
}

/* ---------- Filter chips ---------- */
function setupChips(id, onChange) {
  const chips = document.querySelectorAll(`#${id} .chip`);
  chips.forEach(chip => {
    chip.setAttribute('aria-pressed', String(chip.classList.contains('active')));
    chip.addEventListener('click', () => {
      chips.forEach(c => { c.classList.toggle('active', c === chip); c.setAttribute('aria-pressed', String(c === chip)); });
      onChange();
    });
  });
}
function chipsHTML(options, countFn) {
  return options.map((o, i) => `<button class="chip${i ? '' : ' active'}" data-status="${o}">${o} <i>${countFn(o)}</i></button>`).join('');
}
function activeChip(id) { return document.querySelector(`#${id} .chip.active`).getAttribute('data-status'); }

function statCard(icon, label, value, sub) {
  const v = String(value).replace(/^GYD\s*/, '<small>GYD</small>');
  return `<div class="stat-card"><div class="stat-label">${icon}${label}</div><div class="stat-value">${v}</div><div class="stat-sub">${sub}</div></div>`;
}
function avatarHTML(src, name) {
  return `<img class="avatar-img" src="${src}" alt="" loading="lazy" decoding="async" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'avatar-fallback',textContent:initials('${name}')}))">`;
}

/* ---------- Charts ---------- */
function niceMax(n) {
  const p = Math.pow(10, Math.floor(Math.log10(n)));
  return [1, 1.2, 1.6, 2, 2.4, 3, 4, 5, 6, 8, 10].map(m => m * p).find(m => m >= n);
}
function axisHTML(max) {
  return `<div class="cyl-axis" aria-hidden="true">${[4, 3, 2, 1, 0].map(i => `<span>${max * i / 4 >= 1000 ? +(max * i / 4000).toFixed(1) + 'k' : max * i / 4}</span>`).join('')}</div>`;
}
/* Quarter revenue per vehicle. Every cylinder links to its vehicle. */
function cylinderChart(el, vehicles) {
  const max = niceMax(Math.max(...vehicles.map(v => v.revenue.quarterRevenue)));
  el.className = 'cyl-chart';
  el.innerHTML = axisHTML(max) + `<div class="cyl-bars">${vehicles.map((v, i) => `
    <a class="cyl" data-i="${i}" href="rental-overview.html?id=${v.slug}" aria-label="${v.name}, ${moneyShort(v.revenue.quarterRevenue)} this quarter">
      <span class="cyl-tube"><span class="cyl-fill" style="display:block;height:${(v.revenue.quarterRevenue / max * 100).toFixed(1)}%"></span></span>
      <span class="lg">${v.name.split(' ')[0]}</span><span class="sm">${v.plate.slice(-4)}</span>
    </a>`).join('')}</div><div class="chart-tip" hidden></div>`;
  const tip = el.querySelector('.chart-tip');
  const bars = [...el.querySelectorAll('.cyl')];
  const show = bar => {
    const v = vehicles[bar.dataset.i];
    bars.forEach(b => b.classList.toggle('on', b === bar));
    tip.innerHTML = `<b>${v.name}</b><br>Revenue: <b>${moneyShort(v.revenue.quarterRevenue)}</b><br>Service cost: <b>${moneyShort(v.revenue.maintenanceCost)}</b>`;
    tip.hidden = false;
    const box = el.getBoundingClientRect(), f = bar.querySelector('.cyl-fill').getBoundingClientRect(), half = tip.offsetWidth / 2;
    tip.style.left = Math.min(Math.max(f.left + f.width / 2 - box.left, half), box.width - half) + 'px';
    tip.style.top = Math.max(f.top - box.top - 8, tip.offsetHeight) + 'px';
  };
  const hide = () => { tip.hidden = true; bars.forEach(b => b.classList.remove('on')); };
  bars.forEach(b => { b.addEventListener('mouseenter', () => show(b)); b.addEventListener('focus', () => show(b)); b.addEventListener('blur', hide); });
  el.querySelector('.cyl-bars').addEventListener('mouseleave', hide);
}

/* All rentals on record, newest first. Dates in data.js are M.D.YY. */
function allRentals() {
  return FLEET.flatMap(v => v.priorRentals.map(r => {
    const [m, d, y] = r.returnDate.split('.').map(Number);
    return { ...r, vehicle: v, date: new Date(2000 + y, m - 1, d) };
  })).sort((a, b) => b.date - a.date);
}
const fmtDate = (d, year) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(year ? { year: 'numeric' } : {}) });

/* Rental income by week of return */
function incomeChart(el) {
  const rentals = allRentals(), week = 6048e5;
  const start = rentals[rentals.length - 1].date.getTime();
  const pts = Array.from({ length: Math.floor((rentals[0].date - start) / week + 1e-6) + 1 }, (_, i) => ({ from: new Date(start + i * week), sum: 0, n: 0 }));
  rentals.forEach(r => { const p = pts[Math.floor((r.date - start) / week + 1e-6)]; p.sum += r.amount; p.n++; });
  const max = niceMax(Math.max(...pts.map(p => p.sum)));
  const x = i => i / (pts.length - 1) * 100, y = v => 100 - v / max * 100;
  const line = pts.map((p, i) => `${x(i).toFixed(2)},${y(p.sum).toFixed(2)}`).join(' L');
  const months = [];
  pts.forEach((p, i) => { const m = p.from.toLocaleDateString('en-US', { month: 'short' }); if (p.from.getDate() <= 7 && i < pts.length - 1) months.push([m, x(i)]); });
  el.className = 'area-chart';
  el.innerHTML = axisHTML(max) + `<div class="area-plot" role="img" aria-label="Rental income by week, highest week ${moneyShort(Math.max(...pts.map(p => p.sum)))}">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--accent-deep)" stop-opacity=".85"/><stop offset="1" stop-color="var(--accent-deep)" stop-opacity=".12"/></linearGradient></defs>
      <path d="M0,100 L${line} L100,100Z" fill="url(#areaFill)"/><path d="M${line}" fill="none" stroke="var(--accent)" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>
      <div class="cursor" hidden></div><div class="chart-tip" hidden></div></div>
    <div class="area-x" aria-hidden="true">${months.map(m => `<span style="left:${m[1].toFixed(1)}%">${m[0]}</span>`).join('')}</div>`;
  const plot = el.querySelector('.area-plot'), tip = el.querySelector('.chart-tip'), cur = el.querySelector('.cursor');
  plot.addEventListener('pointermove', e => {
    const r = plot.getBoundingClientRect();
    const i = Math.min(pts.length - 1, Math.max(0, Math.round((e.clientX - r.left) / r.width * (pts.length - 1)))), p = pts[i];
    tip.innerHTML = `Week of <b>${fmtDate(p.from)}</b><br>Income: <b>${moneyShort(p.sum)}</b><br>Returns: <b>${p.n}</b>`;
    tip.hidden = cur.hidden = false;
    const px = x(i) / 100 * r.width, half = tip.offsetWidth / 2;
    cur.style.left = px + 'px';
    tip.style.left = Math.min(Math.max(px, half), r.width - half) + 'px';
    tip.style.top = Math.max(y(p.sum) / 100 * r.height - 8, tip.offsetHeight) + 'px';
  });
  plot.addEventListener('pointerleave', () => { tip.hidden = cur.hidden = true; });
}

/* Dial: value out of total */
function dialSVG(value, total, label) {
  const pol = (deg, r) => { const a = (deg - 90) * Math.PI / 180; return [70 + r * Math.cos(a), 66 + r * Math.sin(a)].map(n => n.toFixed(1)).join(' '); };
  const ang = -120 + 240 * value / total;
  const arc = (a, b) => `M${pol(a, 52)}A52 52 0 ${b - a > 180 ? 1 : 0} 1 ${pol(b, 52)}`;
  const ticks = Array.from({ length: total + 1 }, (_, i) => { const a = -120 + 240 * i / total; return `<path d="M${pol(a, 43)}L${pol(a, 39)}"/>`; }).join('');
  return `<svg viewBox="0 0 140 124" role="img" aria-label="${value} of ${total} ${label}"><defs><linearGradient id="dialG"><stop stop-color="var(--accent-deep)"/><stop offset="1" stop-color="var(--accent)"/></linearGradient></defs>
    <path d="${arc(-120, 120)}" fill="none" stroke="var(--inset-hi)" stroke-width="8" stroke-linecap="round"/>
    ${value ? `<path d="${arc(-120, ang)}" fill="none" stroke="url(#dialG)" stroke-width="8" stroke-linecap="round"/>` : ''}
    <g stroke="var(--text-faint)" stroke-width="1.2">${ticks}</g>
    <path d="M${pol(ang, 33)}L${pol(ang + 90, 3.6)}L${pol(ang + 180, 6)}L${pol(ang - 90, 3.6)}Z" fill="var(--text)"/>
    <text x="70" y="106" text-anchor="middle" font-size="16" font-weight="600">${value}/${total}</text><text class="dim" x="70" y="120" text-anchor="middle" font-size="9.5">${label}</text></svg>`;
}
/* Liquid level: percentage */
function liquidSVG(pct, main, label) {
  const lvl = 116 - Math.min(100, pct) * 1.04;
  return `<svg viewBox="0 0 140 124" role="img" aria-label="${pct.toFixed(1)}% ${label}"><defs><clipPath id="liq"><circle cx="70" cy="62" r="50"/></clipPath></defs>
    <circle cx="70" cy="62" r="54" fill="none" stroke="var(--text-faint)" stroke-width="3" stroke-dasharray="1 3.2" opacity=".6"/><circle cx="70" cy="62" r="50" fill="var(--panel)"/>
    <g clip-path="url(#liq)"><path d="M10 ${lvl - 4}Q40 ${lvl - 14} 70 ${lvl - 3}T130 ${lvl - 6}V124H10Z" fill="var(--warning)" opacity=".4"/><path d="M10 ${lvl + 4}Q40 ${lvl + 12} 70 ${lvl + 2}T130 ${lvl - 2}V124H10Z" fill="var(--warning)"/></g>
    <text x="70" y="54" text-anchor="middle" font-size="16" font-weight="600">${main}</text><text class="dim" x="70" y="69" text-anchor="middle" font-size="9.5">${label}</text></svg>`;
}

/* ---------- Toasts ---------- */
function showToast(message) {
  let stack = document.getElementById('toastStack');
  if (!stack) {
    stack = document.createElement('div');
    stack.className = 'toast-stack';
    stack.id = 'toastStack';
    document.body.appendChild(stack);
  }
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  stack.appendChild(toast);
  setTimeout(() => {
    toast.style.transition = 'opacity .25s ease';
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 260);
  }, 3200);
}

/* ---------- New Rental modal (shared across pages) ---------- */
function openNewRentalModal(prefillSlug) {
  const options = FLEET.map(v => `<option value="${v.slug}" ${v.slug === prefillSlug ? 'selected' : ''}>${v.name}, ${money(v.dailyRate)}/day</option>`).join('');
  const body = `
    <p class="hint">Create a new rental agreement. This is a demo form, so no data leaves your browser.</p>
    <form id="newRentalForm">
      <div class="field">
        <label for="nrVehicle">Vehicle</label>
        <select id="nrVehicle">${options}</select>
      </div>
      <div class="field">
        <label for="nrCustomer">Customer name</label>
        <input id="nrCustomer" type="text" placeholder="e.g. Daniel Cross" required>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="nrPhone">Phone</label>
          <input id="nrPhone" type="tel" placeholder="${STUDIO_CONTACT.phone}">
        </div>
        <div class="field">
          <label for="nrEmail">Email</label>
          <input id="nrEmail" type="email" placeholder="name@email.com">
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="nrStart">Start date</label>
          <input id="nrStart" type="date" required>
        </div>
        <div class="field">
          <label for="nrDuration">Duration (days)</label>
          <input id="nrDuration" type="number" min="1" value="7" required>
        </div>
      </div>
      <button type="submit" class="btn btn-primary btn-block">Confirm Rental</button>
    </form>
  `;
  openModal('New Rental', body, (overlay, close) => {
    const form = document.getElementById('newRentalForm');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const vehicle = getVehicle(document.getElementById('nrVehicle').value);
      const customer = document.getElementById('nrCustomer').value || 'New Customer';
      close();
      showToast(`Rental created for ${customer}: ${vehicle ? vehicle.name : 'vehicle'} (demo).`);
    });
  });
}


