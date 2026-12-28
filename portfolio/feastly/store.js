// Nyam: the one shared record behind every page. Orders, bookings and menu
// changes live here (in this browser), so the customer pages and the restaurant
// workspace always show the same thing. Loads after data.js.

const STORE_KEY = 'feastly_store';
const SEEN_KEY = 'feastly_seen'; // when each restaurant's workspace was last on screen
const DELIVERY_FEE = 500;
const MIN = 60000;

const FLOW = {
  'Delivery': ['new', 'cooking', 'ready', 'out', 'done'],
  'Dine In': ['new', 'cooking', 'ready', 'done'],
  'Takeaway': ['new', 'cooking', 'ready', 'done']
};
const RIDERS = ['Kevin D.', 'Shanice R.', 'Omar P.', 'Leon T.', 'Tricia M.', 'Ravi S.', 'Andre G.', 'Nadia K.', 'Joel B.', 'Simone H.'];
const GUESTS = ['Alicia M.', 'Troy B.', 'Sarah K.', 'Dexter P.', 'Vanessa R.', 'Imran H.', 'Keisha L.', 'Daniel F.', 'Reshma S.', 'Colin A.', 'Natasha W.', 'Jamal E.', 'Anita D.', 'Marlon C.', 'Joy T.', 'Ryan O.'];
const PLACES = ['Lamaha Street', 'Quamina Street', 'Thomas Street', 'Middle Street', 'New Market Street', 'Almond Street', 'Anira Street', 'Laluni Street', 'Crown Street', 'Irving Street'];
const NOTES = ['Extra pepper sauce on the side', 'No onions, please', 'Please pack the sauce separately', 'Call at the gate'];
const PARTY_NOTES = ['Birthday dinner', 'High chair, please', 'A quiet table if possible', ''];

const orderSum = lines => lines.reduce((n, [, qty, price]) => n + qty * price, 0);
const foodValue = o => o.sub - o.off;              // what the restaurant sells
const isOpen = o => o.status !== 'done' && o.status !== 'declined';
const hashText = str => [...str].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 0);
const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// The same "random" picks every time, so sample data stays steady
function picker(seed) {
  let s = seed || 1;
  const next = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  return { num: (a, b) => a + Math.floor(next() * (b - a + 1)), one: list => list[Math.floor(next() * list.length)] };
}

function sampleOrder(r, pick, status, placed, mode, name) {
  const first = pick.one(r.menu), second = pick.one(r.menu.filter(d => d !== first));
  const lines = [[first.id, pick.num(1, 2), first.price]];
  if (pick.num(0, 2)) lines.push([second.id, 1, second.price]);
  const sub = orderSum(lines), fee = mode === 'Delivery' ? DELIVERY_FEE : 0;
  return { slug: r.slug, name, mode, lines, sub, fee, off: 0, total: sub + fee, status, placed, since: placed,
    address: mode === 'Delivery' ? `${pick.num(4, 160)} ${pick.one(PLACES)}` : '', note: pick.num(0, 3) ? '' : pick.one(NOTES), rider: null };
}

function seedStore() {
  const now = Date.now(), midnight = new Date().setHours(0, 0, 0, 0);
  const window = Math.min(now - midnight, 9 * 60 * MIN); // finished orders stay inside today
  const orders = [], bookings = [], modes = ['Delivery', 'Takeaway', 'Delivery', 'Dine In'];
  let riders = 0;
  RESTAURANTS.forEach((r, k) => {
    const pick = picker(hashText(r.slug)), lead = k === 0;
    let g = pick.num(0, 15);
    const add = (status, ago, mode) => {
      const o = sampleOrder(r, pick, status, Math.max(midnight, now - ago), mode, GUESTS[g++ % GUESTS.length]);
      if (mode === 'Delivery' && (status === 'out' || status === 'done')) o.rider = RIDERS[status === 'out' ? riders++ : pick.num(0, 9)];
      orders.push(o);
    };
    add('new', 2 * MIN, 'Delivery');
    if (lead) add('new', 4 * MIN, 'Takeaway');
    add('cooking', 11 * MIN, 'Dine In');
    if (lead || k % 2) add('cooking', 14 * MIN, 'Delivery');
    add('ready', 21 * MIN, k % 3 ? 'Takeaway' : 'Delivery');
    if (k % 2 === 0) add('out', 32 * MIN, 'Delivery');
    const done = lead ? 11 : pick.num(5, 10);
    for (let i = 1; i <= done; i++) add('done', Math.min(45 * MIN, window / 4) + (window * 0.72 * i) / done, modes[i % 4]);

    const base = new Date(); if (base.getHours() >= 16) base.setDate(base.getDate() + 1);
    const later = new Date(base); later.setDate(later.getDate() + 1);
    [['pending', base, '19:00', 4], ['pending', later, '18:30', 2], ['confirmed', base, '18:00', 2], ['confirmed', base, '20:00', 6], ['confirmed', later, '19:30', 3]].forEach(([status, day, time, party], i) =>
      bookings.push({ id: `${r.slug}-${i}`, slug: r.slug, name: GUESTS[g++ % GUESTS.length], party, date: dayKey(day), time, notes: PARTY_NOTES[(i + k) % 4], status, since: now }));
  });
  orders.sort((a, b) => a.placed - b.placed).forEach((o, i) => { o.number = 2101 + i; });
  return { made: now, day: dayKey(new Date()), orders, bookings, menu: {} };
}

/* ---------- Reading and saving ---------- */
let storeCache = null;
function readStore() {
  if (storeCache) return storeCache;
  let s = null;
  try { s = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) {}
  // Start fresh each day, or after a few hours, so waiting times stay believable
  if (!s || !s.orders || s.day !== dayKey(new Date()) || Date.now() - s.made > 3 * 60 * MIN) {
    const fresh = seedStore();
    if (s && s.bookings) fresh.bookings.push(...s.bookings.filter(b => b.mine && b.date >= fresh.day));
    s = fresh;
    localStorage.setItem(STORE_KEY, JSON.stringify(s));
  }
  storeCache = s;
  applyMenu();
  return s;
}
function changeStore(edit) {
  storeCache = null; // always edit the latest copy: another tab may have saved
  const s = readStore(), result = edit(s);
  localStorage.setItem(STORE_KEY, JSON.stringify(s));
  applyMenu();
  return result;
}
function resetStore() {
  ['feastly_cart', SEEN_KEY, STORE_KEY].forEach(k => localStorage.removeItem(k));
  sessionStorage.removeItem('feastly_ordered');
  storeCache = null;
  readStore();
}
// Price changes and sold-out dishes set by a restaurant show up everywhere
function applyMenu() {
  RESTAURANTS.forEach(r => r.menu.forEach(d => {
    if (d.basePrice === undefined) d.basePrice = d.price;
    const c = (storeCache.menu[r.slug] || {})[d.id] || {};
    d.price = c.price || d.basePrice;
    d.out = !!c.out;
  }));
}
function changeDish(slug, id, change) {
  changeStore(s => {
    const m = s.menu[slug] = s.menu[slug] || {};
    m[id] = { ...m[id], ...change };
  });
}

/* ---------- Orders ---------- */
function addOrder(order) {
  return changeStore(s => {
    const o = { rider: null, note: '', status: 'new', placed: Date.now(), since: Date.now(), ...order };
    o.number = Math.max(2100, ...s.orders.map(x => x.number)) + 1;
    s.orders.push(o);
    return o;
  });
}
const freeRiders = s => RIDERS.filter(name => !s.orders.some(o => o.status === 'out' && o.rider === name));
function step(s, o, at) {
  const flow = FLOW[o.mode];
  o.status = flow[flow.indexOf(o.status) + 1];
  o.since = at;
  if (o.status === 'out' && !o.rider) o.rider = freeRiders(s)[0] || RIDERS[0];
}
// "from" guards against moving an order twice when it already changed elsewhere
function moveOrder(number, from, change) {
  return changeStore(s => {
    const o = s.orders.find(x => x.number === number);
    if (!o || o.status !== from) return null;
    Object.assign(o, change, { hands: true });
    if (change && change.status) o.since = Date.now(); else step(s, o, Date.now());
    return o;
  });
}
const findOrder = number => readStore().orders.find(o => o.number === number);
// The visitor's latest order, for tracking (from one kitchen, or from any)
function myOrder(slug) {
  return readStore().orders.filter(o => o.mine && (!slug || o.slug === slug) && Date.now() - o.placed < 60 * MIN).pop() || null;
}

/* ---------- Things that move by themselves ----------
   A visitor who never opens the restaurant side still gets their order and their
   booking reply. While the workspace is on screen, the restaurant decides. */
const QUICK = { new: 12000, cooking: 9000, ready: 7000, out: 14000 };
const seen = () => { try { return JSON.parse(localStorage.getItem(SEEN_KEY)) || {}; } catch (e) { return {}; } };
function markSeen(slug) { localStorage.setItem(SEEN_KEY, JSON.stringify({ ...seen(), [slug]: Date.now() })); }

function settle() {
  const now = Date.now(), look = seen();
  const wait = (x, quick) => {
    const last = look[x.slug] || 0;
    return { from: Math.max(x.since, last), hold: x.hands || now - last < 10 * MIN ? 45000 : quick };
  };
  const due = o => {
    if (!isOpen(o)) return 0;
    if (o.status === 'out') { // the rider finishes the trip, or the platform marks it delivered
      const last = look.platform || 0;
      return o.mine || o.hands ? Math.max(o.since, last) + (now - last < 10 * MIN ? 45000 : QUICK.out) : 0;
    }
    if (!o.mine) return 0;
    const w = wait(o, QUICK[o.status]);
    return w.from + w.hold;
  };
  const bookingDue = b => { if (!b.mine || b.status !== 'pending') return 0; const w = wait(b, 10000); return w.from + w.hold; };
  const s = readStore();
  if (!s.orders.some(o => due(o) && due(o) <= now) && !s.bookings.some(b => bookingDue(b) && bookingDue(b) <= now)) return false;
  changeStore(st => {
    st.orders.forEach(o => { let t; while ((t = due(o)) && t <= now) step(st, o, t); });
    st.bookings.forEach(b => { const t = bookingDue(b); if (t && t <= now) { b.status = 'confirmed'; b.since = t; } });
  });
  return true;
}
// Runs "render" whenever the record changes, here or in another tab
function watchStore(render) {
  setInterval(() => { if (settle()) render(); }, 1000);
  window.addEventListener('storage', e => { if (e.key === STORE_KEY || e.key === null) { storeCache = null; readStore(); render(); } });
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
}

const ago = t => { const m = Math.floor((Date.now() - t) / MIN); return m < 1 ? 'Just now' : m < 60 ? `${m} min ago` : `${Math.floor(m / 60)} hr ${m % 60} min ago`; };
const when = b => new Date(`${b.date}T${b.time}`).toLocaleString('en-US', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });

settle();
readStore();
