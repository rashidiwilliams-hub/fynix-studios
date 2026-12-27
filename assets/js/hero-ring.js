// Image ring: cards fly out of the phoenix explosion into a tilted 3D ring that spins and can be dragged.
(() => {
const stage=document.getElementById('hero-ring-stage'), ring=document.getElementById('hero-ring'), COUNT=20;
if(!stage||!ring) return;
// [image number, cache version] - the 560px files are plenty for these cards
const IMAGES=[['01',2],['02',1],['03',2],['04',1],['05',1],['06',1],['07',1],['08',1],['09',1],['10',1]];
const still=matchMedia('(prefers-reduced-motion: reduce)').matches, state=window.FX_HERO||{paused:still,visible:true,ready:true,reveal:true};
const cards=Array.from({length:COUNT},(_,i)=>{ const c=document.createElement('div'); c.className='fx-ring-card';
  const [n,v]=IMAGES[i%IMAGES.length]; c.innerHTML=`<img width="560" height="560" decoding="async" draggable="false" alt="" src="assets/images/carousel/carousel-${n}-m.jpg?v=${v}">`; ring.append(c); return c; });
let step=0, L=0, offset=0, vel=0, shown=still?9:0, from=null, last=0, drag=null, placed=false;
const size=()=>{ const w=cards[0].offsetWidth; step=w*1.08; L=step*COUNT; }; addEventListener('resize',size); size();

stage.addEventListener('pointerdown',e=>{ drag=e.clientX; vel=0; stage.setPointerCapture(e.pointerId); stage.classList.add('is-dragging'); });
stage.addEventListener('pointermove',e=>{ if(drag===null) return; const d=e.clientX-drag; drag=e.clientX; offset+=d; vel=vel*.6+d*60*.4; });
const drop=()=>{ drag=null; stage.classList.remove('is-dragging'); }; stage.addEventListener('pointerup',drop); stage.addEventListener('pointercancel',drop);

function frame(now){ const dt=Math.min((now-last)/1000,.05); last=now;
  requestAnimationFrame(frame);
  if(!state.visible||!state.ready&&placed) return; placed=true;
  if(state.reveal&&shown<9){
    if(!from){ const r=stage.getBoundingClientRect(), h=document.getElementById('home').getBoundingClientRect(), k=state.blast;   // blast point relative to the ring's centre
      from=k?[h.left+k.x-r.left-r.width/2, h.top+k.y-r.top-r.height*.6]:[0,0]; }
    shown+=dt; }
  if(drag===null){ const rest=state.paused?0:-26; vel+=(rest-vel)*Math.min(1,dt*(state.paused?7:2.2)); offset+=vel*dt; }
  const bend=2*Math.PI/L;
  ring.style.transform='rotateX(-9deg)';
  cards.forEach((c,i)=>{ const s=((i*step+offset)%L+L*1.5)%L-L/2, a=s*bend, back=Math.cos(a)<0;
    let x=Math.sin(a)/bend, y=0, z=(Math.cos(a)-1)/bend, ry=a+(back?Math.PI:0), extra='';
    if(shown<9){ const t=Math.min(1,Math.max(0,(shown-.12-(i*7%COUNT)*.035)/1.5)), e=1-(1-t)**3, m=1-e, fan=Math.sin(Math.PI*e), g=i*2.4, [bx,by]=from||[0,0];   // g: golden angle, so cards scatter evenly
      x=x*e+bx*m+Math.cos(g)*fan*step*2.6; y=by*m+Math.sin(g)*fan*step*1.3; z*=e;
      extra=` rotateZ(${(m*Math.cos(g)*2.6).toFixed(3)}rad) scale(${(.12+.88*e).toFixed(3)})`; c.style.opacity=Math.min(1,t*5).toFixed(2); }
    c.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,${z.toFixed(2)}px) rotateY(${ry.toFixed(4)}rad)${extra}`;
    c.style.setProperty('--shade',(.72*Math.min(1,(1-Math.cos(a))*.62)).toFixed(3)); }); }
requestAnimationFrame(t=>{ last=t; frame(t); });
})();
