// The one shared record behind every Regent page: listings, orders, stock and ratings.
// It lives in this browser, so the buyer's side and the seller's side always agree.
const STORE_KEY = 'regent_market', CART_KEY = 'regent_cart';
const HOUR = 3600000, DAY = 24 * HOUR, LOW = 5;
const SEED = 2; // raise this when the sample data changes, so browsers load the new set
const STATUS = { new: 'New', packing: 'Packing', out: 'On the way', done: 'Delivered', cancelled: 'Cancelled' };
const NEXT = { new: ['packing', 'Start packing'], packing: ['out', 'Send it out'], out: ['done', 'Mark delivered'] };

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => 'US$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const round2 = n => Math.round(n * 100) / 100;
const count = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const shortDate = t => new Date(t).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' });
const ago = t => { const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.floor(m / 60)} hr ago` : m < 2880 ? 'yesterday' : `${Math.floor(m / 1440)} days ago`; };
const longDate = t => new Date(t).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });

/* ---------- Sample orders ---------- */
function seedStore() {
  const now = Date.now(), orders = [];
  const add = (hoursAgo, status, name, address, items) => {
    const lines = items.map(([id, qty, opt]) => { const p = BASE_PRODUCTS.find(x => x.id === id); return { id, name: p.name, opt: opt || '', qty, price: unitPrice(p, opt) }; });
    const parcels = splitParcels(lines, id => BASE_PRODUCTS.find(x => x.id === id)).map(x => ({ ...x, status }));
    orders.push({ name, address, placed: now - hoursAgo * HOUR, parcels, total: orderTotal(parcels) });
  };
  add(0.4, 'new', 'Priya Shah', '22 Station Road', [['studio-headphones', 1]]);
  add(1.5, 'new', 'Tom Okafor', '5 Bridge Close', [['canvas-backpack', 1], ['big-bear', 2]]);
  add(2.2, 'new', 'Hana Sato', '9 Quay Street', [['yellowed-paperbacks-set-of-5', 1]]);
  add(3, 'new', 'Elena Novak', '3 Garden Terrace', [['marlow-armchair', 2], ['acoustic-guitar', 1]]);
  add(9, 'packing', 'Marcus Bell', '81 Canal Street', [['arc-console', 1, '1 TB'], ['trail-truck', 1]]);
  add(20, 'packing', 'Grace Lin', '18 Park View', [['court-runners', 1, '8'], ['steel-pan-set', 1], ['three-person-tent', 1]]);
  add(27, 'packing', 'Ben Carter', '66 North Road', [['waxed-canvas-satchel', 1]]);
  add(28, 'out', 'Sofia Marin', '40 Hill Rise', [['field-pack', 1], ['green-rotary-phone', 1]]);
  add(33, 'out', 'Jonah Reid', '7 Mill Lane', [['slate-phone', 1, '256 GB'], ['square-shades', 1]]);
  add(55, 'done', 'Priya Shah', '22 Station Road', [['cloud-headphones', 2], ['copper-kettle', 1]]);
  add(77, 'done', 'Daniel Frost', '12 Elm Court', [['harbour-sofa', 1], ['table-cutlery', 1]]);
  add(96, 'done', 'Nadia Karim', '2 Orchard Walk', [['white-roller-skates', 1]]);
  add(101, 'done', 'Grace Lin', '18 Park View', [['glow-set', 1], ['big-bear', 1]]);
  // The visitor's own orders, so the Orders page has something to follow. One status for each parcel.
  const mine = (hoursAgo, statuses, items, rated) => { add(hoursAgo, 'new', 'Alex Morgan', '14 Orchard Row', items); const o = orders[orders.length - 1]; o.mine = true; o.parcels.forEach((x, i) => { x.status = statuses[i]; }); if (rated) o.rated = rated; };
  mine(5, ['new'], [['mint-stand-mixer', 1], ['espresso-cups-set-of-4', 1]]);
  mine(30, ['out', 'packing'], [['belt-drive-record-player', 1], ['vinyl-records-box-of-12', 1], ['pleated-table-lamp', 1]]);
  mine(52, ['out'], [['cream-lace-up-boots', 1, '8'], ['butter-yellow-bag', 1]]);
  mine(9 * 24, ['done', 'done'], [['glow-smart-speaker', 1], ['big-box-of-bricks', 2]], { 'glow-smart-speaker': 5 });
  mine(23 * 24, ['done'], [['tennis-rackets-pair', 1], ['sport-bottles-pair', 1]]);
  mine(41 * 24, ['done', 'cancelled'], [['cast-iron-skillet', 1], ['brass-horn-gramophone', 1]], { 'cast-iron-skillet': 4 });
  mine(66 * 24, ['done'], [['handwoven-rug', 1], ['carved-clay-teapot', 1]], { 'handwoven-rug': 5, 'carved-clay-teapot': 5 });
  orders.sort((a, b) => a.placed - b.placed).forEach((o, i) => { o.no = 2041 + i; });
  const ratings = {}; orders.forEach(o => Object.entries(o.rated || {}).forEach(([id, n]) => (ratings[id] = ratings[id] || []).push(n)));
  return { v: SEED, day: new Date().toDateString(), orders, changes: {}, added: [], ratings };
}

/* ---------- Reading and saving ---------- */
let cache = null;
function readStore() {
  if (cache) return cache;
  try { cache = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) {}
  if (!cache || !cache.orders) { cache = seedStore(); save(cache); }
  else if (cache.v !== SEED || cache.day !== new Date().toDateString()) { // fresh sample orders each day, but keep what the visitor listed
    const kept = cache.added; cache = seedStore(); cache.added = kept; save(cache);
  }
  return cache;
}
function save(s) { try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }
// Returns false if the browser could not save (for example, storage is full)
function changeStore(edit) {
  cache = null; // always edit the latest copy: another tab may have saved
  const s = readStore(), result = edit(s);
  if (!save(s)) { cache = null; return false; }
  return result === undefined ? true : result;
}
function resetStore() { localStorage.removeItem(STORE_KEY); localStorage.removeItem(CART_KEY); cache = null; readStore(); }
function watchStore(render) {
  window.addEventListener('storage', e => { if (e.key === STORE_KEY || e.key === CART_KEY || e.key === null) { cache = null; render(); } });
  window.addEventListener('pageshow', e => { if (e.persisted) { cache = null; render(); } });
}

/* ---------- Listings ---------- */
const allProducts = () => { const s = readStore(); return s.added.concat(BASE_PRODUCTS).map(p => ({ ...p, ...s.changes[p.id] })); };
const findProduct = id => allProducts().find(p => p.id === id);
const forSale = () => allProducts().filter(p => !p.hidden);
function unitPrice(p, opt) { const i = p.option ? p.option.items.indexOf(opt) : -1; return p.price + ((p.option && p.option.add && p.option.add[Math.max(0, i)]) || 0); }
const changeProduct = (id, change) => changeStore(s => { s.changes[id] = { ...s.changes[id], ...change }; });
const addProduct = p => changeStore(s => { s.added.unshift(p); });
const removeProduct = id => changeStore(s => { if (s.added.some(p => p.id === id)) { s.added = s.added.filter(p => p.id !== id); delete s.changes[id]; } else s.changes[id] = { hidden: true, gone: true }; });
const arrives = p => shortDate(Date.now() + (p.days || 4) * DAY);
const ratingOf = id => { const r = readStore().ratings[id] || []; return r.length ? { n: r.length, avg: r.reduce((a, b) => a + b, 0) / r.length } : null; };
function search({ q = '', cat = '', deals, seller, used, sort } = {}) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = forSale().filter(p => (!cat || p.cat === cat) && (!deals || p.was > p.price) && (!seller || p.seller === seller) && (!used || (used === 'used') === !!p.used)
    && words.every(w => `${p.name} ${p.cat} ${p.desc} ${SELLERS[p.seller].name}`.toLowerCase().includes(w.length > 3 ? w.replace(/s$/, '') : w)));
  if (sort === 'low') list.sort((a, b) => a.price - b.price);
  if (sort === 'high') list.sort((a, b) => b.price - a.price);
  return list;
}

/* ---------- Orders: one payment, one parcel for each seller ---------- */
function splitParcels(lines, find) {
  const by = {};
  lines.forEach(l => { const p = find(l.id); (by[p.seller] = by[p.seller] || { seller: p.seller, lines: [], ship: 0 }).lines.push(l); by[p.seller].ship = Math.max(by[p.seller].ship, p.ship || 0); });
  return Object.values(by).map(x => ({ ...x, sub: round2(x.lines.reduce((n, l) => n + l.price * l.qty, 0)) }));
}
const orderTotal = parcels => round2(parcels.reduce((n, x) => n + x.sub + x.ship, 0));
const sellerGets = parcel => round2(parcel.sub * (1 - FEE) + parcel.ship);
function moveStock(s, lines, sign) {
  lines.forEach(l => {
    const base = s.added.concat(BASE_PRODUCTS).find(p => p.id === l.id);
    if (!base) return;
    const c = s.changes[l.id] = { ...s.changes[l.id] };
    c.stock = Math.max(0, (c.stock === undefined ? base.stock : c.stock) + sign * l.qty);
  });
}
function addOrder(order) {
  return changeStore(s => {
    const o = { placed: Date.now(), ...order, no: Math.max(...s.orders.map(x => x.no)) + 1 };
    o.parcels = o.parcels.map(x => ({ ...x, status: 'new' }));
    o.parcels.forEach(x => moveStock(s, x.lines, -1));
    s.orders.push(o);
    return o;
  });
}
const findOrder = no => readStore().orders.find(o => o.no === Number(no));
// "from" stops a parcel moving twice when it already changed in another tab
function moveParcel(no, seller, from, to) {
  return changeStore(s => {
    const o = s.orders.find(x => x.no === Number(no)), x = o && o.parcels.find(p => p.seller === seller);
    if (!x || x.status !== from) return false;
    if (to === 'cancelled') moveStock(s, x.lines, 1);
    x.status = to;
    return x;
  });
}
const rate = (no, id, stars) => changeStore(s => { const o = s.orders.find(x => x.no === Number(no)); o.rated = { ...o.rated, [id]: stars }; (s.ratings[id] = s.ratings[id] || []).push(stars); });

/* ---------- Cart ---------- */
function getCart() {
  let c = []; try { c = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) {}
  const left = {};
  return c.map(l => ({ ...l, p: findProduct(l.id) })).filter(l => l.p && !l.p.hidden).map(l => { // never more than the stock that is left
    const room = left[l.id] === undefined ? l.p.stock : left[l.id]; l.qty = Math.min(l.qty, room); left[l.id] = room - l.qty; return l;
  }).filter(l => l.qty > 0);
}
function setCart(id, opt, qty) {
  const c = getCart().map(({ id, opt, qty }) => ({ id, opt, qty })), line = c.find(l => l.id === id && l.opt === opt);
  const p = findProduct(id), others = c.filter(l => l.id === id && l.opt !== opt).reduce((n, l) => n + l.qty, 0), q = Math.max(0, Math.min(qty, p.stock - others));
  if (line) line.qty = q; else c.push({ id, opt, qty: q });
  try { localStorage.setItem(CART_KEY, JSON.stringify(c.filter(l => l.qty > 0))); } catch (e) {}
  return q;
}
const inCart = (id, opt) => (getCart().find(l => l.id === id && l.opt === opt) || { qty: 0 }).qty;
const cartCount = () => getCart().reduce((n, l) => n + l.qty, 0);
const cartParcels = () => splitParcels(getCart().map(l => ({ id: l.id, name: l.p.name, opt: l.opt, qty: l.qty, price: unitPrice(l.p, l.opt) })), findProduct);
const emptyCart = () => localStorage.removeItem(CART_KEY);

/* ---------- Shared bits of page ---------- */
const MARK = '<svg class="mark" viewBox="0 0 30 22" aria-hidden="true"><path fill="currentColor" d="M0 22V10a4 4 0 0 1 8 0v12zM11 22V5a4 4 0 0 1 8 0v17zM22 22V13a4 4 0 0 1 8 0v9z"/></svg>';
const link = p => `product.html?id=${encodeURIComponent(p.id)}`;
const catLink = c => `index.html?cat=${encodeURIComponent(c)}`;
function picture(p, eager) {
  if (!p.img) return `<span class="pic none" aria-hidden="true">${esc(p.name.charAt(0).toUpperCase())}</span>`;
  return `<img class="pic ${p.photo ? 'photo' : 'cutout'}" src="${p.img}" alt=""${eager ? '' : ' loading="lazy"'}>`;
}
const priceHTML = p => `<span class="cost">${p.option && p.option.add ? 'From ' : ''}${money(p.price)}${p.was > p.price ? ` <s><span class="sr-only">was </span>${money(p.was)}</s>` : ''}</span>`;
function cardHTML(p) {
  const note = p.stock === 0 ? 'Sold out' : p.was > p.price ? `Save ${money(p.was - p.price)}` : p.used ? 'Used' : p.stock <= LOW ? `Only ${p.stock} left` : '';
  return `<li class="card${p.stock ? '' : ' sold'}" style="--tone:${p.tone || '#eceef2'}"><a href="${link(p)}"><span class="card-pic">${picture(p)}${note ? `<em class="note${p.was > p.price && p.stock ? ' save' : ''}">${note}</em>` : ''}</span><b>${esc(p.name)}</b>${priceHTML(p)}<small>${p.seller === 'you' ? 'Sold by you' : esc(SELLERS[p.seller].name)}</small></a></li>`;
}
const stepper = (key, qty, max, label, min = 0) => `<div class="stepper" role="group" aria-label="${esc(label)}"><button type="button" data-k="${esc(key)}-" data-step="-1" aria-label="Fewer"${qty <= min ? ' disabled' : ''}>&minus;</button><span>${qty}</span><button type="button" data-k="${esc(key)}+" data-step="1" aria-label="More"${qty >= max ? ' disabled' : ''}>+</button></div>`;
// Re-draws part of a page without losing the visitor's place on the keyboard
function redraw(el, html) {
  const k = el.contains(document.activeElement) && document.activeElement.dataset.k;
  el.innerHTML = html;
  if (k) { const again = el.querySelector(`[data-k="${CSS.escape(k)}"]`); if (again) again.focus({ preventScroll: true }); }
}
let sayTimer;
function say(text) { const t = $('#say'); t.textContent = text; t.classList.add('show'); clearTimeout(sayTimer); sayTimer = setTimeout(() => t.classList.remove('show'), 3200); }
['regent_store', 'regent_bags'].forEach(k => localStorage.removeItem(k)); // left over from an earlier version
