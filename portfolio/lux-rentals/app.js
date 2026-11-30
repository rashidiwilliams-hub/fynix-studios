// ===========================================================
// Lux Rentals — shared app shell, theme, and utility helpers.
// Loaded on every page after data.js. Pure vanilla JS, no build step.
// ===========================================================

const LS_THEME = 'luxrentals_theme';
const LS_LAST_VEHICLE = 'luxrentals_last_vehicle';
const LS_SETTINGS = 'luxrentals_settings';

const STUDIO_CONTACT = { phone: '+592 713 5786', email: 'hello@luxrentals.com' };

/* ---------- Theme (light only; kept as no-ops for older callers) ---------- */
function applyTheme() {}
function initTheme() {}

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
  wrench: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 1-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 1 5.4-5.4l-2.6 2.6-2-2 2.6-2.6Z"/></svg>',
  settings: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 13.5a7.5 7.5 0 0 0 0-3l1.9-1.4-2-3.4-2.2.8a7.6 7.6 0 0 0-2.6-1.5L14 2.5h-4l-.5 2.5a7.6 7.6 0 0 0-2.6 1.5l-2.2-.8-2 3.4L4.6 10.5a7.5 7.5 0 0 0 0 3L2.7 15l2 3.4 2.2-.8c.76.66 1.64 1.17 2.6 1.5l.5 2.4h4l.5-2.5a7.6 7.6 0 0 0 2.6-1.5l2.2.8 2-3.4-1.9-1.4Z"/></svg>',
  logout: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></svg>',
  user: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c0-4.1 3.4-7 7.5-7s7.5 2.9 7.5 7"/></svg>',
  phone: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5c0 8.3 6.7 15 15 15l3-4-6-3-1.5 2A12 12 0 0 1 8.5 9.5L10.5 8 7.5 2 4 5Z"/></svg>',
  mail: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="M3 6l9 7 9-7"/></svg>',
  pin: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s7-6.3 7-11.5a7 7 0 1 0-14 0C5 14.7 12 21 12 21Z"/><circle cx="12" cy="9.4" r="2.4" fill="currentColor" stroke="none"/></svg>',
  search: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
  chevron: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  grid: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  list: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg>',
  filter: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M7 12h10M10 18h4"/></svg>',
  card: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19"/></svg>',
  calendar: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="16" rx="3"/><path d="M3 10h18M8 2.5v4M16 2.5v4"/></svg>',
  gauge: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 18a9 9 0 1 1 15 0"/><path d="m12 13 4-4"/></svg>',
  tag: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12V4h8l10 10-8 8L3 12Z"/><circle cx="7.5" cy="8.5" r="1.2"/></svg>',
  logomark: '<svg width="26" height="26" viewBox="0 0 32 32" fill="none"><path d="M4 21.5 7 13.6A3 3 0 0 1 9.8 11.7h12.4a3 3 0 0 1 2.8 1.9l3 7.9" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 21.5h26v4.2a1.8 1.8 0 0 1-1.8 1.8H4.8A1.8 1.8 0 0 1 3 25.7v-4.2Z" fill="currentColor"/><circle cx="9.5" cy="22" r="2.2" fill="#fff"/><circle cx="22.5" cy="22" r="2.2" fill="#fff"/></svg>',
  info: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7.5v.1"/></svg>'
};

/* ---------- Sidebar / topbar chrome ---------- */
const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', href: 'index.html', icon: ICONS.dashboard },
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
    body: `<p class="hint" style="margin-top:0">Lux Rentals is the internal fleet-operations console used by Lux Rentals staff to track vehicles, renters, financials, and maintenance across the whole fleet.</p>
    <p style="font-size:.85rem;color:var(--text-muted);line-height:1.6">Built and maintained as part of the Fynix Studios portfolio — a design &amp; engineering studio crafting bespoke digital products.</p>`
  },
  policy: {
    title: 'Rental Policy',
    body: `<ul style="display:flex;flex-direction:column;gap:10px;font-size:.85rem;color:var(--text-muted);line-height:1.5">
      <li>Renters must present a valid driver's license and hold full insurance coverage or purchase Lux Rentals coverage at checkout.</li>
      <li>Vehicles are inspected against the 11-point Parts Overview before and after every rental; new damage is logged to Damage Reports.</li>
      <li>Late returns are billed at 1.5x the daily rate per additional day, starting one hour after the scheduled return time.</li>
      <li>A refundable security hold is authorized at pickup and released within 5 business days of a clean return.</li>
    </ul>`
  },
  legal: {
    title: 'Legal Information',
    body: `<p class="hint" style="margin-top:0">Lux Rentals is a fictional operations demo built by Fynix Studios to showcase dashboard-grade product design. No real rental transactions occur here.</p>
    <p style="font-size:.85rem;color:var(--text-muted);line-height:1.6">Studio contact: ${STUDIO_CONTACT.phone} &middot; ${STUDIO_CONTACT.email}</p>`
  }
};

function renderChrome(activeKey, subtitle) {
  const topbarMount = document.getElementById('topbarMount');
  if (!topbarMount) return;

  const navHTML = NAV_ITEMS.map(item => {
    const href = item.hrefFn ? item.hrefFn() : item.href;
    const active = item.key === activeKey ? ' active' : '';
    return `<a class="pill-link${active}" href="${href}" title="${item.label}" aria-label="${item.label}"${active ? ' aria-current="page"' : ''}>${item.icon}<span>${item.label}</span></a>`;
  }).join('');

  topbarMount.innerHTML = `
    <a class="brand" href="index.html" aria-label="Lux Rentals home">
      <span class="brand-mark">${ICONS.logomark}</span>
      <span class="brand-word">Lux Rentals</span>
    </a>
    <nav class="pill-nav" aria-label="Primary">${navHTML}</nav>
    <div class="topbar-actions">
      <a class="icon-btn" href="damage-reports.html" aria-label="Damage reports">${ICONS.damage}</a>
      <div class="topbar-anchor">
        <button class="icon-btn" id="notifBtn" aria-label="Notifications">${ICONS.bell}<span class="dot"></span></button>
        <div class="popover" id="notifPopover" hidden>
          <div class="popover-head">Notifications</div>
          <div class="notif-item"><div class="notif-dot"></div><div class="notif-body"><p>Blaze Sport Sedan return is due in 2 days.</p><span>2h ago</span></div></div>
          <div class="notif-item"><div class="notif-dot"></div><div class="notif-body"><p>New damage report filed on Glacier Overland SUV.</p><span>1d ago</span></div></div>
          <div class="notif-item"><div class="notif-dot"></div><div class="notif-body"><p>Halcyon Sport Coupe maintenance is in progress.</p><span>2d ago</span></div></div>
          <div class="notif-item"><div class="notif-dot"></div><div class="notif-body"><p>Priya Nair cleared her Ember Coupe rental.</p><span>3d ago</span></div></div>
        </div>
      </div>
      <div class="topbar-anchor">
        <button class="user-chip" id="userBtn" aria-label="Account menu" aria-haspopup="true">
          <span class="user-avatar">OC</span>
          <span class="user-meta"><b>Ops Console</b><span>${STUDIO_CONTACT.email}</span></span>
          ${ICONS.chevron}
        </button>
        <div class="popover" id="userPopover" hidden>
          <button class="menu-item" data-info="about">About Lux Rentals</button>
          <button class="menu-item" data-info="policy">Rental Policy</button>
          <button class="menu-item" data-info="legal">Legal Information</button>
          <div class="menu-sep"></div>
          <a class="menu-item" href="settings.html">Settings</a>
          <button class="menu-item danger" id="logoutBtn">Log Out</button>
        </div>
      </div>
    </div>
  `;

  // page title row (skipped on the dashboard, which has its own intro)
  const current = NAV_ITEMS.find(n => n.key === activeKey);
  const main = document.querySelector('main');
  if (main && activeKey !== 'dashboard') {
    main.insertAdjacentHTML('afterbegin', `
      <div class="page-intro">
        <h1>${current ? current.label : 'Lux Rentals'}</h1>
        <p id="topbarSubtitle">${subtitle || 'Fleet operations, in real time.'}</p>
      </div>`);
  }

  // popovers
  const pairs = [['notifBtn', 'notifPopover'], ['userBtn', 'userPopover']];
  pairs.forEach(([btnId, popId]) => {
    const btn = document.getElementById(btnId);
    const pop = document.getElementById(popId);
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      pairs.forEach(([, other]) => { if (other !== popId) document.getElementById(other).hidden = true; });
      pop.hidden = !pop.hidden;
    });
  });
  document.addEventListener('click', (e) => {
    pairs.forEach(([btnId, popId]) => {
      const pop = document.getElementById(popId);
      if (!pop.hidden && !pop.contains(e.target)) pop.hidden = true;
    });
  });

  // info modals
  document.querySelectorAll('[data-info]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('userPopover').hidden = true;
      openInfoModal(btn.getAttribute('data-info'));
    });
  });

  // logout (demo-only, non-destructive)
  document.getElementById('logoutBtn').addEventListener('click', () => {
    document.getElementById('userPopover').hidden = true;
    showToast('Signed out (demo) — session unchanged.');
  });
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
function openModal(title, bodyHTML, onOpen) {
  const root = ensureModalRoot();
  root.innerHTML = `
    <div class="modal-overlay" id="modalOverlay">
      <div class="modal-box" role="dialog" aria-modal="true" aria-label="${title}">
        <div class="modal-head"><h2>${title}</h2><button class="modal-close" id="modalCloseBtn" aria-label="Close">✕</button></div>
        <div class="modal-body">${bodyHTML}</div>
      </div>
    </div>
  `;
  const overlay = document.getElementById('modalOverlay');
  const close = () => { overlay.remove(); };
  document.getElementById('modalCloseBtn').addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); } });
  if (onOpen) onOpen(overlay, close);
}
function openInfoModal(key) {
  const panel = INFO_PANELS[key];
  if (!panel) return;
  openModal(panel.title, panel.body);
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
  const options = FLEET.map(v => `<option value="${v.slug}" ${v.slug === prefillSlug ? 'selected' : ''}>${v.name} — ${money(v.dailyRate)}/day</option>`).join('');
  const body = `
    <p class="hint">Create a new rental agreement. This is a demo form — no data leaves your browser.</p>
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
      showToast(`Rental created for ${customer} — ${vehicle ? vehicle.name : 'vehicle'} (demo).`);
    });
  });
}


