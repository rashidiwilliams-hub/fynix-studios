// Feastly: ordering page (order.html?restaurant=<slug>). One template, ten kitchens.

// Each kitchen's banner colour and plate. "photo" pictures are cropped to a circle.
const LOOKS = {
  'golden-spoon': { bg: '#f5a623', cut: 'curry' },
  'jade-wok': { bg: '#bf3417', cut: 'noodles', dark: true, tall: true },
  'saffron-house': { bg: '#8f240c', cut: 'butter-chicken', dark: true },
  'bella-vita': { bg: '#c3cc74', cut: 'pasta' },
  'smoke-char': { bg: '#5d1a12', cut: 'wings', dark: true },
  'green-bowl': { bg: '#1d4b33', cut: 'bowl', dark: true },
  'sweet-crumb': { bg: '#f3cdb6', cut: 'cupcakes', wide: true },
  'patty-stack': { bg: '#ffd77f', photo: 'patty-stack/cover' },
  'casa-salsa': { bg: '#e2711d', photo: 'casa-salsa/street-tacos' },
  'tide-and-net': { bg: '#a9cfc8', cut: 'salmon' }
};
const REVIEWERS = ['Jared W.', 'Stephanie A.', 'Marcus C.', 'Priya N.', 'Devon B.', 'Aaliyah F.'];
const COMMENTS = [
  'Exactly what I was craving. Will order again.',
  'Arrived hot and fresh, packed really well.',
  'Portion size was generous for the price.',
  "One of the best versions of this I've had in Georgetown.",
  'Great flavour, quick delivery, no complaints.',
  'A little pricey but worth it for the quality.'
];
const OFFERS = [
  { code: 'WELCOME10', big: '10%', title: 'off your first order', desc: 'New to this kitchen? Start with a little off.', off: sub => sub * 0.1 },
  { code: 'FREESHIP', big: 'Free', title: 'delivery over G$6,000', desc: 'Spend G$6,000 or more and delivery is on us.', min: 6000, free: true },
  { code: 'WEEKEND20', big: '20%', title: 'off weekend orders', desc: 'Order Friday to Sunday and save.', off: sub => sub * 0.2, ok: () => [5, 6, 0].includes(new Date().getDay()), why: 'This one works Friday to Sunday' }
];
const $ = id => document.getElementById(id);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

let R, category = 'All', search = '';

// Same kitchen, same reviews on every visit
const hash = str => [...str].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 0);

function renderBanner() {
  const look = LOOKS[R.slug], banner = $('banner');
  document.title = `${R.name} — Feastly`;
  banner.style.setProperty('--hb', look.bg);
  banner.classList.toggle('dark', !!look.dark);
  const img = $('restPlate');
  img.src = look.cut ? `assets/images/cut/${look.cut}.webp` : `assets/images/${look.photo}.jpg`;
  img.className = look.photo ? 'round' : look.wide ? 'wide' : look.tall ? 'tall' : '';
  $('restName').textContent = R.name;
  $('restTagline').textContent = R.tagline;
  $('restFacts').innerHTML = `<li>${icon('star')} <b>${R.rating.toFixed(1)}</b> (${R.reviews} reviews)</li><li>${icon('clock')} ${R.deliveryTime}</li><li>${icon('pin')} ${R.address}</li>`;
}

/* ---------- Menu ---------- */
function renderChips() {
  $('categoryChips').innerHTML = ['All', ...new Set(R.menu.map(d => d.category))].map(c =>
    `<button type="button" aria-pressed="${c === category}" data-cat="${c}">${c}</button>`).join('');
}

function renderDishes() {
  const term = search.trim().toLowerCase();
  const list = R.menu.filter(d => (category === 'All' || d.category === category) &&
    (!term || `${d.name} ${d.category} ${d.desc}`.toLowerCase().includes(term)));
  $('dishCount').textContent = plural(list.length, 'dish').replace('dishs', 'dishes');
  $('dishGrid').classList.toggle('whole', list.length === 10); // ten dishes: widen two so no row is left short
  $('dishGrid').innerHTML = list.map(d => `
    <article class="dish">
      <div class="dish-photo"><img src="${d.image}" alt="" loading="lazy"><button type="button" class="add" data-add="${d.id}" aria-label="Add ${d.name} to your order">${icon('plus')}</button></div>
      <div class="dish-row"><h3>${d.name}</h3><strong>${money(d.price)}</strong></div>
      <p>${d.desc}</p>
      <span class="score">${icon('star')} ${d.rating.toFixed(1)} <small>(${d.reviews})</small></span>
    </article>`).join('') ||
    `<div class="empty"><p>Nothing on the menu matches${term ? ` "${escapeHTML(search.trim())}"` : ''}.</p><button type="button" class="btn btn-line" id="resetMenu">Show the whole menu</button></div>`;
}

function wireMenu() {
  $('categoryChips').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    category = b.dataset.cat;
    $('categoryChips').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    renderDishes();
  });
  $('menuSearch').addEventListener('input', e => { search = e.target.value; renderDishes(); });
  $('dishGrid').addEventListener('click', async e => {
    if (e.target.closest('#resetMenu')) {
      search = ''; category = 'All'; $('menuSearch').value = '';
      renderChips(); renderDishes(); $('menuSearch').focus();
      return;
    }
    const b = e.target.closest('[data-add]');
    if (b && await addToCart(R.slug, b.dataset.add)) { flashAdded(b); renderCart(); }
  });
}

/* ---------- Cart ---------- */
const here = cart => cart.restaurant === R.slug;

function totals(cart) {
  const sub = here(cart) ? cartSubtotal(cart) : 0;
  const offer = here(cart) ? OFFERS.find(o => o.code === cart.promo) : null;
  const works = offer && (!offer.min || sub >= offer.min) && (!offer.ok || offer.ok());
  const fee = sub && cart.fulfillment === 'Delivery' ? (works && offer.free ? 0 : DELIVERY_FEE) : 0;
  const off = works && offer.off ? Math.round(offer.off(sub)) : 0;
  return { sub, fee, off, offer, works, total: sub + fee - off };
}

function renderCart() {
  const cart = loadCart(), t = totals(cart), mode = cart.fulfillment || 'Delivery';
  const lines = here(cart) ? Object.entries(cart.items).map(([id, qty]) => [getDish(R.slug, id), qty]).filter(([d]) => d) : [];
  const count = lines.reduce((n, [, q]) => n + q, 0);

  $('cartList').innerHTML = lines.map(([d, qty]) => `
    <div class="line" data-id="${d.id}">
      <img src="${d.image}" alt="">
      <div><h3>${d.name}</h3><strong>${money(d.price * qty)}</strong></div>
      <div class="qty"><button type="button" data-step="-1" aria-label="${qty === 1 ? 'Remove' : 'One less'} ${d.name}">${icon('minus')}</button><span aria-label="Quantity ${qty}">${qty}</span><button type="button" data-step="1" aria-label="One more ${d.name}">${icon('plus')}</button></div>
    </div>`).join('') || `<div class="cart-empty"><img src="assets/images/cut/curry.webp" alt=""><p>Your plate is empty.<br>Add a dish to get started.</p></div>`;

  document.querySelectorAll('#modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
  const address = localStorage.getItem(ADDRESS_KEY);
  $('whereText').textContent = mode === 'Delivery' ? (address || 'Add your delivery address') : `${mode === 'Dine In' ? 'Eat in at' : 'Pick up from'} ${R.address}`;
  $('addressChange').hidden = mode !== 'Delivery' || !$('addressForm').hidden;
  $('addressChange').textContent = address ? 'Change' : 'Add';
  if (mode !== 'Delivery') closeAddress();

  $('sums').hidden = !count;
  $('sums').innerHTML = `<div><dt>Subtotal</dt><dd>${money(t.sub)}</dd></div>` +
    (mode === 'Delivery' ? `<div><dt>Delivery</dt><dd>${t.fee ? money(t.fee) : 'Free'}</dd></div>` : '') +
    (t.offer ? `<div class="promo"><dt>${t.offer.code} <button type="button" id="dropOffer">Remove</button></dt><dd>${!t.works ? `Spend ${money(t.offer.min || 0)}` : t.off ? '−' + money(t.off) : 'Applied'}</dd></div>` : '') +
    `<div class="total"><dt>Total</dt><dd>${money(t.total)}</dd></div>`;
  $('placeOrder').disabled = !count;
  $('placeOrder').textContent = count ? `Place order · ${money(t.total)}` : 'Place order';
  $('tabCartText').textContent = count ? money(t.total) : 'Cart';
  $('tabCart').classList.toggle('has-items', count > 0);
  $('tabCart').setAttribute('aria-label', count ? `Open your order, ${plural(count, 'item')}, ${money(t.total)}` : 'Open your order');
  // Badges count this kitchen only, so they always match the order shown here
  document.querySelectorAll('.cart-badge').forEach(b => { b.textContent = count; b.hidden = !count; });
}

function closeAddress() { $('addressForm').hidden = true; $('whereText').hidden = false; }

function wireCart() {
  $('cartList').addEventListener('click', e => {
    const b = e.target.closest('[data-step]');
    if (!b) return;
    const id = b.closest('.line').dataset.id, step = +b.dataset.step;
    setQty(id, (loadCart().items[id] || 0) + step);
    renderCart();
    // Redrawing the list drops keyboard focus: put it back on the same button
    const row = document.querySelector(`.line[data-id="${id}"] [data-step="${step}"]`);
    (row || $('cartList').querySelector('[data-step]') || $('cartTitle')).focus?.();
  });
  $('modes').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) { updateCart({ fulfillment: b.dataset.mode }); renderCart(); }
  });
  $('sums').addEventListener('click', e => { if (e.target.id === 'dropOffer') { updateCart({ promo: null }); renderCart(); } });
  $('addressChange').addEventListener('click', () => {
    $('addressInput').value = localStorage.getItem(ADDRESS_KEY) || '';
    $('addressForm').hidden = false; $('whereText').hidden = true; $('addressChange').hidden = true;
    $('addressInput').focus();
  });
  $('addressForm').addEventListener('submit', e => {
    e.preventDefault();
    const v = $('addressInput').value.trim();
    if (v) localStorage.setItem(ADDRESS_KEY, v); else localStorage.removeItem(ADDRESS_KEY);
    closeAddress(); renderCart(); $('addressChange').focus();
  });

  // On smaller screens the order slides in over the page
  const cart = $('cart'), drawer = window.matchMedia('(max-width: 1100px)');
  let from = null;
  const toggle = open => {
    if (open && !drawer.matches) { cart.scrollIntoView({ block: 'nearest' }); return; }
    if (open) from = document.activeElement;
    cart.classList.toggle('open', open);
    $('veil').classList.toggle('open', open);
    document.body.classList.toggle('locked', open);
    if (open) $('cartClose').focus(); else if (from) { from.focus(); from = null; }
  };
  $('tabCart').addEventListener('click', () => toggle(true));
  $('headCart').addEventListener('click', () => toggle(true));
  $('cartClose').addEventListener('click', () => toggle(false));
  $('veil').addEventListener('click', () => toggle(false));
  drawer.addEventListener('change', () => toggle(false));
  document.addEventListener('keydown', e => {
    if (!cart.classList.contains('open')) return;
    if (e.key === 'Escape') toggle(false);
    if (e.key === 'Tab') {
      const f = [...cart.querySelectorAll('button, input')].filter(x => !x.disabled && x.offsetParent);
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
    }
  });

  $('placeOrder').addEventListener('click', () => {
    const now = loadCart();
    if (!here(now) || !cartCount(now)) return;
    const mode = now.fulfillment || 'Delivery';
    if (mode === 'Delivery' && !localStorage.getItem(ADDRESS_KEY)) {
      showToast('Add your delivery address first');
      $('addressChange').click();
      return;
    }
    const number = 1000 + Math.floor(Math.random() * 8999);
    const next = { 'Delivery': `is on its way. Expect it in ${R.deliveryTime}.`, 'Dine In': 'is being prepared. Your table is waiting.', 'Takeaway': `is being prepared. Pick it up from ${R.address.split(',')[0]}.` }[mode];
    $('doneText').textContent = `Order #${number} from ${R.name} ${next}`;
    toggle(false);
    clearCart(); renderCart();
    $('doneOverlay').hidden = false;
    $('doneClose').focus();
  });
  const closeDone = () => { $('doneOverlay').hidden = true; };
  $('doneClose').addEventListener('click', closeDone);
  $('doneOverlay').addEventListener('keydown', e => {
    if (e.key === 'Escape') closeDone();
    if (e.key === 'Tab') { e.preventDefault(); const f = [...$('doneOverlay').querySelectorAll('a, button')]; f[document.activeElement === f[0] ? 1 : 0].focus(); }
  });
}

/* ---------- Reviews, bookings and offers ---------- */
function renderReviews() {
  const seed = hash(R.slug);
  const top = [...R.menu].sort((a, b) => b.rating - a.rating).slice(0, 3);
  $('reviewsGrid').innerHTML = top.map((d, i) => `
    <figure>
      <img src="${d.image}" alt="" loading="lazy">
      <blockquote>${COMMENTS[(seed + i) % COMMENTS.length]}</blockquote>
      ${starsHTML(d.rating)}
      <figcaption><b>${REVIEWERS[(seed + i * 2) % REVIEWERS.length]}</b> on ${d.name}</figcaption>
    </figure>`).join('');
  $('reviewsSummary').textContent = `${R.rating.toFixed(1)} out of 5 from ${R.reviews} reviews`;
}

const BOOK_KEY = 'feastly_bookings';
const allBookings = () => { try { return JSON.parse(localStorage.getItem(BOOK_KEY)) || []; } catch (e) { return []; } };
const when = b => new Date(`${b.date}T${b.time}`).toLocaleString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', hour12: true });

function renderBookings() {
  const mine = allBookings().filter(b => b.slug === R.slug);
  $('myBookings').innerHTML = mine.length ? `<h3>Your bookings</h3>${mine.map(b => `<p><span><b>${when(b)}</b>${plural(+b.party, 'guest')}</span><button type="button" data-cancel="${b.id}">Cancel</button></p>`).join('')}` : '';
}

function wireBookings() {
  const form = $('bookForm'), today = new Date();
  $('resDate').min = new Date(today - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const b = { id: Date.now(), slug: R.slug, party: $('resParty').value, date: $('resDate').value, time: $('resTime').value };
    localStorage.setItem(BOOK_KEY, JSON.stringify([...allBookings(), b]));
    $('bookDoneText').textContent = `Thanks, ${$('resName').value.trim()}! Your table for ${b.party} at ${R.name} is requested for ${when(b)}.`;
    form.hidden = true; $('bookDone').hidden = false; $('bookDone').focus();
    renderBookings();
  });
  $('bookAgain').addEventListener('click', () => { form.reset(); form.hidden = false; $('bookDone').hidden = true; $('resName').focus(); });
  $('myBookings').addEventListener('click', e => {
    const id = e.target.dataset.cancel;
    if (!id) return;
    localStorage.setItem(BOOK_KEY, JSON.stringify(allBookings().filter(b => String(b.id) !== id)));
    renderBookings(); showToast('Booking cancelled');
  });
  renderBookings();
}

function wireOffers() {
  $('offerGrid').innerHTML = OFFERS.map(o => `
    <article><strong>${o.big}</strong><h3>${o.title}</h3><p>${o.desc}</p><button type="button" class="btn btn-ink" data-offer="${o.code}">Use ${o.code}</button></article>`).join('');
  $('offerGrid').addEventListener('click', e => {
    const o = OFFERS.find(x => x.code === e.target.dataset.offer);
    if (!o) return;
    const cart = loadCart();
    if (!here(cart) || !cartCount(cart)) return showToast('Add a dish first, then use your offer');
    if (o.ok && !o.ok()) return showToast(o.why);
    if (o.free && cart.fulfillment !== 'Delivery') return showToast('This one is for delivery orders');
    updateCart({ promo: o.code }); renderCart();
    const t = totals(loadCart());
    showToast(t.works ? `${o.code} added to your order` : `Spend ${money(o.min - t.sub)} more to unlock ${o.code}`);
  });
}

function wireTabs() {
  const links = [...document.querySelectorAll('.tabs a')];
  const secs = links.map(a => document.querySelector(a.hash));
  const mark = () => {
    const line = innerHeight * 0.4, end = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    let at = 0;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top <= line) at = i; });
    if (end) at = secs.length - 1;
    links.forEach((a, i) => { a.classList.toggle('on', i === at); if (i === at) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  };
  window.addEventListener('scroll', mark, { passive: true });
  mark();
}

document.addEventListener('DOMContentLoaded', () => {
  R = getRestaurant(new URLSearchParams(location.search).get('restaurant'));
  if (!R) {
    $('orderPage').hidden = true;
    document.querySelector('.tabs').hidden = true;
    $('headCart').hidden = true;
    $('pickOverlay').hidden = false;
    return;
  }
  renderBanner();
  renderChips(); renderDishes(); wireMenu();
  wireCart(); renderCart();
  renderReviews(); wireBookings(); wireOffers(); wireTabs();
});
