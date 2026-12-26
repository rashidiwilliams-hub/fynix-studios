/* Bundles slider: native scrolling, with arrows that move the highlighted card. */
(function () {
  var track = document.getElementById('bundles');
  if (!track) return;
  var cards = [].slice.call(track.children);
  var head = document.querySelector('.bd-navrow');
  var prev = document.querySelector('.bd-prev');
  var next = document.querySelector('.bd-next');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var active = 0;
  var timer;
  var moving = 0; // time until which an arrow-driven scroll is still running

  function setActive(i) {
    active = Math.max(0, Math.min(cards.length - 1, i));
    cards.forEach(function (c, n) { c.classList.toggle('is-active', n === active); });
    prev.disabled = active === 0;
    next.disabled = active === cards.length - 1;
  }

  function go(i, instant) {
    setActive(i);
    moving = Date.now() + 900;
    track.scrollTo({ left: cards[active].offsetLeft - cards[0].offsetLeft, behavior: instant || calm.matches ? 'instant' : 'smooth' });
  }

  function visible(card) {
    var t = track.getBoundingClientRect();
    var c = card.getBoundingClientRect();
    return c.left >= t.left - 2 && c.right <= t.right + 2;
  }

  // After a swipe, keep the highlight if its card is still in view; otherwise move it to the first card that is.
  function settle() {
    if (Date.now() < moving) { clearTimeout(timer); timer = setTimeout(settle, 200); return; }
    if (visible(cards[active])) return;
    for (var i = 0; i < cards.length; i++) if (visible(cards[i])) return setActive(i);
  }

  function align() {
    if (!head) return;
    var box = head.getBoundingClientRect();
    track.style.setProperty('--edge', Math.max(16, Math.round(box.left + parseFloat(getComputedStyle(head).paddingLeft))) + 'px');
  }

  prev.addEventListener('click', function () { go(active - 1); });
  next.addEventListener('click', function () { go(active + 1); });
  track.addEventListener('scroll', function () { clearTimeout(timer); timer = setTimeout(settle, 140); }, { passive: true });
  track.addEventListener('keydown', function (e) {
    if (e.target !== track || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
    e.preventDefault();
    go(active + (e.key === 'ArrowRight' ? 1 : -1));
  });
  cards.forEach(function (c, i) {
    c.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && Date.now() > moving) setActive(i); });
    c.addEventListener('focusin', function () { setActive(i); });
  });
  window.addEventListener('resize', function () {
    align();
    if (track.scrollLeft > 0) go(active, true);
  });
  align();
  setActive(0);
})();
