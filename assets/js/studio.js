/* Homepage: scroll scenes and the package carousel. Menus, questions and forms are in site.js */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (x) => 1 - (1 - x) ** 3;

  /* The statement lights up word by word */
  const statement = $('.statement p');
  statement.innerHTML = statement.textContent.trim().split(/\s+/).map((w) => `<span>${w}</span>`).join(' ');
  const words = $$('span', statement);

  /* The film: starts once a third of it is showing, stops off screen, and stays paused if the visitor paused it */
  const film = $('.film'), playBtn = $('.film-play'), soundBtn = $('.film-sound');
  let wanted = !still, seen = false;
  const syncFilm = () => { if (wanted && seen) film.play().catch(() => {}); else film.pause(); };
  const label = () => {
    playBtn.classList.toggle('is-on', !film.paused); playBtn.setAttribute('aria-label', film.paused ? 'Play film' : 'Pause film');
    soundBtn.classList.toggle('is-on', !film.muted); soundBtn.setAttribute('aria-label', film.muted ? 'Turn sound on' : 'Turn sound off');
  };
  ['play', 'pause', 'volumechange'].forEach((n) => film.addEventListener(n, label));
  playBtn.addEventListener('click', () => { wanted = film.paused; seen = true; syncFilm(); });
  soundBtn.addEventListener('click', () => { film.muted = !film.muted; if (!film.muted) { film.currentTime = 0; wanted = seen = true; syncFilm(); } });
  new IntersectionObserver(([e]) => { seen = e.intersectionRatio >= .33; syncFilm(); }, { threshold: [0, .33] }).observe(film);
  // Portrait film in the tall phone frame, landscape film in the wide one. Swaps if the screen turns or resizes, and carries on from the same moment
  const phone = matchMedia('(max-width: 767px)');
  const pickFilm = () => {
    const shape = phone.matches ? 'tall' : 'wide', at = film.currentTime;
    film.poster = film.dataset[shape + 'Poster']; film.src = film.dataset[shape];
    if (at) film.addEventListener('loadedmetadata', () => { film.currentTime = at; }, { once: true });
    syncFilm();
  };
  phone.addEventListener('change', pickFilm); pickFilm();
  label();

  /* Scroll scenes */
  const zone = $('.work-zone'), overlay = $('.sv'), art = $('.sv-art'), rows = $$('.sv-list li');
  const sites = $$('.wk-site'), items = $$('.wk-item'), cards = $$('.wk-card'), deck = $('.wk-deck'), nextUp = $('.wk-next'), sitesBox = $('.wk-sites');
  const bar = $('.wk-bar i'), count = $('.wk-count b'), [back, on] = $$('.wk-ctrl button');
  const frame = $('.reel-frame'), marquee = $('.mq-track'), after = $('.after-light');
  const HOLD = 336, ROW = 200, N = sites.length, wk = $('.wk'), panel = $('.wk-panel');
  // scroll distance per project, and how long the last one stays before the services layer; shorter (pace) for thumbs
  let pace = 1, STEP = 900, move = 0, end = 0, seats = 3;
  let cur = null, active = -1, slot = null, mq = 0, last = 0, setW = 0;
  const measure = () => {
    pace = innerWidth < 768 || innerHeight < 560 ? .6 : innerWidth < 1000 ? .8 : 1;
    STEP = 900 * pace; move = (N - 1) * STEP; end = move + 700 * pace;
    wk.style.setProperty('--ratio', (panel.offsetHeight / panel.offsetWidth).toFixed(4));
    seats = +getComputedStyle($('.wk-side')).getPropertyValue('--seats') || 3;
    const a = sitesBox.getBoundingClientRect(), b = deck.getBoundingClientRect(), w = cards[0].offsetWidth;
    slot = { x: b.left - a.left, y: b.top - a.top, w, k: w / a.width };
    zone.style.setProperty('--travel', end + (1100 + rows.length * ROW + HOLD) * pace + 'px');
    setW = marquee.scrollWidth / 2; drawn = null;
  };
  /* The next card grows over the current website, in step with the scroll the whole way */
  let drawn = null;
  const projects = (d) => {
    const raw = clamp(d / STEP, 0, N - 1), base = Math.floor(raw), t = raw - base;
    const f = base + (still ? Math.round(t) : t * t * (3 - 2 * t)), gap = slot.w + 16;
    sites.forEach((el, i) => {
      const k = i - f, g = clamp(k), seat = Math.max(0, k - 1), a = k < 0 ? 1 : clamp(seats - seat), seen = k > -1 && a > 0;
      el.style.visibility = seen ? 'visible' : 'hidden'; if (!seen) return;
      const scale = 1 + (slot.k - 1) * g, x = slot.x * g + seat * gap;
      el.style.transform = `translate3d(${x}px,${slot.y * g}px,0) scale(${scale})`;
      el.style.borderRadius = 8 / scale + 'px'; el.style.opacity = a; el.style.zIndex = k > 0 && k < 1 ? 1 : 0; el.classList.toggle('is-rising', k > .01 && k < .99);
      cards[i].style.transform = `translate3d(${(k - 1) * gap}px,0,0)`;
    });
    cards.forEach((c, i) => { const k = i - f, a = k < 1 ? clamp(k * 3 - 2) : clamp(seats + 1 - k); c.style.opacity = a; c.style.visibility = a > .05 ? 'visible' : 'hidden'; });
    // the invitation after the last project widens to fill whatever space the cards leave
    const seat = N - f - 1, room = clamp(seats - seat, 0, seats);
    nextUp.style.transform = `translate3d(${seat * gap}px,0,0)`; nextUp.style.width = Math.max(1, room) * gap - 16 + 'px';
    nextUp.style.opacity = clamp(room); nextUp.style.visibility = room > .05 ? 'visible' : 'hidden';
    items.forEach((el, i) => {
      const k = i - f, a = clamp(1 - Math.abs(k) * 2.4);
      el.style.opacity = a; el.style.visibility = a ? 'visible' : 'hidden'; el.style.transform = `translate3d(${k * 60}px,0,0)`;
    });
    bar.style.transform = `scaleX(${(f + 1) / N})`;
    const now = Math.round(f); if (now === active) return; active = now;
    sites.forEach((el, i) => el.classList.toggle('is-on', i === now));
    count.textContent = now + 1; back.disabled = now === 0; on.disabled = now === N - 1;
  };
  const goTo = (i) => scrollTo({ top: zone.offsetTop + clamp(i, 0, N - 1) * STEP, behavior: still ? 'auto' : 'smooth' });
  cards.forEach((b, i) => b.addEventListener('click', () => goTo(i)));
  back.addEventListener('click', () => goTo(active - 1)); on.addEventListener('click', () => goTo(active + 1));
  // load every website before its card starts to grow
  new IntersectionObserver((es, o) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); $$('img', sitesBox).forEach((m) => { m.loading = 'eager'; }); } }, { rootMargin: '1500px 0px' }).observe(zone);
  const tick = (now) => {
    const dt = Math.min(50, now - last); last = now;
    const y = scrollY, vh = innerHeight;
    // statement words light up one after another
    const sr = statement.getBoundingClientRect(), sp = clamp((vh * .82 - sr.top) / (vh * .62));
    words.forEach((w, i) => { w.style.opacity = still ? 1 : .14 + .86 * clamp(sp * (words.length + 3) - i, 0, 3) / 3; });
    // showreel grows to full column width
    const fr = frame.parentElement.getBoundingClientRect();
    frame.style.transform = `scale(${still ? 1 : .92 + .08 * clamp((vh - fr.top) / (vh * .9))})`;
    // projects, then the services layer; both follow the smoothed scroll so a fast flick never skips the last project
    const target = clamp(y - zone.offsetTop, -1, zone.offsetHeight);
    if (cur === null || still || Math.abs(target - cur) > innerWidth * 3) cur = target; else cur += (target - cur) * (1 - Math.exp(-dt / 150));
    if (Math.abs(target - cur) < .1) cur = target;
    const d = cur; if (d !== drawn) { projects(d); drawn = d; }
    const e = (d - end) / pace, o = clamp(e / 420);
    overlay.style.opacity = o; overlay.style.visibility = o ? 'visible' : 'hidden'; overlay.classList.toggle('is-live', o > .9);
    art.style.setProperty('--draw', clamp((e - 430) / 560));
    rows.forEach((r, i) => r.style.setProperty('--p', ease(clamp((e - 800 - i * ROW) / 330))));
    root.classList.toggle('is-work', y > zone.offsetTop - vh * .45 && o < .6);
    // cream while the second half of the work is on screen
    root.classList.toggle('is-light', d > move / 2 && after.getBoundingClientRect().top > 70);
    if (!still) { mq = (mq + dt * .055) % setW; marquee.style.transform = `translate3d(${-mq}px,0,0)`; }
    requestAnimationFrame(tick);
  };
  measure(); addEventListener('resize', measure); addEventListener('load', measure); document.fonts?.ready.then(measure);
  requestAnimationFrame(tick);

  /* Keyboard users: bring a focused service into view */
  overlay.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) scrollTo({ top: zone.offsetTop + zone.offsetHeight - innerHeight }); });

  /* Touch screens: a stage shows its picture while it is around the middle of the screen */
  const sio = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('is-seen', e.isIntersecting)), { rootMargin: '-28% 0px -28% 0px' });
  $$('.stage').forEach((el) => sio.observe(el));

  /* Package carousel */
  const pk = $('.pk-track'), [prev, next] = $$('.pk-nav button');
  const step = () => pk.firstElementChild.getBoundingClientRect().width;
  const sync = () => { prev.disabled = pk.scrollLeft < 8; next.disabled = pk.scrollLeft > pk.scrollWidth - pk.clientWidth - 8; };
  prev.addEventListener('click', () => pk.scrollBy({ left: -step(), behavior: still ? 'auto' : 'smooth' }));
  next.addEventListener('click', () => pk.scrollBy({ left: step(), behavior: still ? 'auto' : 'smooth' }));
  pk.addEventListener('scroll', sync, { passive: true }); sync();

  /* Section names from the previous homepage, so old links and bookmarks still land in the right place */
  const moved = { '#client-work': '#work', '#portfolio': '#work', '#our-packages': '#packages', '#bundles': '#packages', '#how-it-works': '#process' }[location.hash];
  if (moved) location.replace(moved);

})();
