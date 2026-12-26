/* Flagship Apps page: countdowns (Guyana time, UTC-4) and phone screen switcher. */
(function () {
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  document.querySelectorAll('[data-launch]').forEach(function (box) {
    var target = new Date(box.getAttribute('data-launch')).getTime();
    var f = { d: box.querySelector('[data-u="d"]'), h: box.querySelector('[data-u="h"]'), m: box.querySelector('[data-u="m"]'), s: box.querySelector('[data-u="s"]') };
    function tick() {
      var diff = target - Date.now();
      if (diff <= 0) { box.classList.add('is-live'); return false; }
      var s = Math.floor(diff / 1000);
      f.d.textContent = Math.floor(s / 86400);
      f.h.textContent = pad(Math.floor(s % 86400 / 3600));
      f.m.textContent = pad(Math.floor(s % 3600 / 60));
      f.s.textContent = pad(s % 60);
      return true;
    }
    if (tick()) { var t = setInterval(function () { if (!tick()) clearInterval(t); }, 1000); }
  });

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-stage]').forEach(function (stage) {
    var chips = [].slice.call(stage.querySelectorAll('.ap-chip'));
    var panes = [].slice.call(stage.querySelectorAll('.ap-pane'));
    var i = 0, timer;
    function show(n) {
      i = n;
      chips.forEach(function (c, k) { c.setAttribute('aria-selected', k === n ? 'true' : 'false'); });
      panes.forEach(function (p, k) { p.classList.toggle('is-on', k === n); });
    }
    function auto() { if (reduce) return; clearInterval(timer); timer = setInterval(function () { show((i + 1) % panes.length); }, 4500); }
    chips.forEach(function (c, k) { c.addEventListener('click', function () { show(k); auto(); }); });
    show(0); auto();
  });
})();
