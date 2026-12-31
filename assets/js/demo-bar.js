/* Fynix demo bar: names the demo, suggests one thing to try, links to the other demos and
   offers "Get one like this" on WhatsApp. Nothing opens by itself on arrival. After the visitor
   finishes something (an order, a booking), one line above the bar makes the offer, once per visit.

   Per demo: tryIt = what to do and where. click = press this once there.
   done = how to tell it worked: see (selector), text (optional match), say (the line to show). */
(function () {
  if (document.getElementById('fx-demo-bar')) return;
  var SHOP = 'Your customers could do the same.';
  var DEMOS = {
    'regent': { name: 'Regent', kind: 'Online marketplace', unlisted: true, text: 'One marketplace where anyone can buy and anyone can sell. Listings, orders and payments are samples, and nothing is charged.', tryIt: ['sell an item', 'sell.html'], done: [{ see: '.live h1', say: 'Your item is live. Your sellers could do the same.' }, { see: '.orders h1', text: /^Thank you/, say: 'That order went through. ' + SHOP }] },
    'feastly': { name: 'Nyam', kind: 'Food ordering platform', text: 'Order as a customer, cook it as the restaurant, then see the delivery on the platform. Restaurants, orders and payments are samples.', tryIt: ['order dinner', 'order.html?restaurant=jade-wok'], done: [{ see: '#doneOverlay', say: 'The kitchen has your order. ' + SHOP }] },
    'lux-rentals': { name: 'Lux Rentals', kind: 'Car rental dashboard', text: 'Turn a WhatsApp message into a rental and watch the car, the customer and the money update. All data is sample data, and Lux Rentals is not affiliated with any carmaker.', tryIt: ['book a rental', 'index.html#request'], done: [{ see: '.request-done', say: 'That message is now a rental. Your team could work like this too.' }] },
    'flowspace': { name: 'Flowspace', kind: 'Project profit system', text: 'Take a job from request to paid invoice and watch the profit move with every task, hour and cost. All data is sample data.', tryIt: ['add a task', 'index.html#try'], click: '#addTaskBtnRail', done: [{ see: '#demoToast', text: /added to Today/, say: 'Task added, profit updated. Your team could work like this too.' }] },
    'nomad': { name: 'Nomad', kind: 'Fashion store', text: 'Products, prices, checkout and customer accounts are samples. This is not a real store.', tryIt: ['place an order', 'index.html#bestSellers'], done: [{ see: '#checkoutConfirmation', say: 'That order went through. ' + SHOP }] },
    'nomad-skincare': { name: 'Nomad Skincare', kind: 'Skincare store', text: 'Products, claims, offers and press mentions are samples.', tryIt: ['place an order', 'shop.html'], done: [{ see: '#checkoutConfirmation', say: 'That order went through. ' + SHOP }] },
    'relentless-fitness': { name: 'Relentless Fitness', kind: 'Gym website with class booking', text: 'Classes, testimonials, membership numbers and business details are samples.', tryIt: ['book a class', 'programs.html'], done: [{ see: '#checkoutConfirmation', say: 'Your class is booked. Your members could do the same.' }] },
    'sungrove': { name: 'Sungrove', kind: 'Juice brand website', text: 'Flavors, prices, reviews and the cart are samples. No real drinks are sold here.', tryIt: ['pick a juice', '#flavors'], done: [{ see: '.toast.show', text: /added to cart/, say: 'In the cart. Your customers could shop like this too.' }] },
    'guyana-bites': { name: 'Guyana Bites', kind: 'Food and travel magazine', text: 'Articles and details are samples.', tryIt: ['find a story', 'index.html#categories'], unlisted: true }
  };
  var m = location.pathname.match(/\/portfolio\/([^\/]+)\//), key = m ? m[1] : '';
  var demo = DEMOS[key] || { name: 'This', kind: 'Sample site', text: 'Products, figures, accounts and checkout are samples.' };
  var wa = 'https://wa.me/5927135786?text=' + encodeURIComponent('Hi Fynix Studios, I tried ' + (DEMOS[key] ? 'the ' + demo.name : 'a') + " Demo and I'd like something like it for my business.");
  var stateKey = 'fxd-done-' + key;
  function state(v) { try { if (v) sessionStorage.setItem(stateKey, v); return sessionStorage.getItem(stateKey); } catch (e) { return v || null; } }

  var st = document.createElement('style');
  st.textContent = `
html{scroll-padding-bottom:84px}
#fx-demo-bar{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:2147483000;width:max-content;max-width:calc(100vw - 20px);padding:6px;background:rgba(17,18,20,.6);-webkit-backdrop-filter:blur(22px) saturate(1.8);backdrop-filter:blur(22px) saturate(1.8);color:#fff;border:1px solid rgba(255,255,255,.28);border-radius:30px;box-shadow:0 10px 30px rgba(0,0,0,.2),inset 0 1px 0 rgba(255,255,255,.22);transition:background-color .2s;font:600 14px/1.25 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:0;text-align:left;text-transform:none}
#fx-demo-bar.fxd-open{background:rgba(17,18,20,.8)}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){#fx-demo-bar{background:#111214}}
@media (prefers-reduced-transparency:reduce){#fx-demo-bar,#fx-demo-bar.fxd-open{background:#111214}}
#fx-demo-bar *{box-sizing:border-box;letter-spacing:inherit;text-transform:none}
#fx-demo-bar [hidden]{display:none!important}
#fx-demo-bar a,#fx-demo-bar button{display:inline-flex;align-items:center;justify-content:center;width:auto;min-width:44px;min-height:44px;margin:0;padding:0 14px;border:0;border-radius:99px;background:none;box-shadow:none;color:#fff;font:inherit;white-space:nowrap;text-decoration:none;cursor:pointer}
#fx-demo-bar a:hover,#fx-demo-bar button:hover,#fx-demo-bar [aria-expanded="true"]{background:rgba(255,255,255,.13)}
#fx-demo-bar :focus-visible{outline:2px solid #fff;outline-offset:2px}
#fx-demo-bar .fxd-short{display:none}
#fx-demo-bar .fxd-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
#fx-demo-bar .fxd-name{gap:9px;padding:0 14px 0 5px}
#fx-demo-bar .fxd-name img{display:block;width:34px;height:34px;margin:0;padding:3px;border-radius:50%;background:#fff}
#fx-demo-bar .fxd-cta,#fx-demo-bar .fxd-cta:hover{gap:8px;padding:0 18px 0 14px;background:#ff5a26;color:#14100e}
#fx-demo-bar .fxd-cta:hover{background:#ff7447}
#fx-demo-bar .fxd-cta svg{flex:none;width:19px;height:19px}
#fx-demo-bar .fxd-ask{display:flex;align-items:center;gap:8px;padding:2px 0 6px 14px;font-weight:500;font-size:15px}
#fx-demo-bar .fxd-ask p{flex:1;margin:0;color:#fff;font:inherit}
#fx-demo-bar .fxd-ask button{padding:0;font-size:20px;font-weight:400}
#fx-demo-bar .fxd-panel{width:0;min-width:100%;max-height:min(60vh,30rem);overflow:auto;padding:14px 14px 10px;font-weight:400;font-size:15px;line-height:1.45}
#fx-demo-bar .fxd-panel p{margin:0 0 10px;color:#fff;font:inherit}
#fx-demo-bar .fxd-panel b{display:block;font-weight:700}
#fx-demo-bar .fxd-panel ul{display:grid;grid-template-columns:1fr 1fr;gap:2px 8px;margin:0 -10px;padding:0;list-style:none}
#fx-demo-bar .fxd-panel li{margin:0;padding:0}
#fx-demo-bar .fxd-panel li a{display:block;width:100%;padding:8px 10px;border-radius:14px;white-space:normal}
#fx-demo-bar .fxd-panel li span{display:block;color:#dfe0e3;font-weight:400;font-size:14px}
#fx-demo-bar .fxd-panel .fxd-home{margin:4px -10px 0;padding:0 10px;text-decoration:underline;text-underline-offset:3px}
@media (max-width:640px){
#fx-demo-bar{width:calc(100vw - 20px);max-width:430px;bottom:calc(10px + env(safe-area-inset-bottom))}
#fx-demo-bar .fxd-long,#fx-demo-bar .fxd-morebtn{display:none}
#fx-demo-bar .fxd-short{display:inline}
#fx-demo-bar .fxd-name{padding-right:10px}
#fx-demo-bar .fxd-about+.fxd-more{border-top:1px solid rgba(255,255,255,.18);padding-top:10px}
#fx-demo-bar .fxd-panel ul{grid-template-columns:1fr}}
@media (max-width:350px){#fx-demo-bar .fxd-cta svg{display:none}#fx-demo-bar .fxd-cta{padding:0 13px}#fx-demo-bar .fxd-row{gap:4px}#fx-demo-bar .fxd-try{padding:0 8px}}
@media print{#fx-demo-bar{display:none}}`;
  document.head.appendChild(st);

  var others = Object.keys(DEMOS).filter(function (k) { return k !== key && !DEMOS[k].unlisted; });
  var bar = document.createElement('div');
  bar.id = 'fx-demo-bar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Fynix Studios Demo');
  bar.innerHTML = `<div class="fxd-ask" hidden><p role="status"></p><button type="button" data-fxd="dismiss" aria-label="Dismiss">&times;</button></div>
<div class="fxd-panel" id="fxd-panel" hidden><div class="fxd-about"><p><b>${demo.kind}</b>${demo.text}</p></div><div class="fxd-more"><ul>${others.map(function (k) { return `<li><a href="../${k}/index.html"><b>${DEMOS[k].name}</b><span>${DEMOS[k].kind}</span></a></li>`; }).join('')}</ul><a class="fxd-home" href="../../index.html#work">Back to Fynix Studios</a></div></div>
<div class="fxd-row"><button type="button" class="fxd-name" data-fxd="about" aria-expanded="false" aria-controls="fxd-panel" aria-label="${demo.name} Demo, about it"><img src="../../assets/images/favicon.png" alt="" width="34" height="34"><span><span class="fxd-long">${demo.name} Demo</span><span class="fxd-short">Demo</span></span></button>
${demo.tryIt ? `<a class="fxd-try" href="${demo.tryIt[1]}">Try it<span class="fxd-long">: ${demo.tryIt[0]}</span></a>` : ''}<button type="button" class="fxd-morebtn" data-fxd="more" aria-expanded="false" aria-controls="fxd-panel">More Demos</button>
<a class="fxd-cta" href="${wa}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a9.9 9.9 0 0 0-8.5 15L2 22l5.200-1.400A10 10 0 1 0 12 2Zm0 1.800a8.200 8.200 0 1 1-4.200 15.200l-.3-.2-3.100.8.8-3-.2-.3A8.200 8.200 0 0 1 12 3.800ZM8.500 7.300c-.2 0-.5.100-.7.300-.3.300-1 1-1 2.300 0 1.400 1 2.700 1.100 2.900.2.200 2 3.100 4.900 4.200 2.400 1 2.900.8 3.400.7.500 0 1.700-.7 1.900-1.300.3-.7.3-1.200.2-1.300l-.6-.4-1.700-.8c-.2-.1-.4-.1-.6.100l-.8 1c-.1.200-.3.200-.5.100-.3-.1-1.100-.4-2-1.300-.8-.7-1.300-1.500-1.400-1.800-.2-.2 0-.4.100-.5l.4-.4.200-.4v-.4l-.8-1.900c-.2-.5-.4-.4-.6-.4Z"/></svg>Get one like this</a></div>`;
  document.body.appendChild(bar);

  // The panel: about this demo, or the other demos. Phones show both together.
  var panel = bar.querySelector('.fxd-panel'), about = bar.querySelector('.fxd-about'), more = bar.querySelector('.fxd-more'), ask = bar.querySelector('.fxd-ask');
  var buttons = bar.querySelectorAll('[aria-expanded]'), opened = '';
  function show(which) {
    opened = opened === which ? '' : which;
    var phone = window.matchMedia('(max-width:640px)').matches;
    bar.classList.toggle('fxd-open', !!opened);
    panel.hidden = !opened; panel.scrollTop = 0;
    about.hidden = !phone && opened !== 'about'; more.hidden = !phone && opened !== 'more';
    buttons.forEach(function (b) { b.setAttribute('aria-expanded', String(b.dataset.fxd === opened)); });
    if (opened) ask.hidden = true;
  }
  function close() { if (opened) show(opened); }
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('[data-fxd],a'); if (!b) return;
    if (b.dataset.fxd === 'dismiss') { ask.hidden = true; bar.querySelector('.fxd-cta').focus(); }
    else if (b.dataset.fxd) show(b.dataset.fxd);
    else { close(); if (b.classList.contains('fxd-try')) setTimeout(press, 50); }
  });
  document.addEventListener('click', function (e) { if (!bar.contains(e.target)) close(); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !opened) return;
    var from = bar.querySelector('[data-fxd="' + opened + '"]'); close(); from.focus();
  });
  window.matchMedia('(max-width:640px)').addEventListener('change', close);
  function press() { var t = demo.click && location.hash === '#try' && document.querySelector(demo.click); if (t) t.click(); }
  if (document.readyState === 'complete') press(); else window.addEventListener('load', press);

  // The offer, once per visit, after something worked. "ready" means it had not happened when they arrived.
  function visible(el) { return el && el.getClientRects().length > 0; }
  function offer(say, wait) { state('shown'); setTimeout(function () { close(); ask.querySelector('p').textContent = say; ask.hidden = false; }, wait); }
  function hit() { return (demo.done || []).filter(function (d) { var el = document.querySelector(d.see); return visible(el) && (!d.text || d.text.test(el.textContent.trim())); })[0]; }
  function check() {
    var s = state(), h = hit();
    if (!demo.done || s === 'shown') return;
    if (s && s.indexOf('wait:') === 0) { if (!busy()) offer(s.slice(5), 600); }
    else if (h && !s) state('shown');
    else if (h && busy()) state('wait:' + h.say);
    else if (h) offer(h.say, 1200);
    else if (!s) state('ready');
  }

  // Step aside while the demo has its own pop-up, cart or menu open
  var free = getComputedStyle(document.body).overflowY !== 'hidden';
  function busy() {
    if (free && getComputedStyle(document.body).overflowY === 'hidden') return true;
    return [].some.call(document.querySelectorAll('[aria-modal="true"],dialog[open],.modal-backdrop:not(.hidden)'), function (el) {
      var r = el.getBoundingClientRect(); // closed drawers sit off screen, closed pop-ups are see-through
      if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
      return visible(el) && r.right > 0 && r.bottom > 0 && r.left < document.documentElement.clientWidth && r.top < innerHeight;
    });
  }
  var again;
  function look() {
    var away = busy();
    if (away !== (bar.style.display === 'none')) bar.style.display = away ? 'none' : '';
    check();
    clearTimeout(again); if (away) again = setTimeout(look, 400); // until it has closed or slid away
  }
  function watch() {
    look();
    var due = 0;
    new MutationObserver(function () {
      if (due) return;
      due = setTimeout(function () { due = 0; look(); }, 150);
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'class', 'style', 'open'] });
  }
  if (document.readyState === 'complete') watch(); else window.addEventListener('load', watch);

  // Leave room under the page so the bar never sits on the last line of a footer
  function room() {
    var feet = document.querySelectorAll('footer'), foot = feet[feet.length - 1]; if (!foot) return;
    foot.style.paddingBottom = '';
    var end = 0, y = window.scrollY, h = document.documentElement.scrollHeight;
    foot.querySelectorAll('*').forEach(function (e) { if (!e.children.length && e.textContent.trim()) end = Math.max(end, e.getBoundingClientRect().bottom + y); });
    var gap = 88 - (h - end);
    if (end && gap > 0 && gap <= 88) foot.style.paddingBottom = parseFloat(getComputedStyle(foot).paddingBottom) + gap + 'px';
  }
  var later; window.addEventListener('load', room); window.addEventListener('resize', function () { clearTimeout(later); later = setTimeout(room, 200); });
})();
