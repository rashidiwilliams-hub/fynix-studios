// One record for the whole demo. Every page reads the same jobs, tasks, hours and invoices,
// so a change on one page shows up on the others.

const KEY = 'flowspace_v3';
const STAGES = [
  ['planned', 'Planned'], ['working', 'In progress'], ['approval', 'With client'],
  ['approved', 'Ready to bill'], ['invoiced', 'Invoiced'], ['paid', 'Paid']
];
const PAY_DAYS = 30;
const stageName = (s) => (STAGES.find((x) => x[0] === s) || ['', ''])[1];
const stageIndex = (s) => STAGES.findIndex((x) => x[0] === s);

let uid = 0;
const newId = (p) => p + '-' + Date.now().toString(36) + (uid++).toString(36);

function makeTask([title, who, plan, due, done, hours]) {
  return { id: newId('t'), title, who, plan, due, done: !!done, hours: (hours || []).map(([h, day]) => ({ h, day, who })) };
}
function seed() {
  let no = 1038;
  const jobs = SEED_JOBS.map((j) => ({ ...j, costs: j.costs.map(([label, amount]) => ({ label, amount })), tasks: j.tasks.map(makeTask), log: [] }));
  jobs.forEach((j) => { // a short history that matches where each sample job stands
    const at = stageIndex(j.stage), first = Math.min(-1, ...j.tasks.flatMap((t) => t.hours.map((e) => e.day)));
    if (j.stage === 'paid') j.log.push({ text: `${usd(j.price)} received from ${j.client}`, day: j.since });
    if (j.stage === 'invoiced') j.log.push({ text: 'Invoice sent', day: j.since });
    if (at >= 3) j.log.push({ text: `${j.client} approved the work`, day: j.stage === 'approved' ? j.since : j.due + 1 });
    if (j.stage === 'approval') j.log.push({ text: `Sent to ${j.client} for approval`, day: j.since });
    if (at >= 1) j.log.push({ text: 'Work started', day: first });
    j.log.push({ text: `${j.client} accepted the quote`, day: first - 3 });
  });
  ['books', 'dental', 'energy'].forEach((id) => { jobs.find((j) => j.id === id).invoice = no++; });
  return { company: 'Bryant Projects', target: 25, nextInvoice: no, rates: {}, jobs, requests: SEED_REQUESTS.map((r) => ({ ...r })) };
}
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.jobs) && Array.isArray(s.requests)) return s; } catch (e) { /* start fresh */ }
  return seed();
}
let db = load();
function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* private window: keep going in memory */ } }
function resetDemo() { db = seed(); save(); }

const person = (id) => PEOPLE.find((p) => p.id === id) || PEOPLE[0];
const crew = () => PEOPLE.filter((p) => !p.boss);
const rate = (id) => db.rates[id] !== undefined ? db.rates[id] : person(id).rate;
const jobById = (id) => db.jobs.find((j) => j.id === id);
const sum = (list, f) => list.reduce((n, x) => n + f(x), 0);

const taskHours = (t) => sum(t.hours, (e) => e.h);
const isLive = (j) => stageIndex(j.stage) < stageIndex('invoiced');

// The one money calculation. Used by every page.
//   spent = hours worked x each person's hourly cost, plus other costs
//   left  = planned hours still to work on unfinished tasks
function money(j) {
  const work = sum(j.tasks, (t) => sum(t.hours, (e) => e.h * rate(e.who)));
  const other = sum(j.costs, (c) => c.amount);
  const left = sum(j.tasks, (t) => t.done ? 0 : Math.max(0, t.plan - taskHours(t)) * rate(t.who));
  const cost = work + other + left;
  const profit = j.price - cost;
  return { price: j.price, work, other, left, cost, profit, margin: j.price ? Math.round(profit / j.price * 100) : 0 };
}
function health(j) { const m = money(j); return m.profit < 0 ? 'loss' : m.margin < db.target ? 'low' : 'good'; }

const liveJobs = () => db.jobs.filter(isLive);
const allTasks = () => db.jobs.flatMap((j) => j.tasks.map((t) => ({ job: j, t })));
const openTasks = () => allTasks().filter(({ job, t }) => !t.done && isLive(job));
const hoursLastWeek = (who) => sum(allTasks(), ({ t }) => sum(t.hours, (e) => e.who === who && e.day > -7 ? e.h : 0));
const hoursAhead = (who) => sum(openTasks(), ({ t }) => t.who === who ? Math.max(0, t.plan - taskHours(t)) : 0);
const invoiceDue = (j) => j.since + PAY_DAYS;
const isLate = (j) => j.stage === 'invoiced' && invoiceDue(j) < 0;

// What needs the owner today, worked out from the record
function attention() {
  const out = [];
  db.jobs.forEach((j) => {
    const m = money(j);
    if (isLate(j)) out.push({ kind: 'loss', art: 'clock', job: j, title: `${j.client} owes ${usd(j.price)}`, text: `Invoice ${j.invoice} is ${days(-invoiceDue(j))} late` });
    if (isLive(j) && m.profit < 0) out.push({ kind: 'loss', art: 'down', job: j, title: `${j.name} is losing ${usd(-m.profit)}`, text: 'Work and costs have passed the price' });
    else if (isLive(j) && m.margin < db.target) out.push({ kind: 'low', art: 'down', job: j, title: `${j.name} is down to ${m.margin}% profit`, text: `Your target is ${db.target}%` });
    if (j.stage === 'approved') out.push({ kind: 'good', art: 'bill', job: j, title: `Bill ${j.client} ${usd(j.price)}`, text: 'Approved and not invoiced yet' });
    if (j.stage === 'approval' && j.since <= -3) out.push({ kind: 'low', art: 'chat', job: j, title: `${j.client} hasn't approved yet`, text: `Sent ${days(-j.since)} ago` });
  });
  const order = { loss: 0, good: 1, low: 2 };
  return out.sort((a, b) => order[a.kind] - order[b.kind]);
}

// ---- Changes ----
function note(j, text) { j.log = j.log || []; j.log.unshift({ text, day: 0 }); }
function addTask(jobId, { title, who, plan, due }) {
  const j = jobById(jobId), t = { id: newId('t'), title, who, plan, due, done: false, hours: [], added: Date.now() };
  j.tasks.push(t); note(j, `Task added: ${title}`); save(); return t;
}
function setStage(j, stage) { j.stage = stage; j.since = 0; }
function startWork(j) { setStage(j, 'working'); note(j, 'Work started'); save(); }
function sendForApproval(j) { setStage(j, 'approval'); note(j, `Sent to ${j.client} for approval`); save(); }
function clientApproves(j) { setStage(j, 'approved'); note(j, `${j.client} approved the work`); save(); }
function clientAsks(j, text) {
  setStage(j, 'working');
  const t = { id: newId('t'), title: text, who: j.lead === 'victoria' ? 'camila' : j.lead, plan: 6, due: 2, done: false, hours: [] };
  j.tasks.push(t); note(j, `${j.client} asked for a change: ${text}`); save();
}
function sendInvoice(j) { j.invoice = db.nextInvoice++; setStage(j, 'invoiced'); note(j, `Invoice ${j.invoice} sent`); save(); }
function markPaid(j) { setStage(j, 'paid'); note(j, `${usd(j.price)} received from ${j.client}`); save(); }
function acceptRequest(r, { name, price, due, lead }) {
  const j = { id: newId('j'), name, client: r.client, lead, stage: 'planned', price, due, about: r.message,
    costs: (r.costs || []).map(([label, amount]) => ({ label, amount })), tasks: (r.tasks || []).map(makeTask), log: [], art: r.art || 'wave' };
  db.jobs.unshift(j); db.requests = db.requests.filter((x) => x.id !== r.id);
  note(j, `Request from ${r.client} became a job`); save(); return j;
}

// ---- Words and numbers ----
function usd(n) { const r = Math.round(n); return (r < 0 ? '−$' : '$') + Math.abs(r).toLocaleString('en-US'); }
function days(n) { return n + (n === 1 ? ' day' : ' days'); }
function hrs(n) { return (Math.round(n * 10) / 10).toLocaleString('en-US') + 'h'; }
function dateOf(offset) { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + offset); }
function dateText(offset) { return dateOf(offset).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
function dueText(offset) {
  if (offset === 0) return 'Today';
  if (offset === 1) return 'Tomorrow';
  if (offset < 0) return days(-offset) + ' late';
  return dateText(offset);
}
function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
