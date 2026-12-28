// Nyam: ordering page (order.html?restaurant=<slug>). One template, ten kitchens.

// Each kitchen's banner colour and plate. "photo" pictures are cropped to a circle.
const LOOKS = {
  'golden-spoon': { bg: '#d6310f', cut: 'curry', dark: true },
  'jade-wok': { bg: '#17693f', cut: 'chow-mein', tall: true, dark: true },
  'saffron-house': { bg: '#151517', cut: 'butter-chicken', dark: true },
  'bella-vita': { bg: '#d6310f', cut: 'pasta', dark: true },
  'smoke-char': { bg: '#17693f', cut: 'wings', dark: true },
  'green-bowl': { bg: '#f7b500', cut: 'bowl' },
  'sweet-crumb': { bg: '#f7b500', cut: 'cupcake-spread', wide: true },
  'patty-stack': { bg: '#151517', photo: 'patty-stack/cover', dark: true },
  'casa-salsa': { bg: '#d6310f', photo: 'casa-salsa/street-tacos', dark: true },
  'tide-and-net': { bg: '#151517', cut: 'salmon', dark: true }
};
const REVIEWERS = ['Jared W.', 'Stephanie A.', 'Marcus C.', 'Priya N.', 'Devon B.', 'Aaliyah F.'];
const COMMENTS = [
  'Exactly what I was craving. Will order again.',
  'Arrived hot and fresh, packed really well.',
  'Portion size was generous for the price.',
  "One of the best versions of this I've had in Georgetown.",
  'Great flavor, quick delivery, no complaints.',
  'A little pricey but worth it for the quality.'
];
const OFFERS = [
  { code: 'WELCOME10', big: '10%', title: 'off your first order', desc: 'New to this kitchen? Start with a little off.', off: sub => sub * 0.1, ok: () => !orderedHere(), why: 'This one is for your first order here' },
  { code: 'FREESHIP', big: 'Free', title: 'delivery over G$6,000', desc: 'Spend G$6,000 or more and delivery is on us.', min: 6000, free: true },
  { code: 'WEEKEND20', big: '20%', title: 'off weekend orders', desc: 'Order Friday to Sunday and save.', off: sub => sub * 0.2, ok: () => [5, 6, 0].includes(new Date().getDay()), why: 'This one works Friday to Sunday' }
];
// Remembered for this visit only, so the demo starts fresh next time
const ordered = () => (sessionStorage.getItem('feastly_ordered') || '').split(',');
const orderedHere = () => ordered().includes(R.slug);
const $ = id => document.getElementById(id);
const eta = () => R.deliveryTime.replace('–', '\u2060–\u2060').replace(' ', '\u00a0'); // keeps "35–45 min" on one line
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

let R, category = 'All', search = '';

// Same kitchen, same reviews on every visit
const hash = str => [...str].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 0);

function renderBanner() {
  const look = LOOKS[R.slug], banner = $('banner');
  document.title = `${R.name} — Nyam`;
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
    <article class="dish${d.out ? ' out' : ''}">
      <div class="dish-photo"><img src="${d.image}" alt="" loading="lazy">${d.out ? '<span class="soldout">Sold out</span>' : addButton(R.slug, d)}</div>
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
  const works = offer && (!offer.min || sub >= offer.min) && (!offer.ok || offer.ok()) && (!offer.free || cart.fulfillment === 'Delivery');
  const fee = sub && cart.fulfillment === 'Delivery' ? (works && offer.free ? 0 : DELIVERY_FEE) : 0;
  const off = works && offer.off ? Math.round(offer.off(sub)) : 0;
  return { sub, fee, off, offer, works, total: sub + fee - off };
}

function renderCart() {
  const cart = loadCart(), t = totals(cart), mode = cart.fulfillment || 'Delivery';
  const lines = here(cart) ? Object.entries(cart.items).map(([id, qty]) => [getDish(R.slug, id), qty]).filter(([d]) => d) : [];
  const count = lines.reduce((n, [, q]) => n + q, 0);

  const order = count ? null : myOrder(R.slug), gone = lines.some(([d]) => d.out);
  const other = !count && cartCount(cart) ? getRestaurant(cart.restaurant) : null;

  $('cartList').innerHTML = lines.map(([d, qty]) => `
    <div class="line" data-id="${d.id}">
      <img src="${d.image}" alt="">
      <div><h3>${d.name}</h3><strong>${d.out ? 'Sold out' : money(d.price * qty)}</strong></div>
      <div class="qty"><button type="button" data-step="-1" aria-label="${qty === 1 ? 'Remove' : 'One less'} ${d.name}">${icon('minus')}</button><span aria-label="Quantity ${qty}">${qty}</span><button type="button" data-step="1" aria-label="One more ${d.name}">${icon('plus')}</button></div>
    </div>`).join('') || (order ? trackHTML(order) : `<div class="cart-empty"><img src="assets/images/cut/curry.webp" alt=""><p>${other
      ? `You have ${plural(cartCount(cart), 'dish').replace('dishs', 'dishes')} waiting at ${other.name}.</p><a class="btn btn-line" href="order.html?restaurant=${other.slug}&order=open">Go to that order</a>`
      : 'Your plate is empty.<br>Add a dish to get started.</p>'}</div>`);
  $('cartTitle').textContent = order ? `Order #${order.number}` : 'Your order';
  $('modes').hidden = $('where').hidden = $('placeOrder').hidden = !!order;
  const live = order ? `Order ${order.number}: ${order.status === 'declined' ? 'declined' : STEPS[order.mode][order.status]}` : '';
  if ($('trackLive').textContent !== live) $('trackLive').textContent = live;

  document.querySelectorAll('#modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
  const address = localStorage.getItem(ADDRESS_KEY);
  $('whereText').textContent = mode === 'Delivery' ? (address || 'Add your delivery address') : `${mode === 'Dine In' ? 'Eat in at' : 'Pick up from'} ${R.address}`;
  $('addressChange').hidden = mode !== 'Delivery' || !$('addressForm').hidden;
  $('addressChange').textContent = address ? 'Change' : 'Add';
  if (mode !== 'Delivery') closeAddress();

  $('sums').hidden = !count || !t.sub;
  $('sums').innerHTML = `<div><dt>Subtotal</dt><dd>${money(t.sub)}</dd></div>` +
    (mode === 'Delivery' ? `<div><dt>Delivery</dt><dd>${t.fee ? money(t.fee) : 'Free'}</dd></div>` : '') +
    (t.offer ? `<div class="promo"><dt>${t.offer.code} <button type="button" id="dropOffer">Remove</button></dt><dd>${!t.works ? (t.offer.free && mode !== 'Delivery' ? 'Delivery only' : t.offer.min ? `Spend ${money(t.offer.min)}` : 'Not valid') : t.off ? '−' + money(t.off) : 'Applied'}</dd></div>` : '') +
    `<div class="total"><dt>Total</dt><dd>${money(t.total)}</dd></div>`;
  $('placeOrder').disabled = !count || gone;
  $('placeOrder').textContent = gone ? 'Remove the sold-out dish' : count ? `Place order · ${money(t.total)}` : 'Place order';
  $('tabCartText').textContent = count ? money(t.total) : order ? 'Track' : 'Cart';
  $('tabCart').classList.toggle('has-items', count > 0);
  $('tabCart').setAttribute('aria-label', count ? `Open your order, ${plural(count, 'item')}, ${money(t.total)}` : order ? 'Track your order' : 'Open your order');
  // Badges count this kitchen only, so they always match the order shown here
  document.querySelectorAll('.cart-badge').forEach(b => { b.textContent = count; b.hidden = !count; });
}

/* ---------- Tracking a placed order ---------- */
const STEPS = {
  'Delivery': { new: 'Order received', cooking: 'In the kitchen', ready: 'Ready for the rider', out: 'On the way', done: 'Delivered' },
  'Dine In': { new: 'Order received', cooking: 'In the kitchen', ready: 'Coming to your table', done: 'Served' },
  'Takeaway': { new: 'Order received', cooking: 'In the kitchen', ready: 'Ready to pick up', done: 'Picked up' }
};
function trackHTML(o) {
  const names = STEPS[o.mode], flow = FLOW[o.mode], at = flow.indexOf(o.status), done = o.status === 'done', no = o.status === 'declined';
  const note = no ? `${R.name} can't take this order right now. Nothing was charged.` : done ? 'Enjoy your meal!'
    : o.status === 'out' ? `${o.rider} has your order` : { 'Delivery': `To ${escapeHTML(o.address || '')}, in ${eta()}`, 'Dine In': `At ${R.address}`, 'Takeaway': `Pick up from ${R.address}` }[o.mode];
  return `
    <div class="track">
      <p class="track-now"><b>${no ? 'Order declined' : names[o.status]}</b>${note}</p>
      ${no ? '' : `<ol>${flow.map((s, i) => `<li class="${i < at || done ? 'past' : i === at ? 'now' : ''}"${i === at ? ' aria-current="step"' : ''}><i>${i < at || done ? icon('check') : ''}</i>${names[s]}</li>`).join('')}</ol>`}
      <ul>${o.lines.map(([id, qty, price]) => `<li><span>${qty} × ${getDish(o.slug, id).name}</span><b>${money(price * qty)}</b></li>`).join('')}
        ${o.fee ? `<li><span>Delivery</span><b>${money(o.fee)}</b></li>` : ''}${o.off ? `<li><span>${o.promo}</span><b>−${money(o.off)}</b></li>` : ''}
        <li class="track-total"><span>Total</span><b>${money(o.total)}</b></li></ul>
      ${no ? '<a class="btn btn-red" href="index.html#restaurants">Try another kitchen</a>' : done ? '<button type="button" class="btn btn-red" data-again>Order again</button>' : ''}
      <a class="btn btn-line" href="restaurant.html?restaurant=${o.slug}&order=${o.number}">See it in the restaurant</a>
      ${isOpen(o) ? '<small>Times are sped up for this demo.</small>' : ''}
    </div>`;
}

function closeAddress() { $('addressForm').hidden = true; $('whereText').hidden = false; }

function wireCart() {
  $('cartList').addEventListener('click', e => {
    if (e.target.closest('[data-again]')) {
      const o = myOrder(R.slug), left = o ? o.lines.filter(([id]) => !getDish(R.slug, id).out) : [];
      if (!left.length) return showToast('Those dishes are sold out today');
      saveCart({ restaurant: o.slug, items: Object.fromEntries(left.map(([id, qty]) => [id, qty])), fulfillment: o.mode });
      if (left.length < o.lines.length) showToast('Some dishes are sold out, so we left them off');
      renderCart(); $('placeOrder').focus();
      return;
    }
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
    if (!here(now) || !cartCount(now) || Object.keys(now.items).some(id => getDish(R.slug, id).out)) return renderCart();
    const mode = now.fulfillment || 'Delivery';
    if (mode === 'Delivery' && !localStorage.getItem(ADDRESS_KEY)) {
      showToast('Add your delivery address first');
      $('addressChange').click();
      return;
    }
    const t = totals(now), lines = Object.entries(now.items).map(([id, qty]) => [id, qty, getDish(R.slug, id).price]);
    const { number } = addOrder({ mine: true, slug: R.slug, name: 'You', mode, lines, sub: t.sub, fee: t.fee, off: t.off, promo: t.off || (t.works && t.offer.free) ? now.promo : null, total: t.total, address: mode === 'Delivery' ? localStorage.getItem(ADDRESS_KEY) : '' });
    const next = { 'Delivery': `Expect it in ${eta()}.`, 'Dine In': 'Your table is waiting.', 'Takeaway': `Pick it up from ${R.address.split(',')[0]}.` }[mode];
    $('doneText').textContent = `${R.name} has order #${number}. ${next}`;
    sessionStorage.setItem('feastly_ordered', [...ordered(), R.slug].join(','));
    toggle(false);
    clearCart(); renderCart();
    document.getElementById('demoToast')?.classList.remove('show');
    $('doneOverlay').hidden = false;
    $('doneClose').focus();
  });
  if (new URLSearchParams(location.search).get('order') === 'open' && drawer.matches) toggle(true);
  const closeDone = () => { $('doneOverlay').hidden = true; };
  $('doneClose').addEventListener('click', () => { closeDone(); toggle(true); });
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

function renderBookings() {
  const mine = readStore().bookings.filter(b => b.mine && b.slug === R.slug && b.status !== 'cancelled');
  $('myBookings').innerHTML = mine.length ? `<h3>Your bookings</h3>${mine.map(b => `<p><span><b>${when(b)}</b>${plural(+b.party, 'guest')} · ${{ pending: 'Waiting for a reply', confirmed: 'Confirmed', declined: 'Fully booked, please try another time' }[b.status]}</span>${b.status === 'declined' ? '' : `<button type="button" data-cancel="${b.id}">Cancel</button>`}</p>`).join('')}` : '';
}

function wireBookings() {
  const form = $('bookForm'), today = new Date();
  $('resDate').min = new Date(today - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const at = new Date(`${$('resDate').value}T${$('resTime').value}`), hours = (at - Date.now()) / 36e5;
    if (hours <= 0) return showToast('That time has passed. Pick a later one');
    if (+$('resParty').value >= 8 && hours < 24) return showToast('Parties of 8 or more need 24 hours notice');
    const b = { id: String(Date.now()), mine: true, status: 'pending', since: Date.now(), slug: R.slug, name: $('resName').value.trim(), party: +$('resParty').value, date: $('resDate').value, time: $('resTime').value, notes: $('resNotes').value.trim() };
    changeStore(s => { s.bookings.push(b); });
    $('bookDoneText').textContent = `Thanks, ${$('resName').value.trim()}! Your table for ${b.party} at ${R.name} is requested for ${when(b)}. The restaurant's reply will show under your bookings.`;
    form.hidden = true; $('bookDone').hidden = false; $('bookDone').focus();
    renderBookings();
  });
  $('bookAgain').addEventListener('click', () => { form.reset(); form.hidden = false; $('bookDone').hidden = true; $('resName').focus(); });
  $('myBookings').addEventListener('click', e => {
    const id = e.target.dataset.cancel;
    if (!id) return;
    changeStore(s => { s.bookings.find(b => b.id === id).status = 'cancelled'; });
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
  $('sideRestaurant').href = `restaurant.html?restaurant=${R.slug}`;
  watchStore(() => { renderDishes(); renderCart(); renderBookings(); });
});
