/* Right-edge dot navigation: jumps between the main sections and shows where you are.
   Works on the home page (sections) and the packages page (the six packages). */
(function () {
  var configs = [
    { test: '#our-packages', items: [
      ['home', 'Home'], ['client-work', 'Client work'], ['portfolio', 'Portfolio'], ['our-packages', 'Packages'],
      ['how-it-works', 'How it works'], ['about', 'About'], ['site-footer', 'Contact']
    ] },
    { test: '.pk-row', items: [
      ['establish-your-presence', 'Establish Your Presence'], ['fresh-coat-of-paint', 'Fresh Coat of Paint'],
      ['open-24-7', 'Open 24/7'], ['automate-it', 'Automate It'], ['zero-to-launch', 'Zero to Launch'], ['make-your-mark', 'Make Your Mark']
    ] }
  ];
  var cfg = null;
  for (var i = 0; i < configs.length; i++) { if (document.querySelector(configs[i].test)) { cfg = configs[i]; break; } }
  if (!cfg) return;

  var items = cfg.items.filter(function (it) { return document.getElementById(it[0]); });
  if (items.length < 2) return;

  var nav = document.createElement('nav');
  nav.className = 'side-dots';
  nav.setAttribute('aria-label', 'Jump between sections');
  var links = items.map(function (it) {
    var a = document.createElement('a');
    a.href = '#' + it[0];
    a.setAttribute('aria-label', it[1]);
    a.innerHTML = '<i aria-hidden="true"></i><span aria-hidden="true">' + it[1] + '</span>';
    nav.appendChild(a);
    return a;
  });
  document.body.appendChild(nav);

  var sections = items.map(function (it) { return document.getElementById(it[0]); });
  function update() {
    var line = window.innerHeight * 0.4, current = 0;
    sections.forEach(function (s, idx) { if (s.getBoundingClientRect().top <= line) current = idx; });
    var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) current = sections.length - 1;
    if (window.FX_SCREENS && window.FX_SCREENS.on) current = window.FX_SCREENS.index();   // homepage sections are pinned while they change over
    links.forEach(function (a, idx) {
      var on = idx === current;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  var last = 0, timer = null;
  function onScroll() {
    var now = Date.now();
    if (now - last > 60) { last = now; update(); }
    else if (!timer) { timer = setTimeout(function () { timer = null; last = Date.now(); update(); }, 70); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  if ('ResizeObserver' in window) { new ResizeObserver(onScroll).observe(document.body); } // layout shifts from lazy images
  update();
})();
