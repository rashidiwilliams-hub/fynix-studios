// Nyam: restaurant workspace (restaurant.html?restaurant=<slug>). Orders,
// bookings and the menu for one restaurant, all read from the shared record in store.js.

const $ = id => document.getElementById(id);
const plural = (n, w) => `${n} ${n === 1 ? w : w === 'dish' ? 'dishes' : w + 's'}`;
const params = new URLSearchParams(location.search);
const R = getRestaurant(params.get('restaurant')) || RESTAURANTS[0];
const LANES = [
  ['new', 'New', 'No new orders'],
  ['cooking', 'Cooking', 'Nothing on the stove'],
  ['ready', 'Ready', 'Nothing waiting'],
  ['out', 'Out for delivery', 'No riders out']
];
const MODE = { 'Delivery': 'Delivery', 'Dine In': 'Dine in', 'Takeaway': 'Takeaway' };
let lane = 'new', view = 'orders';

const mineHere = () => readStore().orders.filter(o => o.slug === R.slug);
const clock = t => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

/* ---------- Orders ---------- */
function actions(o) {
  if (o.status === 'new') return `<button type="button" class="btn btn-red" data-do="next">Accept</button><button type="button" class="btn btn-quiet" data-do="decline">Decline</button>`;
  if (o.status === 'cooking') return `<button type="button" class="btn btn-ink" data-do="next">Mark ready</button>`;
  if (o.status === 'out') return `<button type="button" class="btn btn-line" data-do="next">Mark delivered</button>`;
  if (o.mode !== 'Delivery') return `<button type="button" class="btn btn-ink" data-do="next">${o.mode === 'Dine In' ? 'Served' : 'Picked up'}</button>`;
  const free = freeRiders(readStore());
  if (!free.length) return '<p class="wait">All riders are out. One will be free soon.</p>';
  return `<label class="rider">Rider<select data-rider>${free.map(n => `<option>${n}</option>`).join('')}</select></label><button type="button" class="btn btn-ink" data-do="next">Send out</button>`;
}
function card(o) {
  return `
    <article class="ticket${o.mine ? ' mine' : ''}" data-number="${o.number}" tabindex="-1">
      <header><h3>#${o.number}</h3><span>${ago(o.placed)}</span></header>
      <p class="who">${o.mine ? '<b>Your order</b>' : o.name} · ${MODE[o.mode]}</p>
      <ul>${o.lines.map(([id, qty]) => `<li><b>${qty}</b>${getDish(o.slug, id).name}</li>`).join('')}</ul>
      ${o.note ? `<p class="note">${escapeHTML(o.note)}</p>` : ''}
      ${o.status === 'out' ? `<p class="note">${o.rider} is heading to ${escapeHTML(o.address || 'the customer')}${o.mine ? '<br><a href="platform.html">See it on the platform</a>' : ''}</p>` : ''}
      <div class="do">${actions(o)}</div>
    </article>`;
}
function renderOrders() {
  const all = mineHere();
  const riders = Object.fromEntries([...document.querySelectorAll('[data-rider]')].map(s => [s.closest('.ticket').dataset.number, s.value]));
  const active = document.activeElement, held = active && active.closest && active.closest('.ticket');
  const heldKey = held && [held.dataset.number, active.dataset.do, active.matches('[data-rider]')];

  $('laneTabs').innerHTML = LANES.map(([k, name]) => `<button type="button" data-lane="${k}" aria-pressed="${k === lane}">${k === 'out' ? 'Out' : name} <b>${all.filter(o => o.status === k).length}</b></button>`).join('');
  $('lanes').innerHTML = LANES.map(([k, name, none]) => {
    const list = all.filter(o => o.status === k).sort((a, b) => a.placed - b.placed);
    return `<section class="lane${k === lane ? ' on' : ''}" aria-labelledby="lane-${k}"><h2 id="lane-${k}">${name} <span>${list.length}</span></h2>${list.map(card).join('') || `<p class="none">${none}</p>`}</section>`;
  }).join('');
  Object.entries(riders).forEach(([n, name]) => { const s = document.querySelector(`[data-number="${n}"] [data-rider]`); if (s && [...s.options].some(x => x.value === name)) s.value = name; });
  if (heldKey) { const t = document.querySelector(`[data-number="${heldKey[0]}"]`); const el = t && (heldKey[2] ? t.querySelector('[data-rider]') : t.querySelector(`[data-do="${heldKey[1]}"]`)); if (el) el.focus({ preventScroll: true }); }

  const done = all.filter(o => !isOpen(o)).sort((a, b) => b.since - a.since || b.placed - a.placed);
  $('finished').querySelector('summary').textContent = `Finished today (${done.length})`;
  $('finishedList').innerHTML = done.map(o => `<div class="row"><b>#${o.number}</b><span>${o.mine ? 'Your order' : o.name}<small>${o.lines.map(([id, q]) => `${q} × ${getDish(o.slug, id).name}`).join(', ')}</small></span><span>${clock(o.placed)}</span><span>${o.status === 'declined' ? 'Declined' : MODE[o.mode]}</span><strong>${o.status === 'declined' ? '–' : money(foodValue(o))}</strong></div>`).join('');
}

const SAID = { cooking: 'is cooking', ready: 'is ready', out: 'is on its way', done: 'is finished', declined: 'was declined' };
$('ordersView').addEventListener('click', async e => {
  const tab = e.target.closest('[data-lane]');
  if (tab) { lane = tab.dataset.lane; renderOrders(); document.querySelector(`[data-lane="${lane}"]`).focus(); return; }
  const b = e.target.closest('[data-do]');
  if (!b) return;
  const t = b.closest('.ticket'), number = +t.dataset.number, from = findOrder(number).status;
  const rider = t.querySelector('[data-rider]');
  let change = rider ? { rider: rider.value } : {};
  if (b.dataset.do === 'decline') {
    if (!await askPopup(`Decline order #${number}?`, 'The customer will be told you can\'t take it.', 'Decline order', 'Keep it')) return;
    change = { status: 'declined' };
  }
  const o = moveOrder(number, from, change);
  if (!o) { render(); return showToast('That order has already moved'); }
  render();
  showToast(`Order #${number} ${SAID[o.status]}`);
  const next = document.querySelector(`.ticket[data-number="${number}"]`);
  if (next && next.offsetParent) next.focus({ preventScroll: true }); else (document.querySelector('.lanes-tabs [aria-pressed="true"]').offsetParent ? document.querySelector('.lanes-tabs [aria-pressed="true"]') : $('view')).focus({ preventScroll: true });
});

/* ---------- Bookings ---------- */
function renderBookings() {
  const today = dayKey(new Date());
  const list = readStore().bookings.filter(b => b.slug === R.slug && b.date >= today).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const asks = list.filter(b => b.status === 'pending'), set = list.filter(b => b.status === 'confirmed');
  const row = b => `
    <article class="booking${b.mine ? ' mine' : ''}">
      <div class="slot"><b>${when(b).split(' at ').pop()}</b>${b.status === 'pending' ? dayName(b.date) : ''}</div>
      <div><h3>${b.mine ? `${escapeHTML(b.name)} (your booking)` : b.name}</h3><p>${plural(b.party, 'guest')}${b.notes ? ` · ${escapeHTML(b.notes)}` : ''}</p></div>
      <div class="do">${b.status === 'pending' ? `<button type="button" class="btn btn-red" data-book="confirmed" data-id="${b.id}">Accept</button><button type="button" class="btn btn-quiet" data-book="declined" data-id="${b.id}">Decline</button>` : `<button type="button" class="btn btn-quiet" data-book="cancelled" data-id="${b.id}">Cancel</button>`}</div>
    </article>`;
  const days = [...new Set(set.map(b => b.date))];
  $('bookingsView').innerHTML = `
    <h2>Waiting for your reply <span>${asks.length}</span></h2>
    <div class="sheet">${asks.map(row).join('') || '<p class="none">You have replied to everyone</p>'}</div>
    ${days.map(d => { const l = set.filter(b => b.date === d); return `<h2>${dayName(d)} <span>${plural(l.reduce((n, b) => n + +b.party, 0), 'guest')}</span></h2><div class="sheet">${l.map(row).join('')}</div>`; }).join('')}`;
}
function dayName(d) {
  const t = new Date(), n = new Date(); n.setDate(n.getDate() + 1);
  return d === dayKey(t) ? 'Today' : d === dayKey(n) ? 'Tomorrow' : new Date(`${d}T12:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}
$('bookingsView').addEventListener('click', async e => {
  const b = e.target.closest('[data-book]');
  if (!b) return;
  const to = b.dataset.book, x = readStore().bookings.find(k => k.id === b.dataset.id);
  if (to === 'cancelled' && !await askPopup('Cancel this booking?', `${escapeHTML(x.name)}, ${plural(+x.party, 'guest')}, ${when(x)}.`, 'Cancel booking', 'Keep it')) return;
  // The customer sees a cancelled table as "please try another time"
  changeStore(s => { const k = s.bookings.find(k => k.id === x.id); k.status = to === 'cancelled' ? 'declined' : to; k.since = Date.now(); });
  render(); $('view').focus({ preventScroll: true });
  showToast(`${x.name}'s table is ${to === 'confirmed' ? 'confirmed' : to}`);
});

/* ---------- Menu ---------- */
function renderMenu() {
  $('menuView').innerHTML = `<div class="sheet">${R.menu.map(d => `
    <article class="item${d.out ? ' off' : ''}" data-dish="${d.id}">
      <img src="${d.image}" alt="" loading="lazy">
      <div><h3>${d.name}</h3><p>${d.category}</p></div>
      <label class="price"><span aria-hidden="true">G$</span><input type="text" inputmode="numeric" value="${d.price.toLocaleString('en-US')}" aria-label="Price of ${d.name} in Guyana dollars"></label>
      <button type="button" class="switch-btn" role="switch" aria-checked="${!d.out}" aria-label="${d.name} is available"><i></i><span>${d.out ? 'Sold out' : 'Available'}</span></button>
    </article>`).join('')}</div>`;
}
$('menuView').addEventListener('change', e => {
  if (!e.target.matches('.price input')) return;
  const id = e.target.closest('[data-dish]').dataset.dish, d = getDish(R.slug, id), n = Number(e.target.value.replace(/[,\s]|G?\$/gi, ''));
  if (!Number.isInteger(n) || n < 100 || n > 50000) {
    e.target.value = d.price.toLocaleString('en-US');
    return showToast('Use a price from G$100 to G$50,000');
  }
  changeDish(R.slug, id, { price: n });
  e.target.value = n.toLocaleString('en-US');
  showToast(`${d.name} is now ${money(n)}`);
});
$('menuView').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('.price input')) e.target.blur(); });
$('menuView').addEventListener('click', e => {
  const b = e.target.closest('.switch-btn');
  if (!b) return;
  const id = b.closest('[data-dish]').dataset.dish, d = getDish(R.slug, id);
  changeDish(R.slug, id, { out: !d.out });
  renderMenu();
  document.querySelector(`[data-dish="${id}"] .switch-btn`).focus();
  showToast(`${d.name} is ${d.out ? 'sold out' : 'available again'}`);
});

/* ---------- Page ---------- */
function render() {
  const all = mineHere(), sold = all.filter(o => o.status !== 'declined');
  const fresh = all.filter(o => o.status === 'new').length, asks = readStore().bookings.filter(b => b.slug === R.slug && b.status === 'pending' && b.date >= dayKey(new Date())).length;
  [['newCount', fresh, 'new'], ['askCount', asks, 'waiting']].forEach(([id, n, w]) => { $(id).hidden = !n; $(id).innerHTML = `${n}<span class="sr-only"> ${w}</span>`; });
  $('stats').innerHTML = `<div><dt>Orders today</dt><dd>${sold.length}</dd></div><div><dt>Food sales today</dt><dd>${money(sold.reduce((n, o) => n + foodValue(o), 0))}</dd></div>`;
  $('stats').hidden = view !== 'orders';
  document.title = `${fresh ? `(${fresh}) ` : ''}${R.name} workspace — Nyam`;
  if (view === 'orders') renderOrders();
  if (view === 'bookings') renderBookings();
  // Leave the menu alone while someone is typing a price
  if (view === 'menu' && !document.activeElement.matches('.price input')) renderMenu();
}
function open() {
  const want = location.hash.slice(1);
  view = ['orders', 'bookings', 'menu'].includes(want) ? want : 'orders';
  ['orders', 'bookings', 'menu'].forEach(v => { $(`${v}View`).hidden = v !== view; });
  document.querySelectorAll('[data-view]').forEach(a => { if (a.dataset.view === view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  $('viewTitle').textContent = view[0].toUpperCase() + view.slice(1);
  render();
}

document.addEventListener('DOMContentLoaded', () => {
  markSeen(R.slug);
  $('restaurantPick').innerHTML = RESTAURANTS.map(r => `<option value="${r.slug}"${r === R ? ' selected' : ''}>${r.name}</option>`).join('');
  $('restaurantPick').addEventListener('change', e => { location.href = `restaurant.html?restaurant=${e.target.value}${location.hash}`; });
  $('sideCustomer').href = `order.html?restaurant=${R.slug}&order=open`;
  $('resetDemo').addEventListener('click', async () => {
    if (await askPopup('Reset the demo?', 'Orders, bookings and menu changes go back to the sample data.', 'Reset', 'Keep my changes')) { resetStore(); open(); showToast('Sample data restored'); }
  });
  window.addEventListener('hashchange', () => { open(); scrollTo(0, 0); });

  const wanted = findOrder(+params.get('order'));
  if (wanted && wanted.slug === R.slug && isOpen(wanted)) lane = wanted.status;
  open();
  if (wanted) { const t = document.querySelector(`.ticket[data-number="${wanted.number}"]`); if (t) { t.scrollIntoView({ block: 'center' }); t.focus({ preventScroll: true }); } }

  watchStore(render);
  setInterval(() => { if (!document.hidden) markSeen(R.slug); }, 1500);
  setInterval(() => { if (view === 'orders' && !document.querySelector('.overlay')) renderOrders(); }, 30000);
  // One more order comes in while you look around, once per visit
  if (!sessionStorage.getItem('feastly_arrived')) setTimeout(() => {
    sessionStorage.setItem('feastly_arrived', '1');
    const pick = picker(Date.now() >>> 0), { status, placed, since, ...fresh } = sampleOrder(R, pick, 'new', Date.now(), 'Delivery', pick.one(GUESTS));
    const o = addOrder({ ...fresh, lines: fresh.lines });
    render(); showToast(`New order #${o.number}`);
  }, 20000);
});
