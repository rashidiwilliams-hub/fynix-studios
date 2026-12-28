// ===========================================================
// Lux Rentals — one list of rentals that every page reads.
// Loaded after data.js and before app.js. Statuses, customer totals, revenue,
// activity and notifications are all worked out from RENTALS, so they cannot disagree.
// Bookings made in the demo are kept in this browser until the end of the day.
// ===========================================================

const LS_STORE = 'luxrentals_demo4';
const REVENUE_DAYS = 90;
const VIP_SPEND = 17000;

const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const daysBetween = (a, b) => Math.round((b - a) / 864e5);
const TODAY = addDays(new Date(), 0);
const isoDay = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
const fromISO = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const cents = n => Math.round(n * 100) / 100;
// Typed text is placed into HTML by the pages, so markup characters are removed here.
const cleanText = (s, max) => String(s || '').replace(/[<>"&`]/g, '').trim().slice(0, max || 80);

/* ---------- What the visitor has done today ---------- */
function loadSaved() {
  try {
    const s = JSON.parse(localStorage.getItem(LS_STORE));
    if (s && s.day === isoDay(TODAY)) return { damage: [], paid: {}, repairs: [], ...s };
  } catch (e) {}
  return { day: isoDay(TODAY), rentals: [], returned: {}, damage: [], paid: {}, repairs: [], requestRental: null };
}
const SAVED = loadSaved();
function save() { try { localStorage.setItem(LS_STORE, JSON.stringify(SAVED)); return true; } catch (e) { return false; } }
function resetDemo() { try { localStorage.removeItem(LS_STORE); sessionStorage.removeItem('luxrentals_flash'); } catch (e) {} }

/* ---------- The rentals ---------- */
const customerByName = name => CUSTOMERS.find(c => c.name.toLowerCase() === cleanText(name).toLowerCase()) || null;

const RENTALS = FLEET.flatMap(v => v.rentals.map(([customerName, first, days, state], i) => {
  const start = addDays(TODAY, first);
  return { id: `${v.plate}-${v.rentals.length - i}`, vehicle: v, customerName, start, end: addDays(start, days), days, amount: cents(v.dailyRate * days), paid: !state, open: state === 'open' };
}));

function addSavedRental(r) {
  const vehicle = FLEET.find(v => v.slug === r.slug);
  if (!vehicle) return null;
  const name = cleanText(r.customer);
  let customer = customerByName(name);
  if (!customer) {
    customer = { slug: 'new-' + r.id.toLowerCase(), name, avatar: '', phone: cleanText(r.phone), email: cleanText(r.email) };
    CUSTOMERS.push(customer);
  }
  const start = fromISO(r.start);
  const rental = { id: r.id, vehicle, customerName: customer.name, start, end: addDays(start, r.days), days: r.days, amount: cents(vehicle.dailyRate * r.days), paid: false, open: true, at: r.at };
  RENTALS.push(rental);
  return rental;
}
function closeRental(rental) {
  const late = Math.max(0, daysBetween(rental.end, TODAY));
  rental.lateFee = cents(late * rental.vehicle.dailyRate * 1.5); // Rental Policy: 1.5x the daily rate per late day
  rental.amount = cents(rental.amount + rental.lateFee);
  rental.end = TODAY;
  rental.open = false;
}

// A damage report flags the part, joins the reports and, if asked, opens a workshop ticket.
function addSavedDamage(d) {
  const vehicle = FLEET.find(v => v.slug === d.slug);
  if (!vehicle) return;
  const today = TODAY.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const photo = String(d.photo || '').startsWith('data:image/jpeg') ? d.photo : '';
  const description = cleanText(d.description, 240);
  DAMAGE_REPORTS.unshift({ id: d.id, vehicle: vehicle.name, slug: d.slug, dateReported: today, description, severity: d.severity, status: 'Open', photo, at: d.at });
  const part = vehicle.partsOverview.find(p => p.part === d.part);
  if (part) Object.assign(part, { condition: d.severity === 'Low' && part.condition !== 'Needs Attention' ? 'Fair' : 'Needs Attention', note: `${description} (${d.id})`, reportId: d.id, photo });
  if (d.workshop) {
    vehicle.inWorkshop = true;
    MAINTENANCE_REPORTS.unshift({ vehicle: vehicle.name, slug: d.slug, serviceType: `${d.part} Repair (${d.id})`, date: today, cost: null, nextDue: 'Not set', status: 'In Progress' });
  }
}

// A finished repair closes the ticket and the open reports, clears the flagged parts and frees the car.
function addSavedRepair({ slug, cost }) {
  const vehicle = FLEET.find(v => v.slug === slug);
  if (!vehicle) return;
  vehicle.inWorkshop = false;
  MAINTENANCE_REPORTS.filter(m => m.slug === slug && m.status === 'In Progress').forEach((m, i) => { m.status = 'Completed'; m.cost = i ? m.cost || 0 : cost; m.nextDue = 'Not needed'; });
  DAMAGE_REPORTS.filter(d => d.slug === slug && d.status === 'Open').forEach(d => { d.status = 'Resolved'; });
  vehicle.partsOverview.filter(p => p.condition === 'Needs Attention' || p.reportId).forEach(p => Object.assign(p, { condition: 'Good', note: 'Repaired and checked today.', reportId: undefined, photo: '' }));
}

/* ---------- Everything the pages show ---------- */
function recompute() {
  const since = addDays(TODAY, -REVENUE_DAYS);
  const newest = (a, b) => b.end - a.end;
  FLEET.forEach(v => {
    const mine = RENTALS.filter(r => r.vehicle === v);
    v.activeRental = mine.find(r => r.open && r.start <= TODAY) || null;
    v.nextRental = mine.filter(r => r.open && r.start > TODAY).sort((a, b) => a.start - b.start)[0] || null;
    v.history = mine.filter(r => !r.open).sort(newest);
    v.status = v.activeRental ? 'Rented' : (v.inWorkshop ? 'Maintenance' : 'Available');
    const recent = mine.filter(r => r.start >= since);
    v.revenue = {
      period: cents(recent.reduce((s, r) => s + r.amount, 0)),
      unpaid: cents(recent.filter(r => !r.paid && !r.open).reduce((s, r) => s + r.amount, 0)),
      maintenanceCost: MAINTENANCE_REPORTS.filter(m => m.slug === v.slug && !(m.day < -REVENUE_DAYS)).reduce((s, m) => s + (m.cost || 0), 0)
    };
  });
  CUSTOMERS.forEach(c => {
    c.rentals = RENTALS.filter(r => r.customerName === c.name).sort(newest);
    c.totalRentals = c.rentals.length;
    c.totalSpent = cents(c.rentals.reduce((s, r) => s + r.amount, 0));
    c.status = c.totalSpent >= VIP_SPEND ? 'VIP' : 'Active';
  });
}
// Revenue and rentals for twelve calendar months, by pickup date. This month joins once it is ten days old, so its bar is never a sliver.
function monthlyRevenue() {
  const skip = TODAY.getDate() < 10 ? 1 : 0;
  const from = i => new Date(TODAY.getFullYear(), TODAY.getMonth() - i, 1);
  return [11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map(k => {
    const i = k + skip, end = i ? from(i - 1) : addDays(TODAY, 1);
    const list = RENTALS.filter(r => r.start >= from(i) && r.start < end);
    return { from: from(i), partial: !i, n: list.length, sum: cents(list.reduce((s, r) => s + r.amount, 0)) };
  });
}
// Share of all car-days in the revenue period that were spent on a rental
function daysOutShare() {
  const since = addDays(TODAY, -REVENUE_DAYS);
  const used = RENTALS.reduce((s, r) => { const a = Math.max(r.start, since), b = Math.min(r.open ? TODAY : r.end, TODAY); return b > a ? s + daysBetween(a, b) : s; }, 0);
  return Math.round(used / (FLEET.length * REVENUE_DAYS) * 100);
}
const unpaidRentals = () => RENTALS.filter(r => !r.open && !r.paid && r.start >= addDays(TODAY, -REVENUE_DAYS));
const rentalState = r => r.open ? (r.start > TODAY ? 'Booked' : (r.end < TODAY ? 'Overdue' : 'Rented')) : (r.paid ? 'Paid' : 'Unpaid');

// Who has the car, in one line. Empty when nobody does.
function whoHasIt(v) {
  const r = v.activeRental;
  if (r) {
    const left = daysBetween(TODAY, r.end);
    return `${r.customerName}, ${left < 0 ? plural(-left, 'day') + ' overdue' : left === 0 ? 'due today' : 'due ' + fmtDate(r.end)}`;
  }
  return v.nextRental ? `Booked ${fmtDate(v.nextRental.start)}, ${v.nextRental.customerName}` : '';
}

// Why a car cannot go out on these dates, or '' when it can.
function bookingConflict(v, start, days) {
  if (v.status === 'Maintenance') return `${v.name} is in the workshop.`;
  const end = addDays(start, days);
  const clash = RENTALS.find(r => {
    if (r.vehicle !== v || !r.open) return false;
    const busyUntil = r.end < TODAY || (r.start <= TODAY && r.end <= TODAY) ? addDays(TODAY, 1) : r.end;
    return start < busyUntil && end > r.start;
  });
  if (!clash) return '';
  const state = rentalState(clash);
  if (state === 'Overdue') return `${v.name} is still out with ${clash.customerName} and overdue.`;
  if (state === 'Booked') return `${v.name} is booked by ${clash.customerName} from ${fmtDate(clash.start)} to ${fmtDate(clash.end)}.`;
  return `${v.name} is out with ${clash.customerName} until ${fmtDate(clash.end)}.`;
}

/* ---------- Actions ---------- */
const snapshot = (v, name) => {
  const c = customerByName(name);
  return { status: v.status, available: FLEET.filter(x => x.status === 'Available').length, rentals: c ? c.totalRentals : 0, isNew: !c, revenue: FLEET.reduce((s, x) => s + x.revenue.period, 0) };
};
function createRental({ slug, customer, phone, email, start, days, fromRequest }) {
  const v = FLEET.find(x => x.slug === slug);
  const before = snapshot(v, customer);
  const row = { id: 'R-' + (2001 + SAVED.rentals.length), slug, customer: cleanText(customer), phone: cleanText(phone), email: cleanText(email), start: isoDay(start), days, at: Date.now() };
  SAVED.rentals.push(row);
  if (fromRequest) SAVED.requestRental = row.id;
  save();
  const rental = addSavedRental(row);
  recompute();
  return { id: row.id, before, after: snapshot(v, rental.customerName) };
}
function createDamage({ slug, part, severity, description, photo, workshop }) {
  const v = FLEET.find(x => x.slug === slug);
  const before = snapshot(v, '');
  const row = { id: 'DR-' + (1085 + SAVED.damage.length), slug, part, severity, description: cleanText(description, 240), photo: photo || '', workshop: !!workshop && !v.activeRental, at: Date.now() };
  SAVED.damage.push(row);
  // A photo can be too big for browser storage. Keep the report and say so.
  let photoLost = false;
  if (!save() && row.photo) { row.photo = ''; photoLost = true; save(); }
  addSavedDamage(row);
  recompute();
  return { id: row.id, slug, part, workshop: row.workshop, photoLost, before, after: snapshot(v, '') };
}
function returnRental(rental) {
  SAVED.returned[rental.id] = Date.now();
  save();
  closeRental(rental);
  recompute();
  return rental;
}

const unpaidTotal = () => cents(unpaidRentals().reduce((s, r) => s + r.amount, 0));
function markPaid(rental) {
  SAVED.paid[rental.id] = Date.now();
  save();
  rental.paid = true;
  recompute();
}
function finishRepair(slug, cost) {
  const row = { slug, cost: cents(cost), at: Date.now() };
  SAVED.repairs.push(row);
  save();
  addSavedRepair(row);
  recompute();
}

/* ---------- Notifications ---------- */
function notifications() {
  const out = RENTALS.filter(r => r.open && r.start <= TODAY && daysBetween(TODAY, r.end) <= 2).sort((a, b) => a.end - b.end).map(r => {
    const left = daysBetween(TODAY, r.end);
    return [`${r.vehicle.name} is ${left < 0 ? plural(-left, 'day') + ' overdue' : left === 0 ? 'due back today' : 'due back in ' + plural(left, 'day')}.`, `With ${r.customerName}`, r.vehicle.slug];
  });
  MAINTENANCE_REPORTS.filter(m => m.status === 'In Progress').slice(0, 2).forEach(m => out.push([`${m.vehicle}: ${m.serviceType.toLowerCase()} in progress.`, `Since ${m.date}`, m.slug]));
  return out;
}

/* ---------- Start up ---------- */
const dayLabel = n => addDays(TODAY, n).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
DAMAGE_REPORTS.forEach(d => { d.dateReported = dayLabel(d.day); });
MAINTENANCE_REPORTS.forEach(m => { m.date = dayLabel(m.day); m.nextDue = m.nextDueDay === null ? 'Not needed' : dayLabel(m.nextDueDay); });
// Damage and repairs are replayed in the order they happened
[...SAVED.damage.map(d => [d.at, () => addSavedDamage(d)]), ...SAVED.repairs.map(r => [r.at, () => addSavedRepair(r)])].sort((a, b) => a[0] - b[0]).forEach(e => e[1]());
SAVED.rentals.forEach(addSavedRental);
RENTALS.forEach(r => { if (SAVED.returned[r.id]) closeRental(r); if (SAVED.paid[r.id]) r.paid = true; });
recompute();

// The sample WhatsApp request on the dashboard
const REQUEST = { slug: 'toyota-gr-supra', customer: 'Daniel Cross', days: 3, text: 'Hi, is the Supra free today? I need it for 3 days. Daniel' };
