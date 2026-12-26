/* Homepage portfolio slider. Going forward, the chosen card (a website screenshot) grows to
   fill the stage as the full-size website; going back plays the same in reverse. */
(function () {
  var root = document.querySelector('.sc');
  if (!root) return;
  var all = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  var one = function (s) { return root.querySelector(s); };
  var stage = one('.sc-stage'), media = one('.sc-media'), deck = one('.sc-deck');
  var slides = all('.sc-slide'), cards = all('.sc-card'), tabs = all('.sc-tab');
  var play = one('.sc-play'), bar = one('.sc-progress i'), count = one('.sc-count'), live = one('.sc-live');
  var n = slides.length, active = 0, moving = null, request = 0, timer = null;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var paused = reduced.matches, inView = false, hovering = false, focused = false;
  var DELAY = 6000;
  var loaded = {};

  // Desktop or phone capture of the real website, to suit the screen
  var phone = window.matchMedia('(max-width: 767px)');
  function shot(i) { return 'assets/images/showcase/' + slides[i].dataset.site + (phone.matches ? '-m' : '') + '.webp'; }

  function load(i) {
    if (!loaded[i]) {
      var img = new Image();
      img.src = shot(i);
      loaded[i] = img.decode ? img.decode().catch(function () {}) : Promise.resolve();
    }
    return loaded[i];
  }
  function layer(i) {
    var site = document.createElement('div'), img = document.createElement('img'), shade = document.createElement('div');
    site.className = 'sc-site';
    shade.className = 'sc-shade';
    img.alt = '';
    img.src = shot(i);
    site.appendChild(img);
    site.appendChild(shade);
    return site;
  }
  // Cards that sit past the right edge must not take keyboard focus
  function syncCards() {
    var right = stage.getBoundingClientRect().right, box = deck.getBoundingClientRect();
    var step = cards[0].offsetWidth * 1.1; // card plus its gap
    cards.forEach(function (c) {
      var off = c.classList.contains('is-hidden') || box.left + c.style.getPropertyValue('--slot') * step + step * 0.4 > right;
      c.tabIndex = off ? -1 : 0;
      if (off) c.setAttribute('aria-hidden', 'true'); else c.removeAttribute('aria-hidden');
    });
  }
  function firstSlotRect() {
    var s = media.getBoundingClientRect(), d = deck.getBoundingClientRect();
    return { left: d.left - s.left, top: d.top - s.top, width: cards[0].offsetWidth, height: d.height };
  }
  function box(r, radius) {
    return { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: radius + 'px' };
  }

  function render(prev, back) {
    slides.forEach(function (s, i) { s.classList.toggle('is-active', i === active); });
    tabs.forEach(function (t, i) {
      t.classList.toggle('is-active', i === active);
      if (i === active) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
    });
    cards.forEach(function (c, i) {
      var from = +c.style.getPropertyValue('--slot'), to = (i - active - 1 + n) % n;
      c.classList.toggle('is-jump', i === active || i === prev || (back ? to < from : to > from));
      c.classList.toggle('is-hidden', i === active || (back && i === prev));
      c.style.setProperty('--slot', to);
    });
    bar.style.transform = 'scaleX(' + (active + 1) / n + ')';
    count.textContent = ('0' + (active + 1)).slice(-2);
    syncCards();
  }

  function go(to, back, byUser) {
    to = (to + n) % n;
    var ticket = ++request;
    clearTimeout(timer);
    load(to).then(function () {
      if (ticket !== request) return;
      if (moving) moving();
      if (to === active) { schedule(); return; }
      move(to, back);
      if (byUser) live.textContent = slides[active].querySelector('.sc-title').textContent + ', project ' + (active + 1) + ' of ' + n;
      load((active + 1) % n);
      schedule();
    });
  }

  function move(to, back) {
    var prev = active, stageBox = { left: 0, top: 0, width: media.clientWidth, height: media.clientHeight };
    var old = media.lastElementChild, next = layer(to), card = cards[to];
    var animate = !reduced.matches && next.animate;
    var small, cardRect;
    if (!back) {
      var s = media.getBoundingClientRect(), c = card.getBoundingClientRect();
      cardRect = { left: c.left - s.left, top: c.top - s.top, width: c.width, height: c.height };
    }
    var hadFocus = document.activeElement === card;
    active = to;
    render(prev, back);
    if (hadFocus) slides[active].querySelector('.sc-open').focus({ preventScroll: true });

    if (!animate) { media.replaceChildren(next); cards[prev].classList.remove('is-hidden'); return; }

    var flying, frames;
    if (back) {
      media.insertBefore(next, old);
      flying = old; small = firstSlotRect();
      frames = [box(stageBox, 0), box(small, 12)];
    } else {
      media.appendChild(next);
      flying = next;
      frames = [box(cardRect, 12), box(stageBox, 0)];
    }
    var timing = { duration: 850, easing: 'cubic-bezier(0.65, 0, 0.2, 1)', fill: 'both' };
    var anim = flying.animate(frames, timing);
    // The website screenshot travels with the full-size one and fades out (or in, going back)
    var ghost = cards[back ? prev : to].querySelector('img').cloneNode();
    ghost.className = 'sc-ghost';
    ghost.loading = 'eager';
    flying.insertBefore(ghost, flying.lastElementChild);
    ghost.animate({ opacity: back ? [0, 1] : [1, 0] }, timing);
    // The dark lower fade arrives with the website, so the growing card stays visible
    flying.lastElementChild.animate({ opacity: back ? [1, 0] : [0, 1] }, timing);
    moving = function () {
      moving = null;
      anim.onfinish = null;
      anim.cancel();
      media.replaceChildren(next);
      cards[prev].classList.remove('is-hidden');
      syncCards();
    };
    anim.onfinish = moving;
  }

  function schedule() {
    clearTimeout(timer);
    if (paused || !inView || hovering || focused || document.hidden) return;
    timer = setTimeout(function () { go(active + 1, false, false); }, DELAY);
  }
  function setPaused(v) {
    paused = v;
    root.classList.toggle('is-paused', v);
    play.setAttribute('aria-label', v ? 'Play slideshow' : 'Pause slideshow');
    schedule();
  }

  one('.sc-next').addEventListener('click', function () { go(active + 1, false, true); });
  one('.sc-prev').addEventListener('click', function () { go(active - 1, true, true); });
  play.addEventListener('click', function () { setPaused(!paused); });
  cards.forEach(function (c, i) { c.addEventListener('click', function () { go(i, false, true); }); });
  tabs.forEach(function (t, i) { t.addEventListener('click', function () { go(i, i === (active - 1 + n) % n, true); }); });

  // Hold the slideshow while someone is reading, choosing or tabbing through it
  [one('.sc-copy'), deck, one('.sc-tabs')].forEach(function (el) {
    el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hovering = true; schedule(); } });
    el.addEventListener('pointerleave', function () { hovering = false; schedule(); });
  });
  root.addEventListener('focusin', function (e) { focused = e.target.matches(':focus-visible'); schedule(); });
  root.addEventListener('focusout', function () { focused = false; schedule(); });
  document.addEventListener('visibilitychange', schedule);

  // Swipe
  var startX = 0, startY = 0;
  stage.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; startY = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - startX, dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    go(active + (dx < 0 ? 1 : -1), dx > 0, true);
  }, { passive: true });

  new IntersectionObserver(function (entries) {
    inView = entries[entries.length - 1].isIntersecting;
    if (inView) {
      root.classList.add('is-ready');
      load((active + 1) % n);
      cards.forEach(function (c) { c.querySelector('img').loading = 'eager'; });
    }
    schedule();
  }, { threshold: 0.45 }).observe(stage);

  window.addEventListener('resize', syncCards);
  phone.addEventListener('change', function () {
    loaded = {};
    if (moving) moving();
    media.replaceChildren(layer(active));
  });
  setPaused(paused);
  render(-1, false);
})();
