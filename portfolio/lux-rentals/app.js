// ===========================================================
// Lux Rentals — shared app shell and utility helpers.
// Loaded on every page after data.js. Pure vanilla JS, no build step.
// ===========================================================

const LS_LAST_VEHICLE = 'luxrentals_last_vehicle';
const LS_SETTINGS = 'luxrentals_settings';

const STUDIO_CONTACT = { phone: '+592 555 0100', email: 'hello@example.com' };

/* ---------- Formatting helpers ---------- */
function money(n) {
  return 'US$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function moneyShort(n) {
  return 'US$' + Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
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

/* ---------- Logo: black lettering on light, white lettering on the dark menu ---------- */
const logo = tone => `<img src="assets/images/logo-${tone}-text.webp?v=2" width="1040" height="119" alt="Lux Rentals">`;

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
    body: `<p>One place for bookings, cars, customers, damage and money. You enter something once and every page updates.</p>
    <table class="swap-table"><thead><tr><th>Before</th><th>Now</th></tr></thead><tbody>
      <tr><td>Bookings buried in WhatsApp</td><td>A message becomes a rental</td></tr>
      <tr><td>A spreadsheet of who has which car</td><td>Live status, no double bookings</td></tr>
      <tr><td>Chasing payments from memory</td><td>A list of who still owes</td></tr>
      <tr><td>Damage photos lost in a chat</td><td>Reports kept with the car</td></tr>
    </tbody></table>
    <p>Lux Rentals is a sample business. Fynix Studios built this demo to show what we can make for yours.</p>`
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
    body: `<p>Lux Rentals is a sample business in a demo built by Fynix Studios. No real rentals take place here.</p>
    <p>All data is sample data. Car names are used only to describe the cars pictured. Lux Rentals is not affiliated with, or endorsed by, any carmaker.</p>`
  }
};

function escapeHTML(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// 'Ops Console' was the old default, so a saved copy of it does not count as a name
const accountName = name => name && name !== 'Ops Console' ? name : USER.name;
const faceHTML = name => name === USER.name && USER.avatar ? `<img src="${USER.avatar}" alt="">` : escapeHTML(initials(name));

/* opts: { title, crumbs: [[label, href], ...] } */
function renderChrome(activeKey, subtitle, opts) {
  opts = opts || {};
  const sidebarMount = document.getElementById('sidebarMount');
  const topbarMount = document.getElementById('topbarMount');
  if (!sidebarMount) return;
  const current = NAV_ITEMS.find(n => n.key === activeKey);
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(LS_SETTINGS) || '{}'); } catch (e) {}
  const userName = accountName(saved.name);
  const userRole = saved.role || USER.role;
  const notes = notifications();

  const link = item => `<a class="side-link${item.key === activeKey ? ' active' : ''}" href="${item.hrefFn ? item.hrefFn() : item.href}" data-tip="${item.label}" aria-label="${item.label}"${item.key === activeKey ? ' aria-current="page"' : ''}>${item.icon}<span>${item.label}</span></a>`;
  sidebarMount.innerHTML = `
    <a class="rail-brand wordmark" href="index.html" aria-label="Lux Rentals dashboard">${logo('white')}</a>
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
    <a class="wordmark" href="index.html" aria-label="Lux Rentals dashboard">${logo('dark')}</a>
    ${opts.noFacts ? '' : `<div class="fact-pills">
      ${fact(ICONS.car, 'Available', count('Available') + '/' + FLEET.length)}
      ${fact(ICONS.fleet, 'On rental', count('Rented') + '/' + FLEET.length)}
      ${fact(ICONS.wrench, 'Workshop', count('Maintenance'))}
    </div>`}
    <div class="topbar-actions">
      <button class="search-open" id="searchOpen" aria-label="Search vehicles, customers and pages">${ICONS.search}<span>Search vehicles, customers…</span><kbd>${/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl'} K</kbd></button>
      <div class="topbar-anchor">
        <button class="icon-btn" id="notifBtn" aria-label="Notifications" aria-expanded="false">${ICONS.bell}${notes.length ? `<span class="count">${notes.length}</span>` : ''}</button>
        <div class="popover" id="notifPopover" hidden>
          <div class="popover-head">Notifications</div>
          ${notes.map(n => `<a class="notif-item" href="rental-overview.html?id=${n[2]}"><div class="notif-dot"></div><div class="notif-body"><p>${n[0]}</p><span>${n[1]}</span></div></a>`).join('')}
        </div>
      </div>
      <div class="topbar-anchor">
        <button class="user-btn" id="userBtn" aria-label="Account menu" aria-expanded="false"><span class="face">${faceHTML(userName)}</span><span><b>${escapeHTML(userName)}</b><small>${escapeHTML(userRole)}</small></span>${ICONS.chevron}</button>
        <div class="popover" id="userPopover" hidden>
          <div class="popover-head">${escapeHTML(userName)}</div>
          <div class="popover-meta"><span>${ICONS.phone}${STUDIO_CONTACT.phone}</span><span>${ICONS.mail}${STUDIO_CONTACT.email}</span></div>
          <button class="menu-item" data-info="about">${ICONS.info}About</button>
          <button class="menu-item" data-info="policy">${ICONS.help}Rental Policy</button>
          <button class="menu-item" data-info="legal">${ICONS.legal}Legal Information</button>
          <button class="menu-item" id="resetDemo">${ICONS.calendar}Reset demo data</button>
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

  document.querySelector('main').insertAdjacentHTML('beforeend', '<p class="sample-note">Sample data. Car names only describe the cars pictured. Not affiliated with any carmaker.</p>');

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
  document.querySelectorAll('#logoutBtn, [data-logout]').forEach(b => b.addEventListener('click', () => showToast('Log out is switched off in this demo.')));

  document.getElementById('resetDemo').addEventListener('click', () => { resetDemo(); reloadWith({ toast: 'Demo data is back to the start.' }); });

  document.getElementById('searchOpen').addEventListener('click', openSearch);
  document.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); } });

  // Runs after the page has drawn its own content
  setTimeout(showFlash, 0);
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
      const f = [...overlay.querySelectorAll('button, input:not(:disabled), select, textarea, a[href]')];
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
    ...FLEET.map(v => ({ t: v.name, s: `${v.plate} · ${v.color} ${v.category} · ${v.status}`, img: v.thumb, href: `rental-overview.html?id=${v.slug}` })),
    ...CUSTOMERS.map(c => ({ t: c.name, s: c.email || 'New customer', img: c.avatar, icon: ICONS.user, href: `customer-profiles.html?q=${encodeURIComponent(c.name)}` })),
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
/* A link can open a page already filtered: ?show=available */
function chipsHTML(options, countFn) {
  const asked = options.findIndex(o => o.toLowerCase() === (getParam('show') || '').toLowerCase()), on = Math.max(0, asked);
  return options.map((o, i) => `<button class="chip${i === on ? ' active' : ''}" data-status="${o}">${o} <i>${countFn(o)}</i></button>`).join('');
}
function activeChip(id) { return document.querySelector(`#${id} .chip.active`).getAttribute('data-status'); }

function statCard(icon, label, value, sub) {
  const v = String(value).replace(/^US\$/, '<small>US$</small>');
  return `<div class="stat-card"><div class="stat-label">${icon}${label}</div><div class="stat-value">${v}</div><div class="stat-sub">${sub}</div></div>`;
}
// The paint color, as a dot and a word
const paintHTML = v => `<span class="paint"><i style="background:${v.paint}"></i>${v.color}</span>`;

// The large lettering behind a car, such as "Bronco" for the Ford Bronco. Longer names are set smaller so they fit.
const ghostHTML = v => { const word = v.name.split(' ').pop(); return `<span class="ghost" style="--fit:${Math.min(1, 5.5 / word.length).toFixed(2)}" aria-hidden="true">${word}</span>`; };

function avatarHTML(src, name) {
  if (!src) return `<div class="avatar-fallback">${initials(name)}</div>`;
  return `<img class="avatar-img" src="${src}" alt="" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'avatar-fallback',textContent:initials('${name}')}))">`;
}

// Long lists show the newest rows and fold the rest away
function foldRows(rows, keep) {
  const rest = rows.slice(keep);
  return rows.slice(0, keep).join('') + (rest.length ? `<details class="older"><summary>Show ${rest.length} older</summary>${rest.join('')}</details>` : '');
}

/* ---------- Charts ---------- */
function niceMax(n) {
  const p = Math.pow(10, Math.floor(Math.log10(n)));
  return [1, 1.2, 1.6, 2, 2.4, 3, 4, 5, 6, 8, 10].map(m => m * p).find(m => m >= n);
}
/* Revenue ranking, highest first. Every row links to its vehicle and shows its value. */
function rankChart(el, vehicles) {
  const max = Math.max(...vehicles.map(v => v.revenue.period), 1);
  el.className = 'rank';
  el.innerHTML = vehicles.map(v => `
    <a href="rental-overview.html?id=${v.slug}"><span>${v.name}</span><i><i style="width:${(v.revenue.period / max * 100).toFixed(1)}%"></i></i><b>${moneyShort(v.revenue.period)}</b></a>`).join('');
}

const fmtDate = (d, year) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(year ? { year: 'numeric' } : {}) });

/* Revenue for the last twelve calendar months. Hover or tap a month for its value. */
function monthChart(el) {
  const months = monthlyRevenue(), last = months.length - 1, max = Math.max(...months.map(m => m.sum), 1);
  const short = n => 'US$' + (n >= 1000 ? (n / 1000).toFixed(1) + 'k' : Math.round(n));
  const name = m => m.from.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) + (m.partial ? ' so far' : '');
  // The scale runs to a round number, with a line at the half and at the top
  const step = [5000, 10000, 20000, 25000, 50000, 100000].find(s => s * 2 >= max) || Math.ceil(max / 2), scale = step * 2;
  el.className = 'months';
  el.innerHTML = `<div class="months-axis" aria-hidden="true"><span>US$${scale / 1000}k</span><span>${step / 1000}k</span><span>0</span></div>
    <div class="months-plot" aria-hidden="true">${months.map((m, i) => `
      <div class="month${i === last ? ' now' : ''}">${i === last ? `<b>${short(m.sum)}</b>` : ''}<div class="month-col"><i style="--h:${(m.sum / scale).toFixed(3)}"></i></div><span>${m.from.toLocaleDateString('en-US', { month: 'short' })}</span></div>`).join('')}<div class="chart-tip" hidden></div></div>
    <table class="sr-only"><caption>Revenue by month</caption><tbody>${months.map(m => `<tr><th scope="row">${name(m)}</th><td>${moneyShort(m.sum)}, ${plural(m.n, 'rental')}</td></tr>`).join('')}</tbody></table>`;
  const plot = el.querySelector('.months-plot'), tip = el.querySelector('.chart-tip'), cols = [...el.querySelectorAll('.month')];
  plot.addEventListener('pointermove', e => {
    const box = plot.getBoundingClientRect(), i = Math.min(last, Math.max(0, Math.floor((e.clientX - box.left) / box.width * cols.length))), m = months[i];
    cols.forEach((c, n) => c.classList.toggle('on', n === i));
    tip.innerHTML = `<b>${name(m)}</b><br>${moneyShort(m.sum)} from ${plural(m.n, 'rental')}`;
    tip.hidden = false;
    const half = tip.offsetWidth / 2, bar = cols[i].querySelector('i').getBoundingClientRect();
    tip.style.left = Math.min(Math.max((i + .5) / cols.length * box.width, half), box.width - half) + 'px';
    tip.style.top = bar.top - box.top + bar.height / 2 + tip.offsetHeight / 2 + 'px';
  });
  plot.addEventListener('pointerleave', () => { tip.hidden = true; cols.forEach(c => c.classList.remove('on')); });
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

/* ---------- New Rental (shared across pages) ---------- */
/* prefill: { slug, customer, days, fromRequest } */
function openNewRentalModal(prefill) {
  const pre = typeof prefill === 'string' ? { slug: prefill } : (prefill || {});
  const first = pre.slug || (FLEET.find(v => v.status === 'Available') || FLEET[0]).slug;
  const options = FLEET.map(v => `<option value="${v.slug}" ${v.slug === first ? 'selected' : ''}>${v.name}, ${v.status === 'Maintenance' ? 'in the workshop' : v.activeRental ? 'out with ' + v.activeRental.customerName : 'available'}</option>`).join('');
  const today = isoDay(TODAY);
  const body = `
    ${pre.fromRequest ? `<div class="wa-bubble in-form">${REQUEST.text}</div>` : ''}
    <p class="hint">Enter it once. The car, the customer and the money all update. This is a demo, so nothing leaves your browser.</p>
    <form id="newRentalForm">
      <div class="field">
        <label for="nrVehicle">Vehicle</label>
        <select id="nrVehicle">${options}</select>
      </div>
      <div class="field">
        <label for="nrCustomer">Customer name</label>
        <input id="nrCustomer" type="text" list="nrCustomers" maxlength="80" autocomplete="off" placeholder="e.g. Daniel Cross" value="${pre.customer || ''}" required>
        <datalist id="nrCustomers">${CUSTOMERS.map(c => `<option value="${c.name}"></option>`).join('')}</datalist>
        <small class="field-note" id="nrKnown" aria-live="polite"></small>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="nrPhone">Phone</label>
          <input id="nrPhone" type="tel" maxlength="40" autocomplete="off" placeholder="Optional">
        </div>
        <div class="field">
          <label for="nrEmail">Email</label>
          <input id="nrEmail" type="email" maxlength="80" autocomplete="off" placeholder="Optional">
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="nrStart">Start date</label>
          <input id="nrStart" type="date" min="${today}" value="${today}" required>
        </div>
        <div class="field">
          <label for="nrDuration">Duration (days)</label>
          <input id="nrDuration" type="number" min="1" max="90" step="1" value="${pre.days || 7}" required>
        </div>
      </div>
      <div class="booking-sum" id="nrSummary" aria-live="polite"></div>
      <button type="submit" class="btn btn-primary btn-block">Confirm Rental</button>
    </form>
  `;
  openModal('New Rental', body, (overlay, close) => {
    const el = id => document.getElementById(id);
    let filled = null;
    const read = () => ({ v: getVehicle(el('nrVehicle').value), start: el('nrStart').value ? fromISO(el('nrStart').value) : null, days: Math.floor(Number(el('nrDuration').value)) });
    function refresh() {
      const { v, start, days } = read();
      const box = el('nrSummary');
      const conflict = start && days > 0 ? bookingConflict(v, start, days) : '';
      box.classList.toggle('conflict', !!conflict);
      box.innerHTML = conflict ? `${ICONS.damage}<span>${conflict} Choose another car or date.</span>`
        : start && days > 0 ? `<span>${plural(days, 'day')} at ${money(v.dailyRate)}, back ${fmtDate(addDays(start, days))}</span><b>${money(v.dailyRate * days)}</b>` : '';
      return conflict;
    }
    function lookUp() {
      const c = customerByName(el('nrCustomer').value);
      el('nrKnown').textContent = c ? `Existing customer, ${plural(c.totalRentals, 'rental')} so far.` : '';
      if (c) { el('nrPhone').value = c.phone; el('nrEmail').value = c.email; } else if (filled) { el('nrPhone').value = ''; el('nrEmail').value = ''; }
      filled = c;
      ['nrPhone', 'nrEmail'].forEach(id => { el(id).readOnly = !!c; });
    }
    el('nrCustomer').addEventListener('input', lookUp);
    ['nrVehicle', 'nrStart', 'nrDuration'].forEach(id => el(id).addEventListener('input', refresh));
    lookUp(); refresh();
    el('newRentalForm').addEventListener('submit', e => {
      e.preventDefault();
      const name = el('nrCustomer');
      name.setCustomValidity(cleanText(name.value) ? '' : 'Enter the customer name.');
      if (!name.reportValidity()) { name.addEventListener('input', () => name.setCustomValidity(''), { once: true }); return; }
      if (refresh()) { el('nrVehicle').focus(); return; }
      const { v, start, days } = read();
      const result = createRental({ slug: v.slug, customer: name.value, phone: el('nrPhone').value, email: el('nrEmail').value, start, days, fromRequest: !!pre.fromRequest });
      close();
      reloadWith({ receipt: result });
    });
  });
}

/* ---------- After a change, redraw the page and say what happened ---------- */
const SS_FLASH = 'luxrentals_flash';
function reloadWith(flash) {
  try { sessionStorage.setItem(SS_FLASH, JSON.stringify(flash)); } catch (e) {}
  location.reload();
}
function showFlash() {
  let flash = null;
  try { flash = JSON.parse(sessionStorage.getItem(SS_FLASH)); sessionStorage.removeItem(SS_FLASH); } catch (e) {}
  if (!flash) return;
  if (flash.toast) showToast(flash.toast);
  if (flash.receipt) openReceipt(flash.receipt);
  if (flash.damage) openDamageReceipt(flash.damage);
  if (flash.updates) openUpdates(flash.updates.hint, flash.updates.rows.map(([icon, ...r]) => receiptRow(ICONS[icon], ...r)));
}
const receiptRow = (icon, title, text, href) => `<a class="receipt-row" href="${href}">${icon}<span><b>${title}</b><small>${text}</small></span>${ICONS.next}</a>`;
function openUpdates(hint, rows, reply) {
  openModal('Entered once, updated everywhere', `
    <p class="hint">${hint}</p>
    <div class="receipt">${rows.join('')}</div>
    ${reply ? `<div class="reply"><b>Reply ready to send</b><div class="wa-bubble" id="replyText">${reply}</div><button class="btn btn-ghost btn-sm" id="copyReply">Copy Reply</button></div>` : ''}
    <button class="btn btn-ghost btn-block" id="receiptClose">Keep Exploring</button>`, (overlay, close) => {
    document.getElementById('receiptClose').addEventListener('click', close);
    if (reply) document.getElementById('copyReply').addEventListener('click', async e => {
      const button = e.currentTarget;
      try { await navigator.clipboard.writeText(document.getElementById('replyText').textContent); button.textContent = 'Copied'; }
      catch (err) { getSelection().selectAllChildren(document.getElementById('replyText')); button.textContent = 'Selected, now copy it'; }
    });
    // A link to a section of the page already open would leave the receipt covering it
    overlay.querySelectorAll('.receipt-row').forEach(a => a.addEventListener('click', close));
  });
}
const availableText = (before, after) => before.available === after.available ? `${after.available} cars available today` : `Available cars: ${before.available} → ${after.available}`;
function openReceipt({ id, before, after }) {
  const r = RENTALS.find(x => x.id === id);
  if (!r) return;
  const v = r.vehicle, later = r.start > TODAY;
  openUpdates(`${r.customerName} has the ${v.name} for ${plural(r.days, 'day')}${later ? `, from ${fmtDate(r.start)}` : ''}. These records updated themselves:`, [
    receiptRow(ICONS.car, v.name, later ? `Booked from ${fmtDate(r.start)}, so nobody can double-book it` : `${before.status} → ${after.status}, due back ${fmtDate(r.end)}`, `rental-overview.html?id=${v.slug}`),
    receiptRow(ICONS.fleet, 'Fleet', availableText(before, after), 'fleet-management.html'),
    receiptRow(ICONS.users, r.customerName, before.isNew ? 'New customer profile created' : `Rentals: ${before.rentals} → ${after.rentals}`, `customer-profiles.html?q=${encodeURIComponent(r.customerName)}`),
    receiptRow(ICONS.financials, 'Financials', `Revenue: ${moneyShort(before.revenue)} → ${moneyShort(after.revenue)}`, 'financials.html')
  ], `Hi ${r.customerName.split(' ')[0]}, the ${v.name} is yours for ${plural(r.days, 'day')}, ${fmtDate(r.start)} to ${fmtDate(r.end)}. The total is ${moneyShort(r.amount)}. See you at pickup!`);
}
function openDamageReceipt({ id, slug, part, workshop, photoLost, before, after }) {
  const v = getVehicle(slug);
  if (!v) return;
  openUpdates(`${id} is filed against the ${v.name}.${photoLost ? ' The photo was too large to keep in this browser.' : ''} These records updated themselves:`, [
    receiptRow(ICONS.car, v.name, `${part} flagged${before.status !== after.status ? `, ${before.status} → In the workshop` : ''}`, `rental-overview.html?id=${slug}`),
    receiptRow(ICONS.damage, 'Damage reports', `${id} is open`, 'damage-reports.html'),
    ...(workshop ? [receiptRow(ICONS.wrench, 'Maintenance', 'Repair ticket opened', 'maintenance-reports.html'), receiptRow(ICONS.fleet, 'Fleet', availableText(before, after), 'fleet-management.html')] : []),
    receiptRow(ICONS.bell, 'Dashboard', 'Added to Needs Attention', 'index.html#alerts')
  ]);
}

/* ---------- Returned, paid, repaired (shared across pages) ---------- */
const payButton = r => rentalState(r) === 'Unpaid' ? `<button class="btn btn-ghost btn-sm pay" data-pay="${r.id}" aria-label="Mark ${money(r.amount)} from ${r.customerName} as paid">Mark Paid</button>` : '';
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pay]'), r = b && RENTALS.find(x => x.id === b.dataset.pay);
  if (!r) return;
  const owed = unpaidTotal();
  markPaid(r);
  reloadWith({ updates: { hint: `${r.customerName} paid ${money(r.amount)} for the ${r.vehicle.name}. These records updated themselves:`, rows: [
    ['users', r.customerName, 'Rental marked as paid', `customer-profiles.html?q=${encodeURIComponent(r.customerName)}`],
    ['financials', 'Financials', `Unpaid: ${moneyShort(owed)} → ${moneyShort(unpaidTotal())}`, 'financials.html'],
    ['dashboard', 'Dashboard', unpaidRentals().length ? `${plural(unpaidRentals().length, 'returned rental')} still unpaid` : 'Everyone has paid', 'index.html']
  ] } });
});
function returnCar(slug) {
  const v = getVehicle(slug), before = FLEET.filter(x => x.status === 'Available').length, r = returnRental(v.activeRental);
  reloadWith({ updates: { hint: `${r.customerName} returned the ${v.name}.${r.lateFee ? ` A late fee of ${money(r.lateFee)} was added.` : ''} These records updated themselves:`, rows: [
    ['car', v.name, `Rented → ${v.status}`, `rental-overview.html?id=${slug}`],
    ['fleet', 'Fleet', availableText({ available: before }, { available: FLEET.filter(x => x.status === 'Available').length }), 'fleet-management.html'],
    ['card', 'Payment', `${money(r.amount)} now shows as unpaid`, 'customer-profiles.html?show=unpaid']
  ] } });
}
function openRepairModal(slug) {
  const v = getVehicle(slug), ticket = MAINTENANCE_REPORTS.find(m => m.slug === slug && m.status === 'In Progress');
  openModal('Finish Repair', `
    <p class="hint">${v.name}${ticket ? `, ${ticket.serviceType}` : ''}. This closes the ticket and its damage reports, and the car can be rented again.</p>
    <form id="repairForm">
      <div class="field"><label for="rpCost">Final cost (US$)</label><input id="rpCost" type="number" inputmode="decimal" min="0" max="100000" step="0.01" value="${ticket && ticket.cost !== null ? ticket.cost : ''}" required></div>
      <button type="submit" class="btn btn-primary btn-block">Put Back in Service</button>
    </form>`, (overlay, close) => {
    document.getElementById('repairForm').addEventListener('submit', e => {
      e.preventDefault();
      const count = () => FLEET.filter(x => x.status === 'Available').length, spend = () => FLEET.reduce((s, x) => s + x.revenue.maintenanceCost, 0);
      const before = count(), spent = spend();
      finishRepair(slug, Number(document.getElementById('rpCost').value));
      close();
      reloadWith({ updates: { hint: `The ${v.name} is back in service. These records updated themselves:`, rows: [
        ['car', v.name, `Maintenance → ${v.status}`, `rental-overview.html?id=${slug}`],
        ['damage', 'Damage reports', 'Open reports for this car resolved', 'damage-reports.html'],
        ['fleet', 'Fleet', availableText({ available: before }, { available: count() }), 'fleet-management.html'],
        ['financials', 'Financials', spent === spend() ? `Maintenance: ${moneyShort(spent)}, no change` : `Maintenance: ${moneyShort(spent)} → ${moneyShort(spend())}`, 'financials.html']
      ] } });
    });
  });
}

/* ---------- Report Damage (shared across pages) ---------- */
// Shrinks a photo so it fits in browser storage. Nothing is uploaded.
function shrinkPhoto(file) {
  return new Promise((resolve, reject) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 1000 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); // JPEG has no transparency
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', .75));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('unreadable')); };
    img.src = url;
  });
}
function openDamageModal(slug) {
  openModal('Report Damage', `
    <p class="hint">Report it once. The car, the alerts and the workshop all see it. This is a demo, so nothing leaves your browser.</p>
    <form id="damageForm">
      <div class="field">
        <label for="dmVehicle">Vehicle</label>
        <select id="dmVehicle">${FLEET.map(v => `<option value="${v.slug}" ${v.slug === slug ? 'selected' : ''}>${v.name} (${v.plate})</option>`).join('')}</select>
      </div>
      <div class="field-row">
        <div class="field"><label for="dmPart">Part</label><select id="dmPart">${PART_NAMES.map(p => `<option${p === 'Bumpers' ? ' selected' : ''}>${p}</option>`).join('')}</select></div>
        <div class="field"><label for="dmSeverity">Severity</label><select id="dmSeverity"><option>Low</option><option selected>Medium</option><option>High</option></select></div>
      </div>
      <div class="field">
        <label for="dmText">What happened</label>
        <textarea id="dmText" rows="3" maxlength="240" placeholder="e.g. Scrape on the rear bumper, found at check-in" required></textarea>
      </div>
      <div class="field">
        <label for="dmPhoto">Photo (optional)</label>
        <input id="dmPhoto" type="file" accept="image/*">
        <small class="field-note" id="dmPhotoNote" aria-live="polite"></small>
      </div>
      <label class="check-row"><input type="checkbox" id="dmWorkshop"><span>Send to the workshop<small id="dmWorkshopNote"></small></span></label>
      <button type="submit" class="btn btn-primary btn-block">File Report</button>
    </form>`, (overlay, close) => {
    const el = id => document.getElementById(id);
    let photo = Promise.resolve('');
    function workshopState() {
      const v = getVehicle(el('dmVehicle').value), box = el('dmWorkshop');
      box.disabled = !!v.activeRental || v.inWorkshop;
      if (box.disabled) box.checked = false;
      el('dmWorkshopNote').textContent = v.activeRental ? `Not yet. It is out with ${v.activeRental.customerName}.`
        : v.inWorkshop ? 'It is already there.'
        : v.nextRental ? `Careful, ${v.nextRental.customerName} has it booked from ${fmtDate(v.nextRental.start)}.`
        : 'It cannot be rented while it is there.';
    }
    el('dmVehicle').addEventListener('input', workshopState);
    workshopState();
    el('dmPhoto').addEventListener('change', () => {
      const file = el('dmPhoto').files[0], note = el('dmPhotoNote');
      note.classList.remove('bad');
      note.textContent = file ? 'Preparing photo…' : '';
      photo = file ? shrinkPhoto(file).then(p => { note.textContent = 'Photo ready.'; return p; }, () => {
        note.classList.add('bad');
        note.textContent = 'That photo could not be read. Try a JPG or PNG.';
        el('dmPhoto').value = '';
        return '';
      }) : Promise.resolve('');
    });
    let sending = false;
    el('damageForm').addEventListener('submit', async e => {
      e.preventDefault();
      const text = el('dmText');
      text.setCustomValidity(cleanText(text.value, 240) ? '' : 'Say what happened.');
      if (!text.reportValidity()) { text.addEventListener('input', () => text.setCustomValidity(''), { once: true }); return; }
      if (sending) return;
      sending = true;
      const result = createDamage({ slug: el('dmVehicle').value, part: el('dmPart').value, severity: el('dmSeverity').value, description: text.value, workshop: el('dmWorkshop').checked, photo: await photo });
      close();
      reloadWith({ damage: result });
    });
  });
}
