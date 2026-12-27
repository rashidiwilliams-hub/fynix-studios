/* Homepage screen transitions: one scroll, swipe or key press past the end of a section plays the whole change to the next one:
   its surface crumbles into fine particles that blow away to the right, uncovering what is underneath (styles in screens.css). Scrolling back plays it in reverse.
   Inside a section taller than the screen, scrolling is normal.
   Loads before the hero scripts, so the page is laid out before they measure it. */
(function () {
  // Every screen size; visitors who ask for less motion keep the plain scroll
  var fits = matchMedia('(prefers-reduced-motion: no-preference)');
  var ids = ['home', 'client-work', 'portfolio', 'our-packages', 'how-it-works', 'about', 'site-footer'];
  var TIME = 1700, LEAVE = 0.78;   // length of the transition in ms; share of it spent breaking up, the rest lets the last particles fly off
  var LENGTH = 0.85;               // scroll room between two sections, in screens. Nothing moves in it, so leftover momentum is never seen
  var root = document.documentElement, screens = [], fx = null, V = 0, last = 0, booted = false, jumping = false;
  var at = 0, play = null, calm = 0;   // section showing; transition running; until when leftover momentum is ignored
  var api = window.FX_SCREENS = { on: false, index: index, shows: shows };

  /* ---------- drawing: the crumbling surface and the loose particles ---------- */
  var W = 0, COLS = 8, ROWS = 4, FRAMES = COLS * ROWS;   // the crumbling is drawn once as a sheet of frames, used as a CSS mask
  var HEAD = '#version 300 es\nprecision highp float;\n' +
    'float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }\n' +
    'float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }\n' +
    // When each spot lets go, 0 to 1: uneven patches, earlier on the left. Shared, so particles leave from where the holes open
    'float when(vec2 uv, float wide, float grain){ vec2 q=mat2(.8,.6,-.6,.8)*uv*vec2(wide,1.)+7.; float c=noise(q*4.)*.45+noise(q*11.+5.)*.35+noise(q*29.+9.)*.2;' +
    ' return .44*uv.x+.26*smoothstep(.2,.8,c)+.3*grain; }\n';
  var QUAD = HEAD + 'void main(){ vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }';
  var MASK = HEAD + 'out vec4 o; uniform vec2 res; uniform float wide;' +
    'void main(){ vec2 size=res/vec2('+COLS+'.,'+ROWS+'.), px=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y), cell=floor(px/size), at=px-cell*size;' +
    ' float t=(cell.x+cell.y*'+COLS+'.+1.)/'+FRAMES+'.; o=vec4(smoothstep(t-.01,t+.05,when(at/size,wide,hash(floor(at)+3.7))*.95+.05)); }';
  var DOT_V = HEAD + 'in vec4 r; out float fade, tone; uniform float p, time, gain, wide, dpr;' +
    'void main(){ float age=(p-when(r.xy,wide,r.w)*'+LEAVE+')/(.14+.2*r.z);' +       // breaks off as its spot opens, slowly at first, then the wind takes it
    ' float e=pow(max(age,0.),1.7), blow=.08+.26*fract(r.z*17.); vec2 q=vec2(r.x+e*blow,r.y);' +
    ' q.y+=((noise(vec2(q.x*4.-time*.05,r.y*5.))-.5)*.26-.05*r.w)*e;' +
    ' fade=age<0.||age>1.?0.:smoothstep(0.,.08,age)*(1.-age*age)*gain*(.55+.45*fract(r.z*37.)); tone=fract(r.w*53.);' +
    ' gl_Position=fade>0.?vec4(q.x*2.-1.,1.-q.y*2.,0.,1.):vec4(2.,2.,2.,1.); gl_PointSize=dpr*((1.5+1.5*fract(r.w*71.)*fract(r.w*71.))*(1.-.35*age)+1.1); }';
  var DOT_F = HEAD + 'in float fade, tone; out vec4 o; void main(){ float m=smoothstep(.5,.3,length(gl_PointCoord-.5))*fade; o=vec4(mix(vec3(1.,.353,.149),vec3(1.,.55,.36),tone)*m,m); }';

  function engine() {
    var canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return null;
    function program(vs, fs) {
      var pr = gl.createProgram(), u = {};
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (s) {
        var sh = gl.createShader(s[0]); gl.shaderSource(sh, s[1]); gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(sh));
        gl.attachShader(pr, sh);
      });
      gl.bindAttribLocation(pr, 0, 'r'); gl.linkProgram(pr);
      ['p', 'time', 'gain', 'wide', 'dpr', 'res'].forEach(function (n) { u[n] = gl.getUniformLocation(pr, n); });
      return { id: pr, u: u };
    }
    var mask = program(QUAD, MASK), dots = program(DOT_V, DOT_F), N = 13000, sheet = new Image(), shape = 0;

    function crumble() {   // draws the sheet for the current screen shape
      if (Math.abs(W / V / shape - 1) < 0.03) return;
      shape = W / V;
      var q = Math.min(1, Math.sqrt(2.2e5 / (W * V)));
      canvas.width = Math.round(W * q) * COLS; canvas.height = Math.round(V * q) * ROWS;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(mask.id); gl.uniform1f(mask.u.wide, shape); gl.uniform2f(mask.u.res, canvas.width, canvas.height); gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.toBlob(function (blob) {
        if (!blob) return console.error('no mask image');
        var next = new Image(); next.src = URL.createObjectURL(blob);
        next.decode().then(function () {
          root.style.setProperty('--fx-sheet', 'url("' + next.src + '")');
          if (sheet.src) URL.revokeObjectURL(sheet.src);
          sheet = next;   // kept, so the browser holds on to the decoded picture
        }, console.error);
      });
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(N * 4).map(Math.random), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    canvas.className = 'fx-particles'; canvas.setAttribute('aria-hidden', 'true');
    return {
      canvas: canvas, crumble: crumble,
      draw: function (p, gain, time) {
        var dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(root.clientWidth * dpr), h = Math.round(V * dpr);
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(dots.id); gl.uniform1f(dots.u.p, p); gl.uniform1f(dots.u.gain, gain); gl.uniform1f(dots.u.time, time);
        gl.uniform1f(dots.u.wide, shape); gl.uniform1f(dots.u.dpr, dpr);
        gl.drawArrays(gl.POINTS, 0, Math.round(N * Math.min(1, Math.max(0.16, root.clientWidth * V / 2073600))));   // fewer on smaller screens
      }
    };
  }

  /* ---------- layout ---------- */
  var sizes = 'ResizeObserver' in window ? new ResizeObserver(function () { if (api.on) measure(); }) : null;
  function build() {
    screens = ids.map(function (id, i) {
      var el = document.getElementById(id), box = document.createElement('div');
      box.className = 'fx-screen'; box.style.zIndex = ids.length - i;   // each section sits on top of the one it reveals
      el.parentNode.insertBefore(box, el); box.appendChild(el);
      return { id: id, el: el, box: box, shown: 0 };
    });
  }
  // The CSS 100vh, not innerHeight: on phones it stays put while the browser bars slide in and out
  var ruler = document.createElement('div'); ruler.className = 'fx-ruler'; ruler.setAttribute('aria-hidden', 'true');
  // A one-pixel element that always uses the sheet, so it is ready the moment a transition starts
  var warm = document.createElement('div'); warm.className = 'fx-warm'; warm.setAttribute('aria-hidden', 'true');
  var redraw = 0;
  function measure() {
    V = ruler.offsetHeight || window.innerHeight; W = root.clientWidth;
    var top = 0, D = Math.round(V * LENGTH), n = screens.length;
    screens.forEach(function (s, i) {
      var h = Math.max(V, s.el.offsetHeight), hold = i ? D : 0;
      s.above = h + hold - V;              // height of the box above the part on screen
      s.box.style.setProperty('--hold', hold + 'px'); s.box.style.setProperty('--top', V - h - hold + 'px');
      s.home = i ? top + D : 0;            // scroll position where this section has fully arrived
      s.start = top + s.above;             // its last scroll position: any further changes section
      top = s.start;
    });
    if (api.on && !play && !jumping && document.readyState === 'complete') keep();
    clearTimeout(redraw); redraw = setTimeout(function () { if (!play) fx.crumble(); }, booted === 'done' ? 300 : 0);
    booted = 'done';
  }
  function index() { var i = 0; while (i < screens.length - 1 && screens[i].shown > 0.5) i++; return i; }
  // Pinned sections still count as "in view" to the browser, so other scripts ask here instead
  function shows(el) { return !api.on || screens[index()].box.contains(el); }

  /* ---------- the loop ---------- */
  function paint(now) {
    var leaving = null;
    for (var i = 0; i < screens.length - 1; i++) {
      var s = screens[i], on = s.shown > 0 && s.shown < 1, c = s.box.classList;
      if (on) {
        var f = Math.min(FRAMES - 1, Math.floor(s.shown / LEAVE * FRAMES));
        if (f !== s.frame) { s.frame = f; s.box.style.setProperty('--at', -(f % COLS) * W + 'px ' + (s.above - Math.floor(f / COLS) * V) + 'px'); }
        leaving = s;
      }
      c.toggle('is-leaving', on); c.toggle('is-spent', s.shown > 0.5); c.toggle('is-gone', s.shown >= 1);
    }
    fx.canvas.classList.toggle('is-on', !!leaving);
    if (leaving) { var q = leaving.shown; fx.draw(q, Math.min(1, q / 0.02, (1 - q) / 0.05), now / 1000 % 1000); }
    var here = screens[index()].id;
    if (root.dataset.screen !== here) root.dataset.screen = here;
    if (window.FX_HERO) {   // the hero holds still while it breaks up and rests while hidden, which keeps the transition smooth
      var hidden = screens[0].shown > 0;
      if (hidden !== api.heroHidden) { api.heroHidden = hidden; window.FX_HERO.visible = !hidden; }
    }
  }
  function jump(y) { if (Math.abs(window.scrollY - y) > 0.5) window.scrollTo({ top: y, behavior: 'instant' }); }
  function keep() { var y = window.scrollY, s = screens[at]; jump(at < screens.length - 1 ? Math.min(s.start, Math.max(s.home, y)) : Math.max(s.home, y)); }
  function settle(i) {   // show section i with no transition
    at = i; play = null; screens.forEach(function (s, k) { s.shown = k < i ? 1 : 0; }); paint(performance.now());
  }
  function start(to) { play = { to: to, on: to > at, s: screens[Math.min(at, to)], t: 0 }; }
  function loop(now) {
    if (!api.on) return;
    requestAnimationFrame(loop);
    var dt = Math.min(now - last, 50); last = now;
    if (jumping) return;
    if (play) {
      play.t = Math.min(1, play.t + dt / TIME);
      var t = play.t, e = t * t * (3 - 2 * t) * 0.6 + t * 0.4;   // eases in and out, but keeps moving at both ends
      play.s.shown = play.on ? e : 1 - e;
      if (t < 1) jump(play.s.start + Math.round(V * LENGTH / 2));   // hold the page in the still zone
      else { var to = play.to, end = play.on ? screens[to].home : screens[to].start; settle(to); jump(end); calm = now + 500; return; }
      return paint(now);
    }
    // Scrolled past the edge of the section by touch momentum, the scrollbar or anything else not caught below
    var y = window.scrollY, s = screens[at], far = V * LENGTH * 1.5, n = screens.length - 1;
    var past = at < n && y > s.start + 1 ? y - s.start : at && y < s.home - 1 ? y - s.home : 0;
    if (!past) return;
    if (document.readyState !== 'complete' || Math.abs(past) > far) {   // a long jump, or the browser restoring its place
      var i = n; while (i && y < screens[i].home - V * LENGTH / 2) i--;
      settle(i); keep();
    } else if (now < calm) keep();
    else start(at + (past > 0 ? 1 : -1));
  }

  /* ---------- one scroll, swipe or key press ---------- */
  // Moves by dy if there is room left in the section; at its edge, plays the transition. True when the browser should not scroll itself
  function push(dy) {
    if (play || jumping) return true;
    var on = dy > 0, s = screens[at], y = window.scrollY;
    if (on ? at === screens.length - 1 : !at) return false;
    var edge = on ? s.start : s.home, room = Math.abs(edge - y);
    if (room <= 2) { start(at + (on ? 1 : -1)); return true; }
    if (Math.abs(dy) < room) return false;
    window.scrollTo({ top: edge, behavior: room > 40 ? 'smooth' : 'instant' });
    return true;
  }
  function inner(el, dy) {   // something inside the section that can still scroll that way
    for (; el && !el.classList.contains('fx-screen'); el = el.parentElement) {
      var room = el.scrollHeight - el.clientHeight;
      if (room > 1 && /auto|scroll/.test(getComputedStyle(el).overflowY) && (dy > 0 ? el.scrollTop < room - 1 : el.scrollTop > 1)) return true;
    }
    return false;
  }
  function inside(el) { return el && el.closest && el.closest('.fx-screen'); }
  var wheel = { at: 0, size: 0, spent: false };
  document.addEventListener('wheel', function (e) {
    if (!api.on || e.ctrlKey || e.defaultPrevented || !inside(e.target) || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    var dy = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? V : 1), now = performance.now(), size = Math.abs(dy);
    // A trackpad keeps sending events after the fingers lift: one flick should not run through several sections
    if (wheel.spent && !play && (now - wheel.at > 160 || size > wheel.size * 1.5 + 8 || now > calm + 300)) wheel.spent = false;
    wheel.at = now; wheel.size = size;
    if (!dy || !wheel.spent && inner(e.target, dy)) return;
    if (wheel.spent || push(dy)) e.preventDefault();
    if (play) wheel.spent = true;
  }, { passive: false });

  var touch = null;
  document.addEventListener('touchstart', function (e) {
    touch = api.on && e.touches.length === 1 && inside(e.target) ? { x: e.touches[0].clientX, y: e.touches[0].clientY, spent: !!play, free: false } : null;
    if (!play) calm = 0;
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (!touch || !e.cancelable || e.touches.length !== 1) return;
    if (touch.spent || play || jumping) { touch.spent = true; return e.preventDefault(); }
    if (touch.free) return;
    var dx = touch.x - e.touches[0].clientX, dy = touch.y - e.touches[0].clientY;
    if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
    touch.free = true;   // decided once per swipe: sideways, or room left to scroll, stays with the browser
    if (Math.abs(dy) <= Math.abs(dx) || inner(e.target, dy)) return;
    var s = screens[at], room = dy > 0 ? s.start - window.scrollY : window.scrollY - s.home;
    if (room <= 2 && push(dy)) { touch.spent = true; e.preventDefault(); }
  }, { passive: false });

  document.addEventListener('keydown', function (e) {
    if (!api.on || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    var el = e.target, k = e.key;
    if (el !== document.body && !inside(el) || el.isContentEditable || el.matches('input, textarea, select') || k === ' ' && el.matches('a, button, summary, video, [role]')) return;
    if (k === 'Home' || k === 'End') { e.preventDefault(); return go(k === 'Home' ? 0 : screens.length - 1); }
    var dy = { ArrowDown: 60, ArrowUp: -60, PageDown: V * 0.85, PageUp: -V * 0.85, ' ': V * (e.shiftKey ? -0.85 : 0.85) }[k];
    if (dy && push(dy)) e.preventDefault();
  });

  /* ---------- jumps: menu, footer, section dots, back to top, keyboard ---------- */
  var veil = document.createElement('div'); veil.className = 'fx-veil'; veil.setAttribute('aria-hidden', 'true');
  function land(i) { settle(i); jump(screens[i].home); }
  function go(i, focus) {
    if (jumping) return;
    var on = i > at, y = window.scrollY;
    if (i === at && !play) window.scrollTo({ top: screens[i].home, behavior: 'smooth' });
    // A neighbour plays the transition, unless that would skip over part of a tall section
    else if (!play && Math.abs(i - at) === 1 && (on ? screens[at].start - y : Math.max(y - screens[at].home, screens[i].start - screens[i].home)) < 40) start(i);
    else { jumping = true; veil.classList.add('is-on'); setTimeout(function () { land(i); veil.classList.remove('is-on'); jumping = false; }, 260); }
    if (focus) { var el = screens[i].el; el.tabIndex = -1; el.focus({ preventScroll: true }); }
  }
  document.addEventListener('click', function (e) {
    if (!api.on || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (e.target.closest('#back_to_top')) { e.stopPropagation(); return go(0); }
    var a = e.target.closest('a[href^="#"]'), i = a ? ids.indexOf(a.getAttribute('href').slice(1)) : -1;
    if (i < 0) return;
    e.preventDefault();
    if (location.hash !== '#' + ids[i]) history.pushState(null, '', '#' + ids[i]);
    go(i, true);
  }, true);
  document.addEventListener('focusin', function (e) {   // tabbing into a section that is still covered, or already gone
    if (!api.on || jumping || !e.target.matches(':focus-visible')) return;
    for (var i = 0; i < screens.length; i++) if (screens[i].el !== e.target && screens[i].box.contains(e.target)) {
      if (i !== at || play) { land(i); e.target.scrollIntoView({ block: 'nearest', behavior: 'instant' }); }
      return;
    }
  });
  window.addEventListener('hashchange', function () { var i = ids.indexOf(location.hash.slice(1)); if (api.on && !jumping && i >= 0 && i !== at && !(play && play.to === i)) land(i); });
  window.addEventListener('resize', function () { if (api.on) measure(); });

  /* ---------- on and off ---------- */
  function update() {
    if (!fits.matches) {
      if (!api.on) return;
      api.on = false; play = null; root.classList.remove('fx-screens'); fx.canvas.classList.remove('is-on');
      screens.forEach(function (s) { s.box.classList.remove('is-leaving', 'is-spent', 'is-gone'); });
      if (window.FX_HERO) window.FX_HERO.visible = screens[0].el.getBoundingClientRect().bottom > 0;
      return;
    }
    if (!booted) {
      booted = true; fx = engine();
      if (!fx) return;
      build(); document.body.append(fx.canvas, veil, ruler, warm);
      if (sizes) screens.forEach(function (s) { sizes.observe(s.el); });
      // Arriving from another page at a section, e.g. index.html#our-packages
      var i = ids.indexOf(location.hash.slice(1)), nav = performance.getEntriesByType('navigation')[0];
      if (i > 0 && !(nav && nav.type !== 'navigate')) window.addEventListener('load', function () { setTimeout(function () { if (api.on) land(i); }, 0); });
    }
    if (!fx) return;
    api.on = true; api.heroHidden = null; root.classList.add('fx-screens');
    measure(); settle(0); requestAnimationFrame(function (t) { last = t; loop(t); });
  }
  if (ids.every(function (id) { return document.getElementById(id); })) { fits.addEventListener('change', update); update(); }
})();
