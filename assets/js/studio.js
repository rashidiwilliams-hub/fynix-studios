/* Homepage: scroll scenes, menus, carousel, FAQ and the WhatsApp question bar */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (x) => 1 - (1 - x) ** 3;
  root.classList.add('js');

  /* Split headings and the statement into words */
  $$('[data-split]').forEach((el) => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w, i) => `<span class="sw"><span style="--i:${i}">${w}</span></span>`).join(' ');
  });
  const statement = $('.statement p');
  statement.innerHTML = statement.textContent.trim().split(/\s+/).map((w) => `<span>${w}</span>`).join(' ');
  const words = $$('span', statement);

  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('[data-split], .reveal').forEach((el) => io.observe(el));

  /* Videos only play while on screen */
  const vio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !still) e.target.play().catch(() => {}); else e.target.pause(); }));
  $$('video').forEach((v) => vio.observe(v));

  /* Scroll scenes */
  const zone = $('.work-zone'), track = $('.work-track'), overlay = $('.sv'), art = $('.sv-art'), rows = $$('.sv-list li'), bar = $('.work-progress i');
  const frame = $('.reel-frame'), marquee = $('.mq-track'), after = $('.after-light');
  const HOLD = 336, ROW = 200;
  let move = 0, cur = null, mq = 0, last = 0, setW = 0;
  const measure = () => {
    move = Math.max(0, track.scrollWidth - track.clientWidth);
    zone.style.height = innerHeight + move + 1100 + rows.length * ROW + HOLD + 'px';
    setW = marquee.scrollWidth / 2;
  };
  const tick = (now) => {
    const dt = Math.min(50, now - last); last = now;
    const y = scrollY, vh = innerHeight;
    // statement words light up one after another
    const sr = statement.getBoundingClientRect(), sp = clamp((vh * .82 - sr.top) / (vh * .62));
    words.forEach((w, i) => { w.style.opacity = still ? 1 : .14 + .86 * clamp(sp * (words.length + 3) - i, 0, 3) / 3; });
    // showreel grows to full column width
    const fr = frame.parentElement.getBoundingClientRect();
    frame.style.transform = `scale(${still ? 1 : .92 + .08 * clamp((vh - fr.top) / (vh * .9))})`;
    // horizontal work track, then the services layer
    const d = y - zone.offsetTop, target = clamp(d, 0, move);
    if (cur === null || still || Math.abs(target - cur) > innerWidth * 2) cur = target; else cur += (target - cur) * (1 - Math.exp(-dt / 90));
    track.style.transform = `translate3d(${-cur}px,0,0)`;
    bar.style.transform = `scaleX(${move ? cur / move : 0})`;
    const o = clamp((d - move + 200) / 420);
    overlay.style.opacity = o; overlay.style.visibility = o ? 'visible' : 'hidden'; overlay.classList.toggle('is-live', o > .9);
    art.style.setProperty('--draw', clamp((d - move - 230) / 560));
    rows.forEach((r, i) => r.style.setProperty('--p', ease(clamp((d - move - 800 - i * ROW) / 330))));
    // cream while the second half of the work is on screen
    root.classList.toggle('is-light', d > 1050 && after.getBoundingClientRect().top > 70);
    root.classList.toggle('is-stuck', y > 40);
    if (!still) { mq = (mq + dt * .055) % setW; marquee.style.transform = `translate3d(${-mq}px,0,0)`; }
    requestAnimationFrame(tick);
  };
  measure(); addEventListener('resize', measure); addEventListener('load', measure); document.fonts?.ready.then(measure);
  requestAnimationFrame(tick);

  /* Keyboard users: bring a focused project or service into view */
  track.addEventListener('focusin', (e) => {
    const p = e.target.closest('.panel'); if (!p || !e.target.matches(':focus-visible')) return;
    track.parentElement.scrollLeft = 0;
    scrollTo({ top: zone.offsetTop + clamp(p.offsetLeft - (innerWidth - p.offsetWidth) / 2, 0, move) });
  });
  overlay.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) scrollTo({ top: zone.offsetTop + zone.offsetHeight - innerHeight }); });

  /* Project screenshots */
  $$('.panel').forEach((p) => {
    const shots = $$('.shot', p), thumbs = $$('.thumb', p);
    thumbs.forEach((t, i) => t.addEventListener('click', () => {
      shots.forEach((s, k) => s.classList.toggle('is-on', k === i));
      thumbs.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    }));
  });

  /* Label that follows the mouse over a project */
  const cursor = $('.cursor');
  if (matchMedia('(hover: hover)').matches) {
    addEventListener('pointermove', (e) => {
      cursor.style.translate = `${e.clientX}px ${e.clientY}px`;
      const t = e.target.closest?.('[data-cursor]'); cursor.classList.toggle('is-on', !!t && !e.target.closest('.thumbs'));
      if (t) cursor.firstElementChild.textContent = t.dataset.cursor;
    }, { passive: true });
  }

  /* Menus */
  const nav = $('.nav'), mega = $('.mega'), tops = $$('.nav-links [data-menu]'), panes = $$('.mega-pane'); let timer;
  const show = (name) => {
    clearTimeout(timer); const open = !!name;
    if (open) panes.forEach((p) => { p.hidden = p.dataset.pane !== name; });
    nav.classList.toggle('is-open', open); mega.inert = !open;
    tops.forEach((b) => b.setAttribute('aria-expanded', b.dataset.menu === name));
  };
  tops.forEach((b) => {
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(b.dataset.menu); });
    b.addEventListener('click', (e) => show(e.detail === 0 && b.getAttribute('aria-expanded') === 'true' ? null : b.dataset.menu));
  });
  $$('.nav-links a').forEach((a) => a.addEventListener('pointerenter', () => show(null)));
  nav.addEventListener('pointerleave', () => { timer = setTimeout(() => show(null), 160); });
  nav.addEventListener('pointerenter', () => clearTimeout(timer));
  nav.addEventListener('focusout', (e) => { if (e.relatedTarget && !nav.contains(e.relatedTarget)) show(null); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { const b = tops.find((t) => t.getAttribute('aria-expanded') === 'true'); show(null); b?.focus(); } });

  /* Package carousel */
  const pk = $('.pk-track'), [prev, next] = $$('.pk-nav button');
  const step = () => pk.firstElementChild.getBoundingClientRect().width;
  const sync = () => { prev.disabled = pk.scrollLeft < 8; next.disabled = pk.scrollLeft > pk.scrollWidth - pk.clientWidth - 8; };
  prev.addEventListener('click', () => pk.scrollBy({ left: -step(), behavior: still ? 'auto' : 'smooth' }));
  next.addEventListener('click', () => pk.scrollBy({ left: step(), behavior: still ? 'auto' : 'smooth' }));
  pk.addEventListener('scroll', sync, { passive: true }); sync();

  /* FAQ: one open at a time */
  const qs = $$('.faq-q');
  qs.forEach((q) => q.addEventListener('click', () => {
    const open = q.getAttribute('aria-expanded') !== 'true';
    qs.forEach((o) => { const on = o === q && open; o.setAttribute('aria-expanded', on); o.closest('.faq-item').querySelector('.faq-a').inert = !on; });
  }));

  /* Question bar opens WhatsApp with the question filled in */
  const chat = (text, from) => {
    window.fxTrack?.('whatsapp_click', { link_text: from, section: from });
    open('https://wa.me/5927135786?text=' + encodeURIComponent(text), '_blank', 'noopener');
  };
  $('.ask').addEventListener('submit', (e) => {
    e.preventDefault(); const f = e.currentTarget.elements.q, v = f.value.trim(); if (!v) return f.focus();
    chat(v, 'question bar');
  });

  /* Quote builder writes the WhatsApp message as options are tapped */
  const qb = $('.qb'), qbMsg = $('.qb-msg');
  const qbText = () => {
    const d = new FormData(qb), need = d.getAll('need'), last = need.pop();
    const want = last ? `I need ${need.length ? need.join(', ') + ' and ' : ''}${last}.` : "I'd like a quote.";
    return ['Hi Fynix, ' + want, ...['budget', 'start'].filter((k) => d.get(k)).map((k) => d.get(k) + '.')].join(' ');
  };
  qb.addEventListener('change', () => { qbMsg.textContent = qbText(); });
  qb.addEventListener('submit', (e) => { e.preventDefault(); chat(qbText(), 'quote builder'); });

  /* Section names from the previous homepage, so old links and bookmarks still land in the right place */
  const moved = { '#client-work': '#work', '#portfolio': '#work', '#our-packages': '#packages', '#bundles': '#packages', '#how-it-works': '#process' }[location.hash];
  if (moved) location.replace(moved);

  /* Georgetown time */
  const clock = $('.clock b'), fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Guyana', hour: '2-digit', minute: '2-digit' });
  const setClock = () => { clock.textContent = fmt.format(new Date()); }; setClock(); setInterval(setClock, 15000);
})();
