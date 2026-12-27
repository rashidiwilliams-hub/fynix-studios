// Particle field: embers burst from the centre (revealing the image ring) and gather into the
// Fynix logo, then one shape per service.
(() => {
const canvas = document.getElementById('hero-particles'), space = document.getElementById('hero-shape-space');
const hero = document.getElementById('home'), links = [...document.querySelectorAll('#services a')], card = document.getElementById('hero-service-card');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!canvas || !space || !hero) return;
// Shared with hero-ring.js and hero-smoke.js. "paused" is on for visitors who prefer reduced motion. "visible" stops both loops once the hero is scrolled away.
const state = window.FX_HERO = { paused: still, visible: true, ready: false, reveal: still };
const ready = () => setTimeout(() => { state.ready = true; }, 350);   // let the preloader clear first
if (document.readyState === 'complete') ready(); else { addEventListener('load', ready); setTimeout(ready, 3500); }
if ('IntersectionObserver' in window) new IntersectionObserver(e => { state.visible = e[e.length-1].isIntersecting; }).observe(hero);

const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
const N = innerWidth < 760 ? 9000 : 18000, TAU = Math.PI * 2, R = Math.random;

if (!gl) { state.reveal=true; return; }

/* ---------- shapes: weighted primitives, y roughly -1..1 ---------- */
const seg = (x1,y1,x2,y2,z=0,z2=z) => [Math.hypot(x2-x1,y2-y1,z2-z), t => [x1+(x2-x1)*t, y1+(y2-y1)*t, z+(z2-z)*t]];
const arc = (cx,cy,r,a,b,z=0) => [Math.abs(b-a)*r, t => [cx+Math.cos(a+(b-a)*t)*r, cy+Math.sin(a+(b-a)*t)*r, z]];
const fill = (cx,cy,w,h,z=0,d=9) => [w*h*d, () => [cx+(R()-.5)*w, cy+(R()-.5)*h, z]];
const rect = (cx,cy,w,h,r,z=0) => { const x=w/2-r, y=h/2-r, q=Math.PI/2; return [
  seg(cx-x,cy+h/2,cx+x,cy+h/2,z), seg(cx-x,cy-h/2,cx+x,cy-h/2,z), seg(cx-w/2,cy-y,cx-w/2,cy+y,z), seg(cx+w/2,cy-y,cx+w/2,cy+y,z),
  arc(cx+x,cy+y,r,0,q,z), arc(cx-x,cy+y,r,q,2*q,z), arc(cx-x,cy-y,r,2*q,3*q,z), arc(cx+x,cy-y,r,3*q,4*q,z)]; };
const slab = (cx,cy,w,h,r,d) => [-1,-.33,.33,1].flatMap(k => rect(cx,cy,w,h,r,k*d));
const box = (cx,w,y0,y1,d) => { const o=[], a=cx-w/2, b=cx+w/2;
  for (const y of [y0,y1]) o.push(seg(a,y,b,y,-d), seg(a,y,b,y,d), seg(a,y,a,y,-d,d), seg(b,y,b,y,-d,d));
  for (const x of [a,b]) for (const z of [-d,d]) o.push(seg(x,y0,x,y1,z));
  o.push(fill(cx,(y0+y1)/2,w,y1-y0,d,7)); return o; };
const gear = (cx,cy,r,teeth,ph) => { const o=[], s=TAU/teeth, r2=r*1.2;
  for (const z of [-.16,0,.16]) { for (let i=0;i<teeth;i++) { const a=ph+i*s, p=(q,l)=>[cx+Math.cos(a+q*s)*l, cy+Math.sin(a+q*s)*l];
      o.push(arc(cx,cy,r,a,a+s*.42,z), arc(cx,cy,r2,a+s*.52,a+s*.9,z), seg(...p(.42,r),...p(.52,r2),z), seg(...p(.9,r2),...p(1,r),z)); }
    o.push(arc(cx,cy,r*.38,0,TAU,z)); }
  o.push([r*r*9, () => { const l=r*Math.sqrt(.2+R()*.7), a=R()*TAU; return [cx+Math.cos(a)*l, cy+Math.sin(a)*l, .16]; }]); return o; };

function build(prims, jitter=.012) {
  const out = new Float32Array(N*3), total = prims.reduce((s,p) => s+p[0], 0); let i=0, acc=0;
  for (const [w,f] of prims) { const from=i; acc+=w; const to=Math.min(N, Math.round(acc/total*N));
    for (; i<to; i++) { const p=f((i-from+R())/(to-from)); for (let k=0;k<3;k++) out[i*3+k]=p[k]+(R()-.5)*jitter*2; } }
  for (let a=N-1;a>0;a--) { const b=R()*(a+1)|0; for (let k=0;k<3;k++) { const t=out[a*3+k]; out[a*3+k]=out[b*3+k]; out[b*3+k]=t; } }
  return out;
}
const curve = (p0,p1,p2,z=0) => [Math.hypot(p1[0]-p0[0],p1[1]-p0[1])*.6+Math.hypot(p2[0]-p1[0],p2[1]-p1[1])*.6,
  t => { const m=1-t; return [m*m*p0[0]+2*m*t*p1[0]+t*t*p2[0], m*m*p0[1]+2*m*t*p1[1]+t*t*p2[1], z]; }];
function logo() { const s=atob(window.LOGO_POINTS), n=s.length/3, o=new Float32Array(N*3);
  for (let i=0;i<N;i++) { const j=(i%n)*3, x=s.charCodeAt(j)*4+s.charCodeAt(j+2), y=s.charCodeAt(j+1)*2;
    o.set([(x+R()*1.5-446)/255, (200-y-R()*2)/255, (Math.floor(R()*3)-1)*.05], i*3); }
  return o; }

// Logo, then one icon per service in the order of the #services links
const shapes = [
  logo(),
  // Web design: browser window
  build([...slab(0,0,2.7,1.75,.1,.09), seg(-1.35,.6,1.35,.6,.09), ...[-1.2,-1.08,-.96].map(x=>arc(x,.735,.03,0,TAU,.09)), ...rect(.1,.735,1.5,.12,.05,.09),
    fill(.62,.12,1.1,.66,.2,5), ...rect(.62,.12,1.1,.66,.05,.2), fill(-.62,.33,1.05,.13,.2,14), fill(-.72,.13,.85,.045,.2,14), fill(-.78,.02,.73,.045,.2,14), fill(-.95,-.16,.38,.13,.26,20),
    ...[-.82,0,.82].flatMap(x=>[...rect(x,-.55,.72,.42,.05,.2), fill(x,-.55,.72,.42,.2,3)])]),
  // App development: phone outline only (body, side buttons, camera pill)
  build([...slab(0,0,1.02,2,.19,.1), ...slab(0,0,1.02,2,.19,.1), ...rect(0,0,.93,1.91,.15,.1), ...rect(0,.82,.26,.075,.0375,.1),
    seg(.535,.42,.535,.12), seg(-.535,.5,-.535,.34), seg(-.535,.24,-.535,.08)], .009),
  // Branding: pen nib drawing a vector curve
  build([...[-.07,0,.07].flatMap(z=>[-1,1].flatMap(k=>[curve([0,-.78],[k*.1,-.3],[k*.42,.1],z), curve([k*.42,.1],[k*.4,.34],[k*.27,.58],z)])),
    ...[-.07,.07].flatMap(z=>[...rect(0,.65,.6,.13,.03,z), seg(-.23,.72,-.23,1,z), seg(.23,.72,.23,1,z), seg(-.23,1,.23,1,z)]),
    seg(0,-.76,0,-.02,.08), seg(0,-.76,0,-.02,.08), arc(0,.07,.09,0,TAU,.08), arc(0,.07,.075,0,TAU,.08),
    [2.6, () => { let x,y,h; do { y=-.75+R()*1.32; h=y<.1?.42*Math.pow((y+.78)/.88,.8):.42-(y-.1)*.31; x=(R()*2-1)*h; } while (Math.hypot(x,y-.07)<.1); return [x,y,.07]; }],
    ...[0,.012].flatMap(k=>[curve([-1.35,-.1+k],[-1.05,-.8+k],[0,-.8+k]), curve([0,-.8+k],[1.05,-.8+k],[1.35,-.1+k])]), seg(-.95,-.8,.95,-.8),
    ...[[-1.35,-.1],[1.35,-.1],[0,-.8]].flatMap(([x,y])=>[...rect(x,y,.11,.11,.01), fill(x,y,.11,.11,0,60)]), ...[-.95,.95].flatMap(x=>[arc(x,-.8,.045,0,TAU), arc(x,-.8,.035,0,TAU)])], .008),
  // E-commerce: shopping bag
  build([...[-.32,.32].flatMap(z=>[seg(-.72,.35,.72,.35,z), seg(-.84,-.98,.84,-.98,z), seg(-.72,.35,-.84,-.98,z), seg(.72,.35,.84,-.98,z),
      seg(-.33,.1,-.33,.55,z), seg(.33,.1,.33,.55,z), arc(0,.55,.33,0,Math.PI,z), arc(-.33,.1,.04,0,TAU,z), arc(.33,.1,.04,0,TAU,z)]),
    seg(-.72,.35,-.72,.35,-.32,.32), seg(.72,.35,.72,.35,-.32,.32), seg(-.84,-.98,-.84,-.98,-.32,.32), seg(.84,-.98,.84,-.98,-.32,.32),
    [11, () => { const y=-.98+R()*1.33, h=.84-(y+.98)/1.33*.12; return [(R()*2-1)*h, y, .32]; }], [2.5, () => { const y=-.98+R()*1.33, h=.84-(y+.98)/1.33*.12; return [R()<.5?h:-h, y, (R()*2-1)*.32]; }]]),
  // Dashboards: bars with a trend line
  build([...[-.3,.1,-.05,.45,.8].flatMap((h,i)=>box(-1.1+i*.55,.36,-.9,h-.12,.18)), seg(-1.45,-.9,1.45,-.9,.4), seg(-1.45,-.9,-1.45,.95,-.3),
    ...[[-1.1,-.12],[-.55,.3],[0,.15],[.55,.62],[1.1,.95]].flatMap(([x,y],i,p)=>[arc(x,y,.045,0,TAU,.3), arc(x,y,.02,0,TAU,.3), ...(p[i+1]?[seg(x,y,...p[i+1],.3), seg(x,y+.01,p[i+1][0],p[i+1][1]+.01,.3)]:[])])]),
  // Automation: meshed gears
  build([...gear(-.5,-.1,.66,12,0), ...gear(.72,.36,.43,8,.28)]),
];
for (const s of shapes.slice(1)) for (let i=0;i<s.length;i++) s[i]*=.82;   // icons sit a little smaller than the logo
// The opening burst starts from a tight ball in the centre
const seed = new Float32Array(N*3).map(() => (R()-.5)*.12);

/* ---------- WebGL ---------- */
const VS = `
attribute vec3 a, b; attribute vec4 rnd;
uniform float p, time, scale, dpr, size, yaw, push, boom; uniform vec2 res, centre, mouse;
varying float vMix, vA;
mat2 rot(float a){ return mat2(cos(a),sin(a),-sin(a),cos(a)); }
vec3 turn(vec3 v){ float c=cos(yaw), n=sin(yaw); v.xz=mat2(c,n,-n,c)*v.xz; return v; }
void main(){
  float t=clamp(p*1.45-rnd.x*.45,0.,1.); t=t*t*t*(t*(t*6.-15.)+10.);
  vec3 va=turn(a), vb=turn(b);
  vec3 v=mix(va,vb,t);
  float burst=sin(t*3.14159), flash=0.;
  if(boom>.5){                                                   // blown outwards, drifting down, then gathered into the next shape
    float s=p*3.8; vec3 dir=normalize(rnd.yzw-.5+va*.35+.001); t=smoothstep(.36+rnd.x*.2,.8+rnd.x*.2,p);
    vec3 e=va+dir*(.5+3.6*rnd.w*rnd.w+rnd.x*.9)*(1.-exp(-s*2.8)); e.y-=s*s*.07; e.z=min(e.z,1.8);
    v=mix(e,vb,t); burst=0.; flash=exp(-s*2.4); }
  float w=burst*1.3; v.xz=mat2(cos(w),sin(w),-sin(w),cos(w))*v.xz;
  v+=(rnd.yzw-.5)*burst*1.5;
  v+=.006*sin(time*1.6+rnd.yzw*40.);
  float k=4.6/(4.6-v.z);
  vec2 px=centre+vec2(v.x,-v.y)*k*scale;
  vec2 d=px-mouse; float l=length(d); px+=d/max(l,1.)*push*exp(-l*l/9000.)*38.;
  gl_Position=vec4(px.x/res.x*2.-1., 1.-px.y/res.y*2., 0., 1.);
  gl_PointSize=size*dpr*k*(.7+rnd.y*rnd.y*1.3)*(1.+flash*1.2);
  vMix=clamp(v.y*.42+.42+(rnd.z-.5)*.5,0.,1.); vA=smoothstep(-1.6,1.1,v.z)*(.55+.45*sin(time*(.6+rnd.w)+rnd.x*30.)*.5+.2);
  vMix=min(1.,vMix+flash); vA=vA*(1.+flash*2.)+flash*.4;
}`;
const FS = `precision mediump float; varying float vMix, vA; uniform float alpha;
void main(){ float m=smoothstep(.5,.1,length(gl_PointCoord-.5)); vec3 c=mix(vec3(1.,.24,.07), vec3(1.,.74,.52), vMix*vMix);
  float o=min(1.,m*vA*alpha); gl_FragColor=vec4(c*o,o); }`;
const prog = gl.createProgram();
for (const [type,src] of [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]) { const s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s);
  if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(prog,s); }
gl.linkProgram(prog); gl.useProgram(prog);
const U = {}; for (const n of ['p','time','scale','dpr','size','yaw','res','centre','mouse','push','alpha','boom']) U[n]=gl.getUniformLocation(prog,n);
const attr = (name,data,n) => { const buf=gl.createBuffer(), loc=gl.getAttribLocation(prog,name); gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,n,gl.FLOAT,false,0,0); return buf; };
const put = (buf,data) => { gl.bindBuffer(gl.ARRAY_BUFFER,buf); gl.bufferSubData(gl.ARRAY_BUFFER,0,data); };
const rnd = new Float32Array(N*4).map(R);
const bufA = attr('a', seed, 3), bufB = attr('b', shapes[0], 3); attr('rnd', rnd, 4);
gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE);   // glow on black

/* ---------- state ---------- */
const FIRST=1;   // shape 0 is the logo; services follow
let cur=0, queued=null, p=still?1:0, hold=3.2, time=0, last=0, W=0, H=0, dpr=1, cx=0, cy=0, scale=1, push=0, mx=-999, my=-999, over=false, boom=!still, opened=still;
function start(i) { boom=false; put(bufA,shapes[cur]); put(bufB,shapes[i]); cur=i; p=still?1:0; mark(i); }
// The card names and describes the service on show; during the logo it gives the overview.
const cardLink=card.querySelector('a'), cardName=card.querySelector('strong'), cardNote=card.querySelector('p'), overview=[cardName.textContent,cardNote.textContent];
let swap=0;
function mark(i) { const l=links[i-FIRST], [name,note]=l ? [l.textContent,l.dataset.note] : overview; clearTimeout(swap);
  if (cardName.textContent===name) return card.classList.remove('is-changing');
  card.classList.add('is-changing');
  swap=setTimeout(() => { cardName.textContent=name; cardNote.textContent=note; if (l) cardLink.href=l.href; else cardLink.removeAttribute('href'); card.classList.remove('is-changing'); }, still?0:260); }
// Tabbing through the hidden links shows that service. During a morph it waits, so particles never jump.
links.forEach((l,k) => l.addEventListener('focus', () => { const i=k+FIRST; hold=12; mark(i); if (p<1) queued=i; else if (cur!==i) start(i); }));

/* ---------- opening burst ---------- */
function explode() { opened=true; state.blast={x:cx,y:cy}; state.reveal=true;
  hero.style.setProperty('--bx',cx+'px'); hero.style.setProperty('--by',cy+'px'); hero.classList.add('is-blast'); setTimeout(() => hero.classList.remove('is-blast'),1500); }

function resize() { dpr=Math.min(devicePixelRatio||1,2); W=hero.clientWidth; H=hero.clientHeight; canvas.width=W*dpr; canvas.height=H*dpr; gl.viewport(0,0,canvas.width,canvas.height);
  const r=space.getBoundingClientRect(), h=hero.getBoundingClientRect(); const top=r.top-h.top+4, bottom=r.bottom-h.top;
  cx=W/2; cy=(top+bottom)/2; scale=Math.min((bottom-top)/2*.94, W*(W<960?.29:.175)); }
addEventListener('resize',resize); document.fonts?.ready.then(resize); addEventListener('load',resize); resize();
hero.addEventListener('pointermove', e => { const r=hero.getBoundingClientRect(); mx=e.clientX-r.left; my=e.clientY-r.top; over=e.pointerType!=='touch'; });
hero.addEventListener('pointerleave', () => over=false);

function frame(now) { const dt=Math.min((now-last)/1000,.05); last=now;
  requestAnimationFrame(frame);
  if (!state.visible || !state.ready) return;
  if (!opened) explode();
  if (p<1) p=Math.min(1,p+dt/(boom?3.8:2));
  else if (queued!==null) { const q=queued; queued=null; if (q!==cur) start(q); }
  if (!state.paused) { time+=dt; if (p>=1 && (hold-=dt)<0) { hold=4.5; start((cur+1)%shapes.length); } }
  push+=((over&&!still?1:0)-push)*.08;
  gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform1f(U.boom,boom?1:0);
  gl.uniform1f(U.p,p); gl.uniform1f(U.time,time); gl.uniform1f(U.scale,scale*dpr); gl.uniform1f(U.dpr,dpr);
  gl.uniform1f(U.yaw,Math.sin(time*.55)*.42); gl.uniform2f(U.res,canvas.width,canvas.height); gl.uniform2f(U.centre,cx*dpr,cy*dpr); gl.uniform2f(U.mouse,mx*dpr,my*dpr); gl.uniform1f(U.push,push*dpr);
  gl.uniform1f(U.size,1.7); gl.uniform1f(U.alpha,.8); gl.drawArrays(gl.POINTS,0,N);
  gl.uniform1f(U.size,20); gl.uniform1f(U.alpha,.022); gl.drawArrays(gl.POINTS,0,N/6|0);   // soft glow
}
requestAnimationFrame(t => { last=t; frame(t); });

})();
