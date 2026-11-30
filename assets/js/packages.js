/* Packages page: highlight the current package in the sticky nav and fade rows in on scroll. */
(function () {
  var nav = document.getElementById('pk-sticky');
  var rows = Array.prototype.slice.call(document.querySelectorAll('.pk-row'));
  if (!nav || !rows.length) return;
  var links = Array.prototype.slice.call(nav.querySelectorAll('a'));

  function setActive(id) {
    links.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      if (on && nav.scrollWidth > nav.clientWidth + 1) {
        var inner = a.parentNode;
        inner.scrollTo({ left: a.offsetLeft - inner.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' });
      }
    });
  }

  function onScroll() {
    var line = window.innerHeight * 0.35, current = null;
    rows.forEach(function (r) { var b = r.getBoundingClientRect(); if (b.top <= line && b.bottom > line) current = r.id; });
    if (current) setActive(current);
    else { links.forEach(function (a) { a.classList.remove('is-active'); a.removeAttribute('aria-current'); }); }
  }
  var ticking = false;
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; onScroll(); }); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('pk-js');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  rows.forEach(function (r) { var g = r.querySelector('.pk-row-grid'); if (g) io.observe(g); });
})();
