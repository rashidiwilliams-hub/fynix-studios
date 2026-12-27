/* Homepage hero: the Fynix logo in fine orange particles, with depth.
   Points come from studio-logo-points.js. Same look as hero-particles.js on the homepage. */
(() => {
  const canvas = document.getElementById('hero-logo'), hero = canvas?.closest('.hero'); if (!hero) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl || !window.STUDIO_LOGO) { hero.classList.add('no-particles'); return; }

  const R = Math.random, DEPTH = 34, raw = atob(window.STUDIO_LOGO), n = raw.length / 3, N = 52000;
  const pos = new Float32Array(N * 3), rnd = new Float32Array(N * 4).map(R);
  for (let i = 0; i < N; i++) {
    const j = (i * 7919 % n) * 3, low = raw.charCodeAt(j + 2), x = raw.charCodeAt(j) * 4 + (low & 3), y = raw.charCodeAt(j + 1) * 2 + (low >> 2 & 1), edge = low & 8;
    // outline points run front to back and give the letters their sides; the rest sit on the front face
    const z = edge ? (R() < .45 ? .5 : R() - .5) * DEPTH : DEPTH / 2, soft = edge ? .7 : 2.2;
    pos.set([x + (R() - .5) * soft - 446, 200 - y + (R() - .5) * soft, z], i * 3);
  }

  const VS = `
  attribute vec3 a; attribute vec4 rnd; uniform float p, time, scale, dpr, yaw, push; uniform vec2 res, centre, mouse; varying float vMix, vA;
  void main(){
    float t=clamp(p*1.5-rnd.x*.5,0.,1.); t=1.-pow(1.-t,4.);
    vec3 v=a; float c=cos(yaw), s=sin(yaw); v.xz=mat2(c,s,-s,c)*v.xz;
    float face=a.z/34.+v.z/2200.;
    v+=(rnd.yzw-.5)*vec3(1500.,900.,700.)*(1.-t);
    v+=.6*sin(time*1.4+rnd.yzw*40.);
    float k=1300./(1300.-v.z); vec2 px=centre+vec2(v.x,-v.y)*k*scale;
    vec2 d=px-mouse; float l=length(d), r=95.*dpr; px+=d/max(l,1.)*push*exp(-l*l/(r*r))*46.*dpr;
    gl_Position=vec4(px.x/res.x*2.-1.,1.-px.y/res.y*2.,0.,1.);
    gl_PointSize=(1.3+rnd.y*rnd.y*1.2)*dpr*k*clamp(scale/dpr,.9,1.3);
    vMix=clamp(.5+a.y/520.+(rnd.z-.5)*.55,0.,1.);
    vA=t*(.78+.22*sin(time*(.6+rnd.w)+rnd.x*30.))*clamp(.7+face*.6,.3,1.);
  }`;
  const FS = `precision mediump float; varying float vMix, vA;
  void main(){ float m=smoothstep(.5,.18,length(gl_PointCoord-.5)); vec3 c=mix(vec3(1.,.27,.09),vec3(1.,.72,.5),vMix*vMix); float o=m*vA; gl_FragColor=vec4(c*o,o); }`;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog); gl.useProgram(prog);
  const U = {}; for (const k of ['p', 'time', 'scale', 'dpr', 'yaw', 'push', 'res', 'centre', 'mouse']) U[k] = gl.getUniformLocation(prog, k);
  for (const [name, data, size] of [['a', pos, 3], ['rnd', rnd, 4]]) {
    const loc = gl.getAttribLocation(prog, name); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
  }
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let count = N, dpr = 1, cx = 0, cy = 0, scale = 1, p = still ? 1 : 0, time = 0, last = 0, push = 0, mx = -9999, my = -9999, over = false, visible = true;
  // Centred across the page, in the space between the navigation and the headline
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2); const W = hero.clientWidth, H = hero.clientHeight;
    if (canvas.width !== Math.floor(W * dpr) || canvas.height !== Math.floor(H * dpr)) { canvas.width = W * dpr; canvas.height = H * dpr; gl.viewport(0, 0, canvas.width, canvas.height); }
    const top = 65, bottom = hero.querySelector('h1').getBoundingClientRect().top - hero.getBoundingClientRect().top;
    cx = W / 2; cy = (top + bottom) / 2; scale = Math.min((bottom - top) * .77 / 376, W * (W < 768 ? .84 : W < 1000 ? .74 : .62) / 864);
    count = Math.round(N * Math.min(1, Math.max(.4, scale / .72)));   // fewer particles on a small logo, so the letters stay crisp
    if (still) draw();
  }
  function draw() {
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(U.p, p); gl.uniform1f(U.time, time); gl.uniform1f(U.scale, scale * dpr); gl.uniform1f(U.dpr, dpr); gl.uniform1f(U.push, push);
    // Perspective pulls the logo sideways as it turns; measure both ends and cancel it so it stays centred
    const yaw = still ? .25 : Math.sin(time * .5) * .38, c = Math.cos(yaw), s = Math.sin(yaw);
    const end = (x) => (c * x - s * DEPTH / 2) * 1300 / (1300 - (s * x + c * DEPTH / 2)), drift = (end(432) + end(-432)) / 2 * scale;
    gl.uniform1f(U.yaw, yaw);
    gl.uniform2f(U.res, canvas.width, canvas.height); gl.uniform2f(U.centre, (cx - drift) * dpr, cy * dpr); gl.uniform2f(U.mouse, mx * dpr, my * dpr);
    gl.drawArrays(gl.POINTS, 0, count);
  }
  addEventListener('resize', resize); document.fonts?.ready.then(resize); resize();
  if (still) return;
  new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; }).observe(hero);
  hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; over = e.pointerType !== 'touch'; });
  hero.addEventListener('pointerleave', () => { over = false; });
  const START = performance.now() + 1500;   // begins as the loader clears
  requestAnimationFrame(function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min((now - last) / 1000, .05); last = now;
    if (!visible || now < START) return;
    p = Math.min(1, p + dt / 2.4); time += dt; push += ((over ? 1 : 0) - push) * .08; draw();
  });
})();
