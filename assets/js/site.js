/* Shared by every page: headings, menus, questions, the quote builder and the WhatsApp question bar */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');

  /* Split headings into words that rise into place */
  $$('[data-split]').forEach((el) => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w, i) => `<span class="sw"><span style="--i:${i}">${w}</span></span>`).join(' ');
  });

  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('[data-split], .reveal').forEach((el) => io.observe(el));

  /* Videos only play while on screen */
  const vio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !still) e.target.play().catch(() => {}); else e.target.pause(); }));
  $$('video:not(.film)').forEach((v) => vio.observe(v));

  const stuck = () => root.classList.toggle('is-stuck', scrollY > 40);
  addEventListener('scroll', stuck, { passive: true }); stuck();

  /* Label that follows the mouse over a project */
  const cursor = $('.cursor');
  if (cursor && matchMedia('(hover: hover)').matches) {
    addEventListener('pointermove', (e) => {
      cursor.style.translate = `${e.clientX}px ${e.clientY}px`;
      const t = e.target.closest?.('[data-cursor]'); cursor.classList.toggle('is-on', !!t);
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
  const later = (name, ms) => { clearTimeout(timer); timer = setTimeout(() => show(name), ms); };
  tops.forEach((b) => {
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') nav.classList.contains('is-open') ? later(b.dataset.menu, 240) : show(b.dataset.menu); });
    b.addEventListener('click', (e) => show((e.detail === 0 || e.pointerType === 'touch') && b.getAttribute('aria-expanded') === 'true' ? null : b.dataset.menu));
  });
  // The mouse often crosses other menu items on its way down to the panel, so wait before closing or switching
  $$('.nav-links a').forEach((a) => a.addEventListener('pointerenter', () => later(null, 320)));
  mega.addEventListener('pointerenter', () => clearTimeout(timer));
  nav.addEventListener('pointerleave', () => later(null, 320));
  nav.addEventListener('pointerenter', () => clearTimeout(timer));
  nav.addEventListener('focusout', (e) => { if (e.relatedTarget && !nav.contains(e.relatedTarget)) show(null); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { const b = tops.find((t) => t.getAttribute('aria-expanded') === 'true'); show(null); b?.focus(); } });

  addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' && !nav.contains(e.target)) show(null); });

  /* Phone and tablet menu, built from the same links */
  const burger = $('.burger'), sheet = $('.sheet'), wa = $('.nav-right .btn');
  [...$('.nav-links').children].forEach((item) => {
    if (item.matches('a')) { sheet.append(item.cloneNode(true)); return; }
    const box = document.createElement('details'), sum = document.createElement('summary'); box.name = 'menu';
    sum.innerHTML = item.innerHTML; box.append(sum, ...$$('a', panes.find((p) => p.dataset.pane === item.dataset.menu)).map((a) => a.cloneNode(true))); sheet.append(box);
  });
  const about = document.createElement('a'), gap = document.createElement('div'), quote = wa.cloneNode(true);
  about.href = $('.foot-cols a[href$="#about"]').getAttribute('href'); about.textContent = 'About'; gap.className = 'sheet-gap'; quote.className = 'btn btn-lg'; quote.textContent = 'Get a quote on WhatsApp'; sheet.append(about, gap, quote);
  const menu = (open) => {
    if (open) sheet.style.setProperty('--sheet', innerHeight - nav.getBoundingClientRect().bottom + 'px');
    nav.classList.toggle('is-menu', open); root.classList.toggle('is-menu-open', open); sheet.inert = !open;
    burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
  };
  burger.addEventListener('click', () => menu(!nav.classList.contains('is-menu')));
  sheet.addEventListener('click', (e) => { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-menu')) { menu(false); burger.focus(); } });
  matchMedia('(min-width: 1000px)').addEventListener('change', () => menu(false));

  /* Questions and lists that open: one at a time in each list */
  $$('.faq-q').forEach((q) => q.addEventListener('click', () => {
    const open = q.getAttribute('aria-expanded') !== 'true';
    $$('.faq-q', q.closest('.faq-item').parentElement).forEach((o) => { const on = o === q && open; o.setAttribute('aria-expanded', on); o.closest('.faq-item').querySelector('.faq-a').inert = !on; });
  }));

  /* Question bar opens WhatsApp with the question filled in */
  const chat = (text, from) => {
    window.fxTrack?.('whatsapp_click', { link_text: from, section: from });
    open('https://wa.me/5927135786?text=' + encodeURIComponent(text), '_blank', 'noopener');
  };
  $('.ask')?.addEventListener('submit', (e) => {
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
  if (qb) qb.addEventListener('change', () => { qbMsg.textContent = qbText(); });
  if (qb) qb.addEventListener('submit', (e) => { e.preventDefault(); chat(qbText(), 'quote builder'); });
})();
