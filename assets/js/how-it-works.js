/* How it works: a timeline line that fills as you scroll, lighting each stage and drawing its blueprint figure.
   Everything is visible by default; the animated state only applies when this script runs and motion is allowed. */
(function () {
  var wrap = document.querySelector('.hiw-wrap');
  if (!wrap) return;
  var items = Array.prototype.slice.call(wrap.querySelectorAll('.tp-hiw-list > li'));
  var fill = wrap.querySelector('.hiw-line i');
  if (!items.length || !fill) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // pathLength=1 lets one dash value draw every outline at its own length; dashed strokes just fade in
  var SHAPES = 'path, rect, circle';
  items.forEach(function (li) {
    li.querySelectorAll('.tp-hiw-fig ' + SHAPES).forEach(function (el) {
      if (el.closest('.dim') || el.getAttribute('stroke-dasharray')) { el.classList.add('hiw-fade'); return; }
      if (el.classList.contains('dot')) { el.classList.add('hiw-fade'); return; }
      el.setAttribute('pathLength', '1');
      el.classList.add('hiw-draw');
    });
  });
  document.documentElement.classList.add('hiw-js');

  var mq = window.matchMedia('(min-width: 992px)');
  var ticking = false;

  function update() {
    ticking = false;
    var vh = window.innerHeight;
    var r = wrap.getBoundingClientRect();
    var horizontal = mq.matches;
    var p;
    if (horizontal) p = (vh * 0.88 - r.top) / (vh * 0.42);
    else p = (vh * 0.7 - r.top) / r.height;
    p = Math.max(0, Math.min(1, p));
    var total = horizontal ? r.width : r.height;
    var px = p * total;
    fill.style.transform = horizontal ? 'scaleX(' + p + ')' : 'scaleY(' + p + ')';
    items.forEach(function (li) {
      var offset = horizontal ? li.offsetLeft : li.offsetTop;
      // a stage lights once the line reaches its node (the first one lights as soon as the line starts)
      li.classList.toggle('is-on', p > 0 && px >= offset - 1);
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', onScroll);
  update();
})();
