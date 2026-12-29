// What each page shows. Every number comes from store.js.

const profitText = (m) => `<b class="${m.profit < 0 ? 'bad' : ''}">${m.profit < 0 ? 'Loss ' + usd(-m.profit) : usd(m.profit)}</b> <span>${m.margin}%</span>`;

function taskRow(j, t, where) {
  const worked = taskHours(t), over = worked > t.plan, h = `${hrs(worked)} <span>of ${hrs(t.plan)}</span>`, late = t.due < 0 && !t.done;
  return `<li class="task${t.done ? ' done' : ''}">
    <button class="tick" type="button" role="checkbox" aria-checked="${t.done}" aria-label="${esc(t.title)}, done" data-act="tick:${j.id}:${t.id}" data-k="tick-${t.id}">${t.done ? I.check : ''}</button>
    <div class="task-main"><b>${esc(t.title)}</b><span>${where ? `<a href="${jobLink(j)}">${esc(j.name)}</a>${late ? ` <em class="bad">${dueText(t.due)}</em>` : ''}` : `${firstName(t.who)}${t.done ? '' : ` <em class="${late ? 'bad' : ''}">${dueText(t.due)}</em>`}`}</span></div>
    ${where ? `<button class="task-h log-h${over ? ' bad' : ''}" type="button" data-act="hours:${j.id}:${t.id}" data-k="h-${t.id}" aria-label="Log hours on ${esc(t.title)}, ${hrs(worked)} of ${hrs(t.plan)}">${h}</button>`
    : `<span class="task-h${over ? ' bad' : ''}">${h}</span><span class="task-do"><button class="icon" type="button" data-act="hours:${j.id}:${t.id}" data-k="h-${t.id}" aria-label="Log hours on ${esc(t.title)}">${I.clock}</button><button class="icon" type="button" data-act="edit:${j.id}:${t.id}" data-k="e-${t.id}" aria-label="Edit ${esc(t.title)}">${I.edit}</button></span>`}</li>`;
}

const badge = (j) => { const [t, c] = isLate(j) ? ['Late', 'bad'] : money(j).profit < 0 && isLive(j) ? ['Losing money', 'bad'] : [stageName(j.stage), j.stage === 'working' ? 'go' : '']; return `<span class="badge ${c}">${t}</span>`; };
const head = (title, sub, acts = '') => `<div class="page-head"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${acts ? `<div class="acts">${acts}</div>` : ''}</div>`;
const newJob = (cls = '') => `<button class="btn ${cls}" type="button" data-k="newjob" data-act="newjob">${I.plus}New job</button>`;
const secHead = (id, title, extra = '') => `<div class="sec-head"><h2 id="${id}">${title}</h2>${extra}</div>`;

const PAGES = {
  overview() {
    const live = liveJobs().sort((a, b) => b.price - a.price), scale = Math.max(1, ...live.map((j) => Math.max(j.price, money(j).cost)));
    const profit = sum(live, (j) => money(j).profit), price = sum(live, (j) => j.price), loss = live.some((j) => money(j).profit < 0);
    const today = openTasks().filter(({ t }) => t.due <= 0).sort((a, b) => (b.t.added || 0) - (a.t.added || 0)), alerts = attention();
    const owed = db.jobs.filter((j) => j.stage === 'approved' || j.stage === 'invoiced'), late = owed.filter(isLate), hours = sum(crew(), (p) => hoursLastWeek(p.id)), req = db.requests[0];
    const front = live.find((j) => j.id === PAGES.front) || live[0];
    return head('Overview', dateOf(0).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }), `${newJob('quiet')}<button class="btn" id="addTaskBtnRail" data-k="add" type="button" data-act="add">${I.plus}Add a task</button>`) + `
    <div class="g-top">
      ${front ? stageCard(front, `<div class="picks" role="group" aria-label="Open jobs">${live.map((j) => `<button type="button" class="t-${toneOf(j)}" aria-pressed="${j === front}" aria-label="${esc(j.name)}" data-act="pick:${j.id}" data-k="pick-${j.id}">${jobArt(j)}</button>`).join('')}</div><a class="btn" href="${jobLink(front)}">Open job</a>`) : '<section class="panel"><p class="empty">No open jobs yet.</p></section>'}
      <div class="side">
        <section class="panel dark" aria-labelledby="h-profit"><h2 id="h-profit">Profit on track</h2><p class="big" data-n="profit" data-v="${profit}">${usd(profit)}</p><p>from ${usd(price)} of work across ${live.length} open jobs</p></section>
        <div class="pair"><a class="panel stat" href="analytics.html"><span>To collect${I.next}</span><b data-n="owed" data-v="${sum(owed, (j) => j.price)}">${usd(sum(owed, (j) => j.price))}</b><small>${late.length ? `${late.length} late` : 'None late'}</small></a>
          <a class="panel stat" href="teams.html"><span>Team hours${I.next}</span><b>${hrs(hours)}</b><small>Last 7 days</small></a></div>
        ${req ? `<section class="panel ask" aria-labelledby="h-ask"><div class="ask-top"><h2 id="h-ask">${esc(req.client)}</h2><span>New request</span></div><blockquote>${esc(req.message)}</blockquote><div class="ask-foot"><span>Budget <b>${usd(req.budget)}</b></span><button class="btn accent" type="button" data-act="accept:${req.id}">Make it a job</button></div></section>`
    : '<section class="panel ask"><h2>No new requests</h2><p class="empty">New requests from clients show up here.</p></section>'}
      </div>
    </div>
    <div class="g-main">
      <section class="panel" aria-labelledby="h-chart">${secHead('h-chart', 'Where each price goes', '<a class="see" href="jobs.html">View all jobs</a>')}
        <ul class="jobs-chart">${live.map((j) => `<li><a href="${jobLink(j)}"><span>${esc(j.name)}</span>${moneyBar(j, scale, 'o-' + j.id)}<span class="jc-sum">${profitText(money(j))}</span></a></li>`).join('')}</ul>${barKey(loss)}</section>
      <section class="panel" aria-labelledby="h-today">${secHead('h-today', `Today <span class="count">${today.length}</span>`)}
        ${today.length ? `<ul class="tasks pills">${today.map(({ job, t }) => taskRow(job, t, true)).join('')}</ul>` : '<p class="empty">Nothing left for today.</p>'}</section>
      <section class="panel" aria-labelledby="h-att">${secHead('h-att', `Needs you <span class="count">${alerts.length}</span>`)}
        ${alerts.length ? `<ul class="alerts">${alerts.map((a) => `<li><a href="${jobLink(a.job)}"><i class="${a.kind}">${I[a.art]}</i><span><b>${esc(a.title)}</b><small>${esc(a.text)}</small></span>${I.next}</a></li>`).join('')}</ul>` : '<p class="empty">All clear. Every job is on target and paid up.</p>'}</section>
    </div>`;
  },

  jobs() {
    const pick = PAGES.filter || 'open', groups = { open: isLive, invoiced: (j) => j.stage === 'invoiced', paid: (j) => j.stage === 'paid' };
    const list = db.jobs.filter(groups[pick]).sort((a, b) => stageIndex(a.stage) - stageIndex(b.stage) || a.due - b.due);
    return head('Jobs', 'Every job, what it makes and where it stands.', newJob()) + `
      <div class="switch" role="group" aria-label="Show">${[['open', 'Open'], ['invoiced', 'Invoiced'], ['paid', 'Paid']].map(([k, n]) => `<button type="button" aria-pressed="${k === pick}" data-act="filter:${k}" data-k="f-${k}">${n} <span>${db.jobs.filter(groups[k]).length}</span></button>`).join('')}</div>
      ${list.length ? `<div class="cards">${list.map(jobCard).join('')}</div>` : '<p class="empty">No jobs here yet.</p>'}
      ${requests()}`;
  },

  job() {
    const j = jobById(new URLSearchParams(location.search).get('id'));
    if (!j) return head("That job isn't here", 'It may have been cleared when the sample data was reset.', '<a class="btn" href="jobs.html">See all jobs</a>');
    document.title = `${j.name}, Flowspace`;
    const m = money(j), at = stageIndex(j.stage), open = j.tasks.filter((t) => !t.done), scale = Math.max(m.price, m.cost, 1);
    const act = { planned: ['start', 'Start work', j.tasks.length ? `${j.tasks.length} ${j.tasks.length === 1 ? 'task' : 'tasks'} planned` : 'No tasks yet'], working: ['send', 'Send for approval', open.length ? `${open.length} ${open.length === 1 ? 'task' : 'tasks'} still open` : 'Every task is done'],
      approval: ['client', `See what ${esc(j.client)} sees`, 'Waiting for their answer'], approved: ['invoice', 'Send the invoice', `Approved ${j.since === 0 ? 'today' : days(-j.since) + ' ago'}`],
      invoiced: ['paid', 'Mark as paid', isLate(j) ? `${days(-invoiceDue(j))} late` : `Pay by ${dateText(invoiceDue(j))}`], paid: [null, '', `Paid in full ${j.since === 0 ? 'today' : dateText(j.since)}`] }[j.stage];
    const by = crew().map((p) => [p, sum(j.tasks, (t) => sum(t.hours, (e) => e.who === p.id ? e.h : 0))]).filter((x) => x[1]).sort((a, b) => b[1] - a[1]);
    const canWork = at < 2, line = (cls, name, n) => `<div><dt><i class="${cls}"></i>${name}</dt><dd>${usd(n)}</dd></div>`;
    return `<a class="back" href="jobs.html">${I.back}Jobs</a>` + head(esc(j.name), `${esc(j.client)}${j.about ? `. ${esc(j.about)}` : ''}`, `<div class="job-act">${act[0] ? `<button class="btn accent" type="button" data-act="${act[0]}:${j.id}" data-k="stage">${act[1]}</button>` : ''}<span>${act[2]}</span></div>`) + `
    <div class="g-top">
      ${stageCard(j, `<ol class="steps" aria-label="Progress">${STAGES.map(([k, n], i) => `<li class="${i < at || j.stage === 'paid' ? 'was' : i === at ? 'now' : ''}"${i === at ? ' aria-current="step"' : ''}>${n}</li>`).join('')}</ol>`, true)}
      <section class="panel split" aria-labelledby="h-split">${secHead('h-split', `Where the ${usd(m.price)} goes`)}
        ${moneyBar(j, scale, 'job')}
        <dl class="sums">${line('spent', 'Work done', m.work)}${line('spent', 'Materials and other costs', m.other)}${line('left', 'Work still to do', m.left)}${line(m.profit < 0 ? 'over' : 'gain', m.profit < 0 ? 'Over the price' : 'Profit', Math.abs(m.profit))}</dl>
        <div class="docs"><button class="btn quiet" type="button" data-act="quote:${j.id}" data-k="quote">${I.file}Quote</button>${j.invoice ? `<button class="btn quiet" type="button" data-act="seeinvoice:${j.id}" data-k="inv">${I.file}Invoice ${j.invoice}</button>` : ''}</div>
      </section>
    </div>
    <div class="g-main g-job">
      <section class="panel" aria-labelledby="h-tasks">${secHead('h-tasks', `Tasks <span class="count">${j.tasks.length}</span>`, canWork ? `<button class="btn quiet" type="button" data-k="add" data-act="add:${j.id}">${I.plus}Add a task</button>` : '')}
        ${j.tasks.length ? `<ul class="tasks${canWork ? '' : ' locked'}">${j.tasks.map((t) => taskRow(j, t)).join('')}</ul>` : '<p class="empty">No tasks yet. Add the first one to see what it does to the profit.</p>'}</section>
      <section class="panel" aria-labelledby="h-costs">${secHead('h-costs', 'Costs', isLive(j) ? `<button class="btn quiet" type="button" data-k="cost" data-act="cost:${j.id}">${I.plus}Add a cost</button>` : '')}
        <ul class="lines">${j.costs.map((c) => `<li><span>${esc(c.label)}</span><b>${usd(c.amount)}</b></li>`).join('')}${by.map(([p, h]) => `<li><span class="who">${face(p.id, 32)}<span>${p.name}, ${hrs(h)}</span></span><b>${usd(sum(j.tasks, (t) => sum(t.hours, (e) => e.who === p.id ? e.h * rate(p.id) : 0)))}</b></li>`).join('')}${!j.costs.length && !by.length ? '<li><span>Nothing spent yet</span><b>$0</b></li>' : ''}</ul></section>
      <section class="panel" aria-labelledby="h-log">${secHead('h-log', 'History')}<ol class="log">${(j.log || []).slice(0, 7).map((l) => `<li><span>${esc(l.text)}</span><time>${l.day === 0 ? 'Today' : dateText(l.day)}</time></li>`).join('')}</ol></section>
    </div>`;
  },

  team() {
    return head('Team', 'Hours from the last 7 days, taken straight from the jobs.') + `<ul class="people">${crew().map((p) => { const n = openTasks().filter(({ t }) => t.who === p.id).length; return `<li class="mate"><img src="assets/images/team/${p.photo}-lg.webp" width="800" height="820" alt="">
      <h2>${p.name}</h2><p>${p.role}</p>
      <dl><div><dt>Worked</dt><dd>${hrs(hoursLastWeek(p.id))}</dd></div><div><dt>Open tasks</dt><dd>${n}</dd></div><div><dt>Cost</dt><dd>${usd(rate(p.id))}/hr</dd></div></dl>
      <button class="btn" type="button" data-act="person:${p.id}" data-k="p-${p.id}" aria-label="See ${p.name}'s work">See their work${I.arrow}</button></li>`; }).join('')}</ul>`;
  },

  money() {
    const inv = db.jobs.filter((j) => j.invoice || j.stage === 'approved');
    const parts = [['ready', 'Ready to bill', inv.filter((j) => j.stage === 'approved')], ['late', 'Late', inv.filter(isLate)], ['wait', 'Waiting', inv.filter((j) => j.stage === 'invoiced' && !isLate(j))], ['paid', 'Paid', inv.filter((j) => j.stage === 'paid')]];
    const val = (l) => sum(l, (j) => j.price), owed = val(parts[0][2]) + val(parts[1][2]) + val(parts[2][2]), jobs = [...db.jobs].sort((a, b) => money(b).profit - money(a).profit);
    const count = (l) => `${l.length} ${l.length === 1 ? 'job' : 'jobs'}`;
    return head('Money', 'What clients owe you, and what each job really makes.') + `
      <dl class="flow"><div class="panel dark"><dt>Money to collect</dt><dd class="big" data-n="owed" data-v="${owed}">${usd(owed)}</dd></div>${parts.map(([k, n, l]) => `<div class="panel"><dt>${n}</dt><dd data-n="m-${k}" data-v="${val(l)}">${usd(val(l))}</dd><dd class="sub ${k === 'late' && l.length ? 'bad' : ''}">${count(l)}</dd></div>`).join('')}</dl>
    <div class="g-half">
      <section class="panel" aria-labelledby="h-inv">${secHead('h-inv', 'Invoices')}
        <ul class="invoices">${parts.flatMap(([k, , l]) => l.map((j) => `<li><span class="mini t-${toneOf(j)}">${jobArt(j)}</span><span class="jl-name"><a href="${jobLink(j)}">${esc(j.client)}</a><span>${k === 'ready' ? 'Approved, not billed yet' : `Invoice ${j.invoice}, ` + (k === 'late' ? `<em class="bad">${days(-invoiceDue(j))} late</em>` : k === 'wait' ? 'pay by ' + dateText(invoiceDue(j)) : 'paid ' + (j.since === 0 ? 'today' : dateText(j.since)))}</span></span><b>${usd(j.price)}</b>
          ${k === 'ready' ? `<button class="btn accent" type="button" data-act="invoice:${j.id}">Send invoice</button>` : k === 'paid' ? `<button class="btn quiet" type="button" data-act="seeinvoice:${j.id}" data-k="i-${j.id}">See invoice</button>` : `<button class="btn quiet" type="button" data-act="paid:${j.id}">Mark as paid</button>`}</li>`)).join('')}</ul></section>
      <section class="panel" aria-labelledby="h-rank">${secHead('h-rank', 'What each job makes')}
        <table class="rank"><thead><tr><th>Job</th><th class="wide">Price</th><th class="wide">Cost</th><th>Profit</th><th>Share</th></tr></thead><tbody>${jobs.map((j) => { const m = money(j); return `<tr><td><a href="${jobLink(j)}">${esc(j.name)}</a></td><td class="wide">${usd(m.price)}</td><td class="wide">${usd(m.cost)}</td><td class="${m.profit < 0 ? 'bad' : ''}">${usd(m.profit)}</td><td class="${health(j) === 'good' ? '' : 'bad'}">${m.margin}%</td></tr>`; }).join('')}</tbody></table>
        <p class="note">Open jobs include the work still to do. Your target is ${db.target}%.</p></section>
    </div>`;
  }
};

// The job on show: its drawing standing in its own colour, with the numbers that matter beside it
function stageCard(j, bar, onJob) {
  const m = money(j), done = j.tasks.filter((t) => t.done).length, label = m.profit < 0 ? 'Losing' : isLive(j) ? 'Profit on track' : 'Profit made', amount = Math.abs(m.profit);
  return `<section class="stage t-${toneOf(j)}" aria-label="${esc(j.name)}">${jobArt(j)}
    <div class="stage-top">${badge(j)}<span>${isLive(j) ? 'Finish by ' + dateText(j.due) : esc(j.client)}</span></div>
    ${onJob ? `<p class="stage-lab">${label}</p><p class="big" data-n="job" data-v="${amount}">${usd(amount)}</p><p class="stage-sub">${m.margin}% of the ${usd(m.price)} price</p>` : `<h2>${esc(j.name)}</h2><p class="stage-sub">${esc(j.client)}</p>`}
    <dl class="facts">${onJob ? `<div><dt>Lead</dt><dd>${person(j.lead).name}</dd></div>` : `<div><dt>${label}</dt><dd>${usd(amount)}</dd></div><div><dt>Price</dt><dd>${usd(m.price)}</dd></div>`}<div><dt>Tasks done</dt><dd>${done} of ${j.tasks.length}</dd></div></dl>
    <div class="stage-bar">${bar}</div></section>`;
}
function jobCard(j) {
  const m = money(j), done = j.tasks.filter((t) => t.done).length;
  return `<a class="panel card t-${toneOf(j)}" href="${jobLink(j)}"><span class="card-top"><span><b>${esc(j.name)}</b><span>${esc(j.client)}</span></span>${badge(j)}</span>${jobArt(j)}
    ${moneyBar(j, Math.max(m.price, m.cost), 'c-' + j.id)}<span class="card-foot"><span>${done} of ${j.tasks.length} tasks</span><span class="${m.profit < 0 ? 'bad' : ''}"><b>${m.profit < 0 ? 'Loss ' : ''}${usd(Math.abs(m.profit))}</b> ${m.margin}%</span></span></a>`;
}

function requests() {
  if (!db.requests.length) return '';
  return `<section class="reqs" aria-labelledby="h-req">${secHead('h-req', `New requests <span class="count">${db.requests.length}</span>`)}
    <ul>${db.requests.map((r) => `<li class="panel ask"><div class="ask-top"><h3>${esc(r.client)}</h3><span>${esc(r.name)}</span></div><blockquote>${esc(r.message)}</blockquote><div class="ask-foot"><span>Budget <b>${usd(r.budget)}</b></span><button class="btn accent" type="button" data-act="accept:${r.id}">Make it a job</button></div></li>`).join('')}</ul></section>`;
}

function paper(j, kind) {
  const inv = kind === 'Invoice';
  return `<div class="paper"><div class="paper-top"><b>${esc(db.company)}</b><span>${inv ? `Invoice ${j.invoice || db.nextInvoice}` : 'Quote'}</span></div>
    <dl><div><dt>For</dt><dd>${esc(j.client)}</dd></div><div><dt>Job</dt><dd>${esc(j.name)}</dd></div>${inv ? `<div><dt>Pay by</dt><dd>${dateText(j.stage === 'invoiced' || j.stage === 'paid' ? (j.stage === 'paid' ? j.since : invoiceDue(j)) : PAY_DAYS)}</dd></div>` : `<div><dt>Finish by</dt><dd>${dateText(j.due)}</dd></div>`}</dl>
    <ul>${j.tasks.map((t) => `<li>${esc(t.title)}</li>`).join('')}</ul><p class="paper-total"><span>${inv && j.stage === 'paid' ? 'Paid' : 'Total'}</span><b>${usd(j.price)}</b></p></div>`;
}

const ACTIONS = {
  pick(id) { PAGES.front = id; refresh(); buildUp(app.querySelector('.stage'), true); },
  filter(k) { PAGES.filter = k; refresh(); },
  start(id) { const j = jobById(id); startWork(j); refresh(); toast(`${j.name} is in progress`); },
  send(id) {
    const j = jobById(id), open = j.tasks.filter((t) => !t.done), go = () => { sendForApproval(j); refresh(); toast(`Sent to ${j.client}. Open it to see their side`); };
    if (!open.length) return go();
    dialog('sendModal', `${open.length} ${open.length === 1 ? 'task is' : 'tasks are'} still open`, `<ul class="plain">${open.map((t) => `<li>${esc(t.title)}</li>`).join('')}</ul><p class="effect">Their planned hours will be logged as worked, so the profit stays honest.</p>${foot('Finish them and send')}`, () => { open.forEach((t) => { const h = t.plan - taskHours(t); if (h > 0) t.hours.push({ h, day: 0, who: t.who }); t.done = true; }); go(); });
  },
  client(id) {
    const j = jobById(id);
    dialog('clientModal', `What ${esc(j.client)} sees`, `<div class="client"><p class="client-co">${esc(db.company)}</p><h3>${esc(j.name)} is ready for you</h3><ul class="plain ticks">${j.tasks.map((t) => `<li>${I.check}${esc(t.title)}</li>`).join('')}</ul>
      ${field('Anything to change?', '<textarea name="change" rows="2" maxlength="80" placeholder="Leave empty if you are happy" data-err="Say what you would like changed."></textarea>')}
      <div class="dlg-foot"><button class="btn quiet" name="ask" value="1">Ask for a change</button><button class="btn">Approve the work</button></div></div>`, (v, by) => {
      const box = document.querySelector('#clientModal textarea'), text = v.change.trim();
      if (by?.name === 'ask') {
        if (!text) { mark(box, true); box.focus(); return false; }
        clientAsks(j, text); refresh(); toast(`Added as a task. Profit is now ${usd(money(j).profit)}`);
      } else { clientApproves(j); refresh(); toast(`${j.client} approved it. Time to send the invoice`); }
    });
  },
  invoice(id) { const j = jobById(id); dialog('invoiceModal', 'Send this invoice', paper(j, 'Invoice') + foot('Send invoice'), () => { sendInvoice(j); refresh(); toast(`Invoice ${j.invoice} sent to ${j.client}`); }); },
  paid(id) { const j = jobById(id); markPaid(j); refresh(); toast(`${usd(j.price)} received. ${j.name} made ${usd(money(j).profit)}`); },
  quote(id) { dialog('quoteModal', 'Quote', paper(jobById(id), 'Quote')); },
  seeinvoice(id) { dialog('seeModal', 'Invoice', paper(jobById(id), 'Invoice')); },
  cost(id) {
    const j = jobById(id);
    dialog('costModal', 'Add a cost', `${field('What is it for?', '<input name="label" maxlength="50" placeholder="Extra paint" required data-err="Say what it is for.">')}${field('Amount', '<input name="amount" type="number" inputmode="decimal" min="1" max="999999" step="0.01" required data-err="Use an amount of $1 or more.">')}${foot('Add cost')}`, (v) => {
      j.costs.push({ label: v.label.trim(), amount: Number(v.amount) }); note(j, `Cost added: ${v.label.trim()}, ${usd(Number(v.amount))}`); save(); refresh(); const m = money(j); toast(`${j.name}: ${m.profit < 0 ? usd(-m.profit) + ' loss' : usd(m.profit) + ' profit'}`);
    });
  },
  person(id) {
    const p = person(id), mine = openTasks().filter(({ t }) => t.who === id);
    dialog('personModal', p.name, `<div class="person">${face(id, 72)}<p>${p.role}<span>${hrs(hoursLastWeek(id))} in the last 7 days, ${hrs(hoursAhead(id))} still ahead</span></p></div>
      ${field('Cost per hour, $', `<input name="rate" type="number" inputmode="decimal" min="1" max="1000" step="0.5" value="${rate(id)}" required data-err="Use a number from 1 to 1,000.">`)}<p class="hint">Change this and the profit on every job they worked on changes too.</p>
      ${mine.length ? `<h3>Open tasks</h3><ul class="give">${mine.map(({ job, t }) => `<li><span><b>${esc(t.title)}</b><span>${esc(job.name)}, ${dueText(t.due).toLowerCase() === 'today' ? 'today' : dueText(t.due)}</span></span><select name="give-${t.id}" aria-label="Who does ${esc(t.title)}">${crew().map((q) => `<option value="${q.id}"${q.id === id ? ' selected' : ''}>${q.name}</option>`).join('')}</select></li>`).join('')}</ul>` : '<p class="empty">No open tasks.</p>'}${foot('Save')}`, (v) => {
      const was = sum(liveJobs(), (j) => money(j).profit); db.rates[id] = Number(v.rate);
      mine.forEach(({ job, t }) => { const to = v['give-' + t.id]; if (to !== id) { t.who = to; note(job, `${t.title} moved to ${person(to).name}`); } });
      save(); refresh(); const now = sum(liveJobs(), (j) => money(j).profit);
      toast(now === was ? 'Saved' : `Saved. Profit on open jobs is now ${usd(now)}`);
    });
  }
};

header(); refresh(); arrive();
const query = new URLSearchParams(location.search);
if (PAGE === 'team' && query.get('who') && crew().some((p) => p.id === query.get('who'))) ACTIONS.person(query.get('who'));
if (PAGE === 'job' && query.get('new')) { const j = jobById(query.get('id')); history.replaceState(null, '', jobLink(j || { id: '' })); if (j) toast(`${j.name} is now a job`); }
window.addEventListener('pageshow', (e) => { if (e.persisted) { db = load(); header(); refresh(); } });
