// Nyam: icons, cart, delivery address and pop-ups shared by both pages.
// The cart holds one kitchen at a time, like real delivery apps: adding a dish
// from another kitchen asks before starting over.

const CART_KEY = 'feastly_cart';
const ADDRESS_KEY = 'feastly_address';

const ICONS = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  close: '<path d="M18 6L6 18M6 6l12 12"/>',
  bag: '<path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  plate: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/>',
  table: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 3v3M16 3v3"/>',
  chat: '<path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5Z"/>',
  tag: '<path d="M4 4h8l8 8-8 8-8-8V4Z"/><circle cx="8.5" cy="8.5" r="1.3"/>',
  orders: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9.5 8h5M9.5 12h5"/>',
  reset: '<path d="M4 12a8 8 0 1 0 2.6-5.9L4 8.5"/><path d="M4 4v4.5h4.5"/>',
  star: '<path fill="currentColor" stroke="none" d="M12 2l2.9 6.3 6.9 1-5 4.9 1.2 6.8-6-3.2L6 21l1.2-6.8-5-4.9 6.9-1L12 2z"/>'
};
const icon = name => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

function loadCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(CART_KEY));
    if (raw && typeof raw === 'object' && raw.items) return raw;
  } catch (e) {}
  return { restaurant: null, items: {}, fulfillment: 'Delivery' };
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadges();
}

const cartCount = cart => Object.values(cart.items).reduce((a, b) => a + b, 0);

function cartSubtotal(cart) {
  return Object.entries(cart.items).reduce((sum, [id, qty]) => {
    const dish = getDish(cart.restaurant, id);
    return sum + (dish && !dish.out ? dish.price * qty : 0);
  }, 0);
}

function updateCartBadges() {
  const cart = loadCart();
  const n = cartCount(cart);
  document.querySelectorAll('.cart-badge').forEach(b => { b.textContent = n; b.hidden = n === 0; });
  const link = document.getElementById('cartLink');
  if (link) {
    const r = n ? getRestaurant(cart.restaurant) : null;
    const o = r ? null : myOrder();
    const href = r ? `order.html?restaurant=${r.slug}&order=open` : o ? `order.html?restaurant=${o.slug}&order=open` : '#restaurants';
    link.href = href;
    link.setAttribute('aria-label', r ? `Your order from ${r.name}, ${n} item${n === 1 ? '' : 's'}` : o ? `Track your order from ${getRestaurant(o.slug).name}` : 'Your order is empty. Browse kitchens');
    const cta = document.querySelector('.header-cta');
    cta.href = href;
    cta.textContent = r ? `View order · ${money(cartSubtotal(cart))}` : o ? 'Track order' : 'Order now';
  }
}

// Resolves to true if the dish was added, false if the person kept their other order.
async function addToCart(slug, itemId) {
  if (getDish(slug, itemId).out) { showToast('That dish just sold out'); return false; }
  let cart = loadCart();
  if (cart.restaurant && cart.restaurant !== slug && cartCount(cart) > 0) {
    const other = getRestaurant(cart.restaurant);
    const next = getRestaurant(slug);
    const ok = await askPopup('Start a new order?', `You already have dishes from ${other ? other.name : 'another kitchen'}. Ordering from ${next.name} will clear them.`, 'Start new order', 'Keep my order');
    if (!ok) return false;
    cart = { restaurant: slug, items: {}, fulfillment: cart.fulfillment || 'Delivery' };
  }
  cart.restaurant = slug;
  cart.items[itemId] = (cart.items[itemId] || 0) + 1;
  saveCart(cart);
  return true;
}

function setQty(itemId, qty) {
  const cart = loadCart();
  if (qty <= 0) delete cart.items[itemId];
  else cart.items[itemId] = qty;
  if (Object.keys(cart.items).length === 0) { cart.restaurant = null; delete cart.promo; }
  saveCart(cart);
}

function updateCart(changes) { saveCart({ ...loadCart(), ...changes }); }
function clearCart() { saveCart({ restaurant: null, items: {}, fulfillment: 'Delivery' }); }

const priceLabel = d => d.out ? 'Sold out' : money(d.price);
const addButton = (slug, d) => `<button type="button" class="add" data-slug="${slug}" data-add="${d.id}" ${d.out ? `disabled aria-label="${d.name} is sold out"` : `aria-label="Add ${d.name} to your order"`}>${icon('plus')}</button>`;

function starsHTML(rating) {
  const full = Math.round(rating);
  return `<span class="stars" role="img" aria-label="${rating.toFixed(1)} out of 5">${'★'.repeat(full)}${'☆'.repeat(5 - full)}</span>`;
}

const escapeHTML = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function showToast(message) {
  let toast = document.getElementById('demoToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'demoToast';
    toast.setAttribute('role', 'status');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 2400);
}

function askPopup(title, body, yes, no) {
  return new Promise(resolve => {
    const from = document.activeElement;
    const box = document.createElement('div');
    box.className = 'overlay';
    box.innerHTML = `<div class="popup" role="alertdialog" aria-modal="true" aria-labelledby="askTitle"><h3 id="askTitle">${title}</h3><p>${body}</p><div class="popup-actions"><button type="button" class="btn btn-line" data-no>${no}</button><button type="button" class="btn btn-red" data-yes>${yes}</button></div></div>`;
    const done = value => { document.removeEventListener('keydown', onKey); box.remove(); if (from && from.focus) from.focus(); resolve(value); };
    const onKey = e => {
      if (e.key === 'Escape') done(false);
      if (e.key === 'Tab') { e.preventDefault(); const b = [...box.querySelectorAll('button')]; b[document.activeElement === b[0] ? 1 : 0].focus(); }
    };
    box.addEventListener('click', e => { if (e.target === box || e.target.closest('[data-no]')) done(false); else if (e.target.closest('[data-yes]')) done(true); });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(box);
    box.querySelector('[data-yes]').focus();
  });
}

function flashAdded(btn) {
  if (btn.dataset.busy) return;
  const before = btn.innerHTML;
  btn.dataset.busy = '1';
  btn.classList.add('added');
  btn.innerHTML = icon('check') + (btn.classList.contains('btn') ? ' Added' : '');
  setTimeout(() => { btn.classList.remove('added'); btn.innerHTML = before; delete btn.dataset.busy; }, 1000);
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-i]').forEach(el => el.insertAdjacentHTML('beforeend', icon(el.dataset.i)));
  const header = document.getElementById('siteHeader');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }
  const toggle = document.getElementById('navToggle');
  if (toggle) {
    const set = open => { header.classList.toggle('nav-open', open); toggle.setAttribute('aria-expanded', open); };
    toggle.addEventListener('click', () => set(!header.classList.contains('nav-open')));
    header.querySelectorAll('nav a').forEach(a => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  }
  updateCartBadges();
});
