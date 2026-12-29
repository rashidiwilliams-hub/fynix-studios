// The frame around every page: header, search, pop-ups, messages and shared pieces.

const ICON = (d, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  search: ICON('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.500-4.500"/>'),
  close: ICON('<path d="M18 6 6 18M6 6l12 12"/>'),
  check: ICON('<path d="M20 6 9 17l-5-5"/>', 16),
  clock: ICON('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 18),
  edit: ICON('<path d="M4 20h4L19 9l-4-4L4 16v4Z"/>', 18),
  plus: ICON('<path d="M12 5v14M5 12h14"/>'),
  arrow: ICON('<path d="M5 12h14M13 6l6 6-6 6"/>', 18),
  home: ICON('<rect x="4" y="4" width="7" height="9" rx="1.500"/><rect x="13" y="4" width="7" height="5" rx="1.500"/><rect x="13" y="11" width="7" height="9" rx="1.500"/><rect x="4" y="15" width="7" height="5" rx="1.500"/>'),
  jobs: ICON('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>'),
  team: ICON('<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20a6.500 6.500 0 0 1 13 0M16 4.800a3.500 3.500 0 0 1 0 6.400M18.500 14.500a6.500 6.500 0 0 1 3 5.500"/>'),
  money: ICON('<rect x="3" y="6" width="18" height="13" rx="2"/><circle cx="12" cy="12.500" r="2.500"/><path d="M6.500 12.500h.01M17.500 12.500h.01"/>'),
  gear: ICON('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'),
  down: ICON('<path d="m3 7 6 6 4-4 8 8M21 11v6h-6"/>', 18),
  chat: ICON('<path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/>', 18),
  bill: ICON('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2ZM9 8h6M9 12h6"/>', 18),
  next: ICON('<path d="m9 6 6 6-6 6"/>', 16),
  back: ICON('<path d="M19 12H5M11 6l-6 6 6 6"/>', 18),
  file: ICON('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>')
};
const PAGE = document.body.dataset.page;
const app = document.getElementById('app');
const firstName = (id) => person(id).name.split(' ')[0];
const face = (id, size = 32) => `<img class="face" src="assets/images/team/${person(id).photo}.jpg" width="${size}" height="${size}" alt="" loading="lazy">`;
const jobLink = (j) => `job.html?id=${encodeURIComponent(j.id)}`;
const peopleOptions = (pick) => crew().map((p) => `<option value="${p.id}"${p.id === pick ? ' selected' : ''}>${p.name}, ${p.role}</option>`).join('');
const isoOf = (off) => { const d = dateOf(off); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const offsetOf = (iso) => { const [y, m, d] = iso.split('-').map(Number); return Math.round((new Date(y, m - 1, d) - dateOf(0)) / 864e5); };

// The bar that explains a job: money spent, work still to do, and what is left as profit
function moneyBar(j, scale, key) {
  const m = money(j), spent = m.work + m.other, inSpent = Math.min(spent, m.price), inLeft = Math.min(m.left, m.price - inSpent);
  const w = (n) => (n / scale * 100).toFixed(2) + '%';
  const seg = (cls, n) => n > 0 ? `<i class="${cls}" data-w="${key}-${cls}" style="width:${w(n)}"></i>` : '';
  return `<span class="mbar" role="img" aria-label="${usd(spent)} spent, ${usd(m.left)} still to do, ${m.profit < 0 ? usd(-m.profit) + ' over the price' : usd(m.profit) + ' profit'}">${seg('spent', inSpent)}${seg('left', inLeft)}${m.profit >= 0 ? seg('gain', m.profit) : seg('over', -m.profit)}</span>`;
}
const barKey = (loss) => `<ul class="key"><li><i class="spent"></i>Spent or ordered</li><li><i class="left"></i>Work still to do</li><li><i class="gain"></i>Profit</li>${loss ? '<li><i class="over"></i>Over the price</li>' : ''}</ul>`;

// ---- Header ----
function header() {
  const tabs = [['index.html', 'Overview', 'overview', I.home], ['jobs.html', 'Jobs', 'jobs', I.jobs], ['teams.html', 'Team', 'team', I.team], ['analytics.html', 'Money', 'money', I.money]];
  const on = PAGE === 'job' ? 'jobs' : PAGE;
  document.getElementById('rail').innerHTML = `<div class="rail-in">${tabs.map(([h, n, k, i]) => `<a href="${h}"${k === on ? ' aria-current="page"' : ''}>${i}<span>${n}</span></a>`).join('')}<button type="button" data-act="settings">${I.gear}<span>Settings</span></button></div>`;
  document.getElementById('top').innerHTML = `
    <a class="brand" href="index.html" aria-label="Flowspace, overview"><img src="assets/images/logo-mark.png?v=1" width="50" height="30" alt=""><b>Flowspace</b></a>
    <div class="top-end"><button class="search-btn" type="button" data-act="search" aria-label="Search">${I.search}<span>Search jobs, people, tasks</span></button>
    <button class="me" type="button" data-act="settings" aria-label="Settings for ${esc(db.company)}">${face('victoria', 40)}<span><b>${esc(db.company)}</b><small>Victoria Bryant</small></span></button></div>`;
}

// ---- Pop-ups ----
function dialog(id, title, body, onSubmit) {
  document.getElementById(id)?.remove();
  const opener = document.activeElement, key = opener?.dataset?.k;
  const d = document.createElement('dialog');
  d.id = id; d.className = 'dlg'; d.setAttribute('aria-labelledby', id + '-t');
  d.innerHTML = `<form method="dialog" novalidate><div class="dlg-head"><h2 id="${id}-t">${title}</h2><button type="button" class="icon" data-close aria-label="Close">${I.close}</button></div>${body}</form>`;
  document.body.appendChild(d);
  d.addEventListener('close', () => { d.remove(); const back = document.contains(opener) ? opener : key && document.querySelector(`[data-k="${key}"]`); if (document.querySelector('dialog[open]')) return; back?.focus(); if (document.activeElement === document.body) (document.querySelector('[data-k="add"]') || app).focus({ preventScroll: true }); });
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
  d.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = [...d.querySelectorAll('input,select,textarea')].filter((f) => { const no = !f.checkValidity() || (f.required && !f.value.trim()); mark(f, no); return no; });
    if (bad.length) return bad[0].focus();
    const go = onSubmit ? onSubmit(Object.fromEntries(new FormData(e.target)), e.submitter) : true;
    if (go !== false) d.close();
  });
  d.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true' && e.target.checkValidity()) mark(e.target, false); });
  d.showModal();
  (d.querySelector('input:not([type=hidden]),select,textarea') || d.querySelector('.btn:not(.quiet)') || d.querySelector('[data-close]')).focus();
  return d;
}
function mark(f, bad) {
  f.parentNode.querySelector('.err')?.remove();
  if (!bad) { f.removeAttribute('aria-invalid'); f.removeAttribute('aria-describedby'); return; }
  const p = document.createElement('p'); p.className = 'err'; p.id = f.name + '-err'; p.textContent = f.dataset.err || 'Please fill this in.';
  f.after(p); f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', p.id);
}
const field = (label, html, cls = '') => `<label class="field ${cls}"><span>${label}</span>${html}</label>`;
const foot = (yes, extra = '') => `<div class="dlg-foot">${extra}<button type="button" class="btn quiet" data-close>Cancel</button><button class="btn">${yes}</button></div>`;

let toastTimer;
function toast(text) {
  let t = document.getElementById('demoToast');
  if (!t) { t = document.createElement('div'); t.id = 'demoToast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = text; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 4200);
}

// ---- Forms used on more than one page ----
function taskDialog(jobId) {
  if (location.hash === '#try') history.replaceState(null, '', location.pathname + location.search); // so a reload doesn't open this again
  const jobs = liveJobs().filter((j) => stageIndex(j.stage) < 2);
  const pick = jobId || 'office';
  dialog('addTaskModal', 'Add a task', `
    ${field('Task', '<input name="title" id="taskTitle" maxlength="80" placeholder="Order the light switches" required data-err="Give the task a name.">')}
    ${jobId ? `<input type="hidden" name="job" value="${esc(jobId)}">` : field('Job', `<select name="job">${jobs.map((j) => `<option value="${j.id}"${j.id === pick ? ' selected' : ''}>${esc(j.name)}, ${esc(j.client)}</option>`).join('')}</select>`)}
    <div class="two">${field('Who', `<select name="who">${peopleOptions()}</select>`)}${field('Planned hours', '<input name="plan" type="number" inputmode="decimal" min="0.5" max="400" step="0.5" value="6" required data-err="Use a number from 0.5 to 400.">')}</div>
    ${field('Due', `<input name="due" type="date" value="${isoOf(0)}" required data-err="Pick a day.">`)}
    <p class="effect" id="effect"></p>${foot('Add task')}`, (v) => {
    const due = offsetOf(v.due), title = v.title.trim();
    addTask(v.job, { title, who: v.who, plan: Number(v.plan), due });
    const m = money(jobById(v.job));
    refresh();
    toast(`“${title}” added to ${due === 0 ? 'Today' : dateText(due)}. ${jobById(v.job).name}: ${m.profit < 0 ? usd(-m.profit) + ' loss' : usd(m.profit) + ' profit'}`);
  });
  const d = document.getElementById('addTaskModal'), f = d.querySelector('form');
  const show = () => {
    const j = jobById(f.job.value), m = money(j), cost = (Number(f.plan.value) || 0) * rate(f.who.value), after = m.profit - cost;
    d.querySelector('#effect').innerHTML = `This costs ${usd(cost)}. ${esc(j.name)} goes from <b>${usd(m.profit)}</b> to <b class="${after < 0 ? 'bad' : 'ok'}">${usd(after)}</b> profit.`;
  };
  f.addEventListener('input', show); show();
}

function hoursDialog(j, t) {
  dialog('hoursModal', 'Log hours', `<p class="lead">${esc(t.title)}<br><span>${hrs(taskHours(t))} worked of ${hrs(t.plan)} planned</span></p>
    <div class="two">${field('Hours', '<input name="h" type="number" inputmode="decimal" min="0.25" max="24" step="0.25" value="2" required data-err="Use a number from 0.25 to 24.">')}
    ${field('Day', '<select name="day"><option value="0">Today</option><option value="-1">Yesterday</option></select>')}</div>
    ${field('Who', `<select name="who">${peopleOptions(t.who)}</select>`)}${foot('Log hours')}`, (v) => {
    t.hours.push({ h: Number(v.h), day: Number(v.day), who: v.who }); note(j, `${person(v.who).name} logged ${hrs(Number(v.h))} on ${t.title}`); save(); refresh();
    const m = money(j), over = taskHours(t) - t.plan;
    toast(over > 0 ? `${hrs(over)} over plan. ${j.name} profit is now ${usd(m.profit)}` : `Hours logged. ${j.name} profit is ${usd(m.profit)}`);
  });
}
function editDialog(j, t) {
  dialog('editModal', 'Edit task', `
    ${field('Task', `<input name="title" maxlength="80" value="${esc(t.title)}" required data-err="Give the task a name.">`)}
    <div class="two">${field('Who', `<select name="who">${peopleOptions(t.who)}</select>`)}${field('Planned hours', `<input name="plan" type="number" inputmode="decimal" min="0.5" max="400" step="0.5" value="${t.plan}" required data-err="Use a number from 0.5 to 400.">`)}</div>
    ${field('Due', `<input name="due" type="date" value="${isoOf(t.due)}" required data-err="Pick a day.">`)}
    ${foot('Save', '<button class="btn danger" name="remove" value="1" formnovalidate>Delete task</button>')}`, (v, by) => {
    if (by?.name === 'remove') { j.tasks = j.tasks.filter((x) => x !== t); note(j, `Task deleted: ${t.title}`); toast(`“${t.title}” deleted`); }
    else { Object.assign(t, { title: v.title.trim(), who: v.who, plan: Number(v.plan), due: offsetOf(v.due) }); toast('Task saved'); }
    save(); refresh();
  });
}
function jobDialog(r) {
  const price = r ? r.budget : 12000, isReq = !!r?.id;
  const d = dialog('jobModal', isReq ? 'Turn this into a job' : 'New job', `
    ${isReq ? `<blockquote>${esc(r.message)}<cite>${esc(r.client)}</cite></blockquote>` : field('Client', '<input name="client" maxlength="60" placeholder="Who is it for?" required data-err="Add the client\'s name.">')}
    ${field('Job name', `<input name="name" maxlength="60" value="${esc(r?.name || '')}" ${isReq ? '' : 'placeholder="Meeting Room Refit"'} required data-err="Give the job a name.">`)}
    <div class="two">${field('Price', `<input name="price" type="number" inputmode="numeric" min="100" max="9999999" step="1" value="${price}" required data-err="Use a price of $100 or more.">`)}${field('Finish by', `<input name="due" type="date" min="${isoOf(0)}" value="${isoOf(28)}" required data-err="Pick today or later.">`)}</div>
    ${field('Who leads it', `<select name="lead">${peopleOptions('camila')}</select>`)}<p class="effect" id="jobEffect"></p>${foot('Make the job')}`, (v) => {
    const j = acceptRequest(r || { client: v.client.trim(), message: '', tasks: [], costs: [] }, { name: v.name.trim(), price: Number(v.price), due: offsetOf(v.due), lead: v.lead });
    location.href = jobLink(j) + '&new=1';
  });
  if (isReq) {
    const cost = sum(r.costs, (c) => c[1]) + sum(r.tasks, (t) => t[2] * rate(t[1])), f = d.querySelector('form');
    const show = () => { const p = Number(f.price.value) || 0, g = p - cost, pct = p ? Math.round(g / p * 100) : 0; d.querySelector('#jobEffect').innerHTML = `Planned work and materials cost ${usd(cost)}. At this price you make <b class="${pct < db.target ? 'bad' : 'ok'}">${usd(g)} (${pct}%)</b>.`; };
    f.addEventListener('input', show); show();
  } else d.querySelector('#jobEffect').remove();
}

function settingsDialog() {
  dialog('settingsModal', 'Settings', `
    ${field('Company name', `<input name="company" maxlength="40" value="${esc(db.company)}" required data-err="Add a company name.">`)}
    <p class="hint">Try your own. It shows in the header, on quotes and on invoices.</p>
    ${field('Profit target, %', `<input name="target" type="number" inputmode="numeric" min="1" max="90" value="${db.target}" required data-err="Use a number from 1 to 90.">`)}
    <p class="hint">Jobs that drop below this are flagged on the overview.</p>
    ${foot('Save', '<button class="btn danger" name="reset" value="1" formnovalidate>Reset sample data</button>')}`, (v, by) => {
    if (by?.name === 'reset') { resetDemo(); toast('Sample data is back to the start'); }
    else { db.company = v.company.trim(); db.target = Number(v.target); save(); toast('Settings saved'); }
    header(); refresh();
  });
}

function searchDialog() {
  const d = dialog('searchModal', 'Search', `${field('Jobs, clients, tasks and people', '<input name="q" type="search" autocomplete="off">')}<div class="results" aria-live="polite"></div>`, () => { d.querySelector('.results a')?.click(); return false; });
  const box = d.querySelector('.results'), q = d.querySelector('input');
  const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const show = () => {
    const s = plain(q.value.trim()), has = (...a) => plain(a.join(' ')).includes(s);
    const jobs = db.jobs.filter((j) => s ? has(j.name, j.client) : isLive(j)).map((j) => [jobLink(j), j.name, `${j.client}, ${stageName(j.stage).toLowerCase()}`]);
    const tasks = s ? allTasks().filter(({ t }) => has(t.title)).map(({ job, t }) => [jobLink(job), t.title, `Task in ${job.name}`]) : [];
    const people = s ? crew().filter((p) => has(p.name, p.role)).map((p) => [`teams.html?who=${p.id}`, p.name, p.role]) : [];
    const all = [...jobs, ...people, ...tasks].slice(0, 7);
    box.innerHTML = all.length ? all.map(([h, a, b]) => `<a href="${h}"><b>${esc(a)}</b><span>${esc(b)}</span></a>`).join('') : `<p class="empty">Nothing matches “${esc(q.value)}”. Try a client or a person's name.</p>`;
  };
  q.addEventListener('input', show); show(); q.focus();
}

// ---- Drawing, with movement only where a number changed ----
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, widths = {}, numbers = {};
function refresh() {
  const key = document.activeElement?.dataset?.k;
  app.innerHTML = PAGES[PAGE]();
  const animate = !still && !document.hidden;
  app.querySelectorAll('[data-w]').forEach((el) => {
    const to = el.style.width, from = widths[el.dataset.w] ?? '0%'; widths[el.dataset.w] = to;
    if (animate && from !== to) el.animate([{ width: from }, { width: to }], { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' });
  });
  app.querySelectorAll('[data-n]').forEach((el) => {
    const to = Number(el.dataset.v), from = numbers[el.dataset.n] ?? (animate ? 0 : undefined); numbers[el.dataset.n] = to;
    if (!animate || from === undefined || from === to) return;
    const t0 = performance.now();
    (function step(now) { const p = Math.min(1, Math.max(0, (now - t0) / 700)); el.textContent = usd(from + (to - from) * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(step); })(t0);
  });
  if (key) document.querySelector(`[data-k="${key}"]`)?.focus();
}

// ---- Arrival: cards rise in turn and the job on show builds itself. Runs once per page, never on an update ----
const EASE = 'cubic-bezier(.2,.8,.2,1)', moves = () => !still && !document.hidden;
function arrive() {
  if (!moves()) return;
  const parts = app.querySelectorAll('.page-head,.switch,.stage,.panel,.mate'); let turn = 0, timer;
  const seen = new IntersectionObserver((list) => {
    clearTimeout(timer); timer = setTimeout(() => { turn = 0; }, 120);
    list.filter((x) => x.isIntersecting).forEach(({ target }) => {
      seen.unobserve(target);
      target.animate([{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: turn++ * 55, easing: EASE, fill: 'backwards' });
    });
  });
  parts.forEach((el) => seen.observe(el));
  buildUp(app.querySelector('.stage'));
}
// The model goes up piece by piece, ground first, in the order it is drawn
function buildUp(stage, swap) {
  if (!stage || !moves()) return;
  const bits = [...stage.querySelectorAll(':scope>.art>:is(path,g,circle)')], step = Math.min(14, 800 / bits.length);
  bits.forEach((b, i) => b.animate([{ opacity: 0, transform: 'translateY(-26px)' }, {}], { duration: 420, delay: (swap ? 0 : 240) + i * step, easing: EASE, fill: 'backwards' }));
  if (swap) stage.querySelectorAll('h2,.stage-top,.stage-sub,.facts div').forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateX(-18px)' }, {}], { duration: 380, delay: i * 35, easing: EASE, fill: 'backwards' }));
}
// The model leans a little toward the pointer
if (!still && matchMedia('(hover:hover) and (min-width:601px)').matches) {
  app.addEventListener('pointermove', (e) => {
    const s = e.target.closest('.stage'), a = s?.querySelector(':scope>.art'); if (!a) return;
    const r = s.getBoundingClientRect(); a.style.translate = `${((e.clientX - r.left) / r.width - .5) * 22}px ${((e.clientY - r.top) / r.height - .5) * 14}px`;
  });
  app.addEventListener('pointerout', (e) => { const s = e.target.closest('.stage'); if (s && !s.contains(e.relatedTarget)) s.querySelector(':scope>.art').style.translate = ''; });
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const [act, a, c] = b.dataset.act.split(':'), j = a && jobById(a), t = j && c && j.tasks.find((x) => x.id === c);
  if (act === 'search') searchDialog();
  else if (act === 'settings') settingsDialog();
  else if (act === 'add') taskDialog(a);
  else if (act === 'hours') hoursDialog(j, t);
  else if (act === 'edit') editDialog(j, t);
  else if (act === 'newjob') jobDialog();
  else if (act === 'accept') jobDialog(db.requests.find((r) => r.id === a));
  else if (act === 'tick') { t.done = !t.done; note(j, `${t.title} ${t.done ? 'finished' : 'reopened'}`); save(); refresh(); if (moves()) document.querySelector(`[data-k="tick-${c}"]`)?.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 340, easing: 'ease-out' }); const under = t.plan - taskHours(t); toast(t.done ? `Done${under > 0 ? `, ${hrs(under)} under plan` : ''}. ${j.name}: ${money(j).profit < 0 ? usd(-money(j).profit) + ' loss' : usd(money(j).profit) + ' profit'}` : 'Task reopened'); }
  else if (ACTIONS[act]) ACTIONS[act](a, c);
});
