// The buyer's side: home, results, product, checkout and orders.
const page = document.documentElement.dataset.page;

/* ---------- Home ---------- */
// Each set floods the hero with one colour. Phones show the first three arches.
const SCENES = [
  { label: 'To wear', bg: '#2342f5', ink: '#fff', items: ['court-runners', 'canvas-backpack', 'pulse-watch', 'square-shades', 'field-pack'], tones: ['#ff5c5c', '#ff9a3d', '#ffc21a', '#ff8fab', '#7fd1ae'] },
  { label: 'For home', bg: '#ff8fab', ink: '#14151a', items: ['marlow-armchair', 'ribbon-chair', 'cane-armchair', 'glow-set', 'tub-pair'], tones: ['#ffc21a', '#0f6b4d', '#2342f5', '#d92b25', '#ffd9c2'] },
  { label: 'To play', bg: '#ffc21a', ink: '#14151a', items: ['big-bear', 'skyline-drone', 'trail-truck', 'cloud-headphones', 'slate-phone'], tones: ['#2342f5', '#ff5c5c', '#fff', '#0f6b4d', '#ff8fab'] }
];
let scene = 0, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
function drawScene() {
  const s = SCENES[scene], hero = $('.hero');
  hero.style.setProperty('--bg', s.bg); hero.style.setProperty('--on', s.ink);
  $('#arches').innerHTML = s.items.map((id, i) => { const p = findProduct(id); return `<a class="arch a${i + 1}" style="--c:${s.tones[i]}" href="${link(p)}"><i></i>${picture(p, true)}<span>${esc(p.name)}<b>${money(p.price)}</b></span></a>`; }).join('');
  redraw($('#sceneNav'), `${SCENES.map((x, i) => `<button type="button" data-k="sc${i}" data-scene="${i}" aria-pressed="${i === scene}">${x.label}</button>`).join('')}<button type="button" class="play" data-k="play" data-play aria-label="${playing ? 'Pause' : 'Play'} the slideshow">${playing ? '<svg viewBox="0 0 12 12"><path fill="currentColor" d="M2 1h3v10H2zM7 1h3v10H7z"/></svg>' : '<svg viewBox="0 0 12 12"><path fill="currentColor" d="m2 1 9 5-9 5z"/></svg>'}</button>`);
}
const sell0 = { name: '', price: '' };
let shown = 20; // how many of "Everything else" are open
const shelf = (title, href, list) => `<section class="shelf"><div class="row-head"><h2>${title}</h2><div><a href="${href}">See all</a><button type="button" class="arrow" data-slide="-1" aria-label="Back through ${title}">&larr;</button><button type="button" class="arrow" data-slide="1" aria-label="More of ${title}">&rarr;</button></div></div><ul class="cards rail">${list.map(cardHTML).join('')}</ul></section>`;
const inCat = (...cats) => { const by = cats.map(c => forSale().filter(p => p.cat === c && p.stock)), out = []; for (let i = 0; out.length < 12 && by.some(l => l[i]); i++) by.forEach(l => l[i] && out.push(l[i])); return out.slice(0, 12); };
function moreHTML() { const list = forSale().filter(p => p.photo); return `<div class="row-head"><h2>Keep looking</h2></div><ul class="cards five">${list.slice(-shown).map(cardHTML).join('')}</ul>${shown < list.length ? `<p class="more"><button type="button" class="btn quiet" data-k="more" data-more>Show more</button></p>` : ''}`; }
function drawHome() {
  const live = forSale(), byId = id => live.find(p => p.id === id), truck = byId('trail-truck'), drone = byId('skyline-drone'), shades = byId('square-shades');
  main.innerHTML = `<section class="hero"><h1>Buy anything. <span>Sell anything.</span></h1><div class="hero-row"><p>One marketplace for shops and for people.</p><div class="btns"><a class="btn" href="index.html?all=1">Start shopping</a><a class="btn quiet" href="sell.html">Sell an item</a></div><div class="scene-nav" id="sceneNav" role="group" aria-label="Choose what to look at"></div></div><div class="arches" id="arches"></div></section>
    <section class="cat-row"><h2 class="sr-only">Categories</h2><ul>${Object.entries(CATS).map(([c, v]) => `<li><a href="${catLink(c)}" style="--c:${v.tone}"><span>${picture(v)}</span>${c}</a></li>`).join('')}</ul></section>
    <div class="drops-band">${shelf('Price drops', 'index.html?deals=1', search({ deals: true }).filter(p => p.id !== 'trail-truck').slice(0, 14))}</div>
    <section class="listed"><div class="row-head"><h2>Just listed</h2><a href="index.html?all=1">Shop everything</a></div><ul class="cards five">${live.filter(p => p.seller === 'you').slice(0, 3).concat(live.filter(p => p.photo && p.seller !== 'you' && !p.was)).slice(0, 15).map(cardHTML).join('')}</ul></section>
    ${truck ? `<section class="truck-band"><div><h2>Big wheels.<br>Bigger weekends.</h2><p>${esc(truck.desc)}</p><p class="big-price">${priceHTML(truck)}</p><a class="btn" href="${link(truck)}">See the truck</a></div><img src="${truck.img}" alt="Black remote control truck with large tyres" loading="lazy"></section>` : ''}
    ${shelf('Home and kitchen', catLink('Home'), inCat('Home', 'Kitchen'))}
    ${shelf('Fashion and beauty', catLink('Fashion'), inCat('Fashion', 'Beauty'))}
    <section class="duo">${drone ? `<a class="tile sky" href="${link(drone)}"><div><h2>See your street from above</h2><p>${money(drone.price)}</p></div><img src="${drone.img}" alt="White camera drone" loading="lazy"></a>` : ''}${shades ? `<a class="tile pink" href="${link(shades)}"><div><h2>Shade, sorted</h2><p>${priceHTML(shades)}</p></div><img src="${shades.img}" alt="Square sunglasses on a pink stand" loading="lazy"></a>` : ''}</section>
    ${shelf('Sports and music', catLink('Sports'), inCat('Sports', 'Music'))}
    ${shelf('Second-hand finds', 'index.html?all=1&used=used', live.filter(p => p.used && p.stock && p.seller !== 'you').slice(0, 12))}
    <section class="sell-band"><div><h2>What are you selling?</h2><p>Type it in and watch your listing appear. Regent keeps ${FEE * 100}% when it sells, and nothing before that.</p>
      <form id="quickSell" action="sell.html"><label class="field"><span>Item</span><input name="name" maxlength="40" placeholder="Leather satchel" autocomplete="off"></label><label class="field"><span>Price, US$</span><input name="price" type="number" min="1" max="100000" step="0.01" inputmode="decimal" placeholder="60"></label><button class="btn">Add a photo and list it</button></form></div>
      <div class="sell-card"><img src="${IMG}product-backpack.jpg" alt="" loading="lazy"><div id="sellCard"></div></div></section>
    <section class="listed" id="moreItems">${moreHTML()}</section>`;
  drawScene(); drawSellCard();
}
function drawSellCard() {
  const price = Number(sell0.price) > 0 ? Number(sell0.price) : 60;
  $('#sellCard').innerHTML = `<b>${esc(sell0.name || 'Leather satchel')}</b><span class="cost">${money(round2(price))}</span><small>You get ${money(round2(price * (1 - FEE)))}</small>`;
}
let hold = false;
function startScenes() {
  const hero = $('.hero');
  ['pointerenter', 'focusin'].forEach(t => hero.addEventListener(t, () => { hold = true; }));
  ['pointerleave', 'focusout'].forEach(t => hero.addEventListener(t, () => { hold = false; }));
  setInterval(() => { if (playing && !hold && !document.hidden && scrollY < innerHeight * .7) { scene = (scene + 1) % SCENES.length; drawScene(); } }, 6000);
}

/* ---------- Results ---------- */
const params = { q: query.get('q') || '', cat: CATS[query.get('cat')] ? query.get('cat') : '', deals: query.get('deals'), seller: SELLERS[query.get('seller')] ? query.get('seller') : '', used: ['new', 'used'].includes(query.get('used')) ? query.get('used') : '', sort: '' };
const isResults = ['q', 'cat', 'deals', 'seller', 'all'].some(k => query.has(k));
function drawResults() {
  const list = search(params), title = params.q ? `“${esc(params.q)}”${params.cat ? ` in ${params.cat}` : ''}` : params.cat || (params.deals ? 'Price drops' : params.seller ? esc(SELLERS[params.seller].name) : 'Everything'), look = CATS[params.cat];
  document.title = `${params.q || params.cat || 'Shop'} | Regent`;
  redraw(main, `<section class="res-head"${look && !params.q ? ` style="--c:${look.tone}"` : ''}><div><h1>${title}</h1><p>${count(list.length, 'item')}</p></div>${look && !params.q ? picture(look, true) : ''}</section>
    <section class="results"><div class="filters"><div class="chips" role="group" aria-label="Condition">${[['', 'All'], ['new', 'New'], ['used', 'Used']].map(([k, t]) => `<button type="button" data-k="u${k}" data-used="${k}" aria-pressed="${params.used === k}">${t}</button>`).join('')}</div><label>Sort by <select data-k="sort" id="sort"><option value="">Newest</option><option value="low"${params.sort === 'low' ? ' selected' : ''}>Lowest price</option><option value="high"${params.sort === 'high' ? ' selected' : ''}>Highest price</option></select></label></div>
    ${list.length ? `<ul class="cards five">${list.map(cardHTML).join('')}</ul>` : `<div class="none-found"><h2>Nothing matches yet</h2><p>Try a shorter word, or one of these.</p><div class="chips">${Object.keys(CATS).map(c => `<a href="${catLink(c)}">${c}</a>`).join('')}</div><p>Have one yourself? <a class="text-link" href="sell.html${params.q ? '?name=' + encodeURIComponent(params.q) : ''}">Sell it here</a></p></div>`}</section>`);
}

/* ---------- Product ---------- */
let opt = '', qty = 1, shot = 0;
const item = page === 'product' ? findProduct(query.get('id')) : null;
function drawProduct() {
  const p = findProduct(item.id), s = SELLERS[p.seller], left = Math.max(0, p.stock - getCart().filter(l => l.id === p.id).reduce((n, l) => n + l.qty, 0)), r = ratingOf(p.id);
  if (p.option && !opt) opt = p.option.items[0];
  qty = Math.max(1, Math.min(qty, left));
  const shots = [p.img, ...(p.more || []).map(x => IMG + x)], others = p.same ? forSale().filter(x => x.same === p.same && x.id !== p.id && x.stock) : [];
  const like = forSale().filter(x => x.id !== p.id && x.cat === p.cat && x.same !== (p.same || 0)).slice(0, 4);
  redraw(main, `<nav class="crumbs" aria-label="Where you are"><a href="index.html">Regent</a><a href="${catLink(p.cat)}">${p.cat}</a></nav>
    <section class="pdp"><div class="shots"><div class="pdp-pic" style="--tone:${p.tone || '#eceef2'}">${shot ? `<img class="pic photo" src="${shots[shot]}" alt="${esc(p.name)}, photo ${shot + 1}">` : picture(p, true).replace('alt=""', `alt="${esc(p.name)}"`)}</div>${shots.length > 1 ? `<div class="thumbs" role="group" aria-label="Photos">${shots.map((x, i) => `<button type="button" data-k="t${i}" data-shot="${i}" aria-pressed="${i === shot}" aria-label="Photo ${i + 1}"><img class="${i || p.photo ? 'photo' : 'cutout'}" src="${x}" alt=""></button>`).join('')}</div>` : ''}</div>
    <div class="pdp-text"><h1>${esc(p.name)}</h1><p class="by">${p.used ? 'Used. ' : ''}Sold by <a class="text-link" href="index.html?seller=${p.seller}">${p.seller === 'you' ? 'you' : esc(s.name)}</a>${r ? `<span class="stars" aria-label="${r.avg.toFixed(1)} out of 5">★ ${r.avg.toFixed(1)}</span>` : ''}</p>
      <p class="price">${money(unitPrice(p, opt))}${p.was > p.price ? ` <s><span class="sr-only">was </span>${money(p.was)}</s>` : ''}</p>
      ${p.option ? `<fieldset class="opts"><legend>${p.option.label}</legend>${p.option.items.map(o => `<button type="button" data-k="o${o}" data-opt="${o}" aria-pressed="${o === opt}">${o}</button>`).join('')}</fieldset>` : ''}
      <div class="buy">${left > 1 ? stepper('qty', qty, left, 'Quantity', 1) : ''}<button type="button" class="btn" data-k="add" data-add${left ? '' : ' disabled'}>${left ? 'Add to cart' : p.stock ? 'All in your cart' : 'Sold out'}</button></div>
      <p class="stock">${p.stock && p.stock <= LOW ? `Only ${p.stock} left. ` : ''}Arrives ${arrives(p)}. ${p.ship ? `${money(p.ship)} delivery.` : 'Free delivery.'}</p>
      ${others.length ? `<div class="offers"><h2>Also for sale</h2>${others.map(x => `<a href="${link(x)}">${picture(x)}<span>${x.used ? 'Used' : 'New'}, from ${esc(SELLERS[x.seller].name)}</span><b>${money(x.price)}</b></a>`).join('')}</div>` : ''}
      <p class="desc">${esc(p.desc)}</p>${p.specs ? `<dl class="specs">${Object.entries(p.specs).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}</div></section>
    ${like.length ? `<section class="listed"><div class="row-head"><h2>More in ${p.cat}</h2><a href="${catLink(p.cat)}">See all</a></div><ul class="cards">${like.map(cardHTML).join('')}</ul></section>` : ''}`);
}

/* ---------- Checkout ---------- */
const sumHTML = parcels => `<h2>Your order</h2>${parcels.map(x => `<div class="sum-parcel"><h3>From ${esc(SELLERS[x.seller].name)}</h3>${x.lines.map(l => { const p = findProduct(l.id); return `<div class="sum-line">${p ? picture(p) : ''}<span>${esc(l.name)}<small>${esc([l.opt, `${l.qty} x ${money(l.price)}`].filter(Boolean).join(', '))}</small></span><strong>${money(round2(l.price * l.qty))}</strong></div>`; }).join('')}<p><span>Delivery</span><span>${x.ship ? money(x.ship) : 'Free'}</span></p></div>`).join('')}<p class="total"><span>Total</span><strong>${money(orderTotal(parcels))}</strong></p>`;
function drawCheckout() {
  const parcels = cartParcels();
  if (!parcels.length) { main.innerHTML = '<section class="blank"><h1>Your cart is empty</h1><p>Add something and come back to check out.</p><a class="btn" href="index.html?all=1">Shop everything</a></section>'; return; }
  if ($('#form')) { redraw($('.summary'), sumHTML(parcels)); return; } // keep what was typed
  main.innerHTML = `<section class="checkout"><form id="form" novalidate><h1>Check out</h1><p class="hint">Sample details are filled in, so you can place the order straight away.</p>
    <div class="fields"><label class="field"><span>Full name</span><input name="name" value="Alex Morgan" autocomplete="name"></label><label class="field"><span>Email</span><input name="email" type="email" value="alex@example.com" autocomplete="email"></label><label class="field wide"><span>Delivery address</span><input name="address" value="14 Orchard Row" autocomplete="street-address"></label></div>
    <div class="paynote"><b>Payment</b>This is a demo, so there is no card to enter and nothing is charged.${parcels.length > 1 ? ` One payment covers all ${parcels.length} sellers.` : ''}</div><p class="error" id="error" role="alert"></p><button class="btn" id="place">Place order</button></form><aside class="summary" aria-label="Your order">${sumHTML(parcels)}</aside></section>`;
}
function placeOrder(f) {
  f.querySelectorAll('[aria-invalid]').forEach(i => i.removeAttribute('aria-invalid'));
  const fail = (i, t) => { i.setAttribute('aria-invalid', 'true'); i.focus(); $('#error').textContent = t; }, v = k => f.elements[k].value.trim();
  if (!v('name')) return fail(f.elements.name, 'Enter your full name.');
  if (!/^\S+@\S+\.\S+$/.test(v('email'))) return fail(f.elements.email, 'Enter an email address, like name@example.com.');
  if (!v('address')) return fail(f.elements.address, 'Enter a delivery address.');
  const parcels = cartParcels();
  if (!parcels.length) return drawCheckout();
  const o = addOrder({ name: v('name'), address: v('address'), mine: true, parcels, total: orderTotal(parcels) });
  if (!o) { $('#error').textContent = 'This browser could not save the order. Free some space and try again.'; return; }
  emptyCart(); location.href = 'orders.html?no=' + o.no;
}

/* ---------- Orders ---------- */
const STEPS = ['new', 'packing', 'out', 'done'], STEP_NAMES = ['Ordered', 'Being packed', 'On the way', 'Delivered'];
const active = x => ['new', 'packing', 'out'].includes(x.status);
const TABS = { all: ['All', () => true], open: ['On the way', o => o.parcels.some(active)], done: ['Delivered', o => o.parcels.some(x => x.status === 'done')], cancelled: ['Cancelled', o => o.parcels.some(x => x.status === 'cancelled')] };
let tab = 'all';
const slowest = x => Math.max(2, ...x.lines.map(l => (findProduct(l.id) || {}).days || 4));
function parcelHTML(o, x) {
  const at = STEPS.indexOf(x.status), due = o.placed + slowest(x) * DAY;
  const head = x.status === 'done' ? `Delivered ${shortDate(due)}` : x.status === 'cancelled' ? 'Cancelled' : `Arriving ${shortDate(Math.max(due, Date.now() + (x.status === 'out' ? 1 : 2) * DAY))}`;
  return `<article class="parcel ${x.status}"><div class="parcel-head"><h3>${head}</h3><span>From ${x.seller === 'you' ? 'your shop' : `<a class="text-link" href="index.html?seller=${x.seller}">${esc(SELLERS[x.seller].name)}</a>`}</span></div>
    ${x.status === 'cancelled' ? '<p>You were not charged for this parcel.</p>' : active(x) ? `<ol class="track">${STEP_NAMES.map((n, i) => `<li class="${i <= at ? 'on' : ''}"${i === at ? ' aria-current="step"' : ''}>${n}</li>`).join('')}</ol>` : ''}
    ${x.lines.map(l => { const p = findProduct(l.id), got = (o.rated || {})[l.id], can = p && !p.hidden && p.stock; return `<div class="sum-line">${p ? `<a href="${link(p)}" tabindex="-1" aria-hidden="true">${picture(p)}</a>` : '<span></span>'}<span>${p ? `<a href="${link(p)}">${esc(l.name)}</a>` : esc(l.name)}<small>${esc([l.opt, `${l.qty} x ${money(l.price)}`].filter(Boolean).join(', '))}</small>${x.status === 'done' ? `<span class="rate" role="group" aria-label="Rate ${esc(l.name)}">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-k="r${o.no}${l.id}${n}" data-rate="${n}" data-no="${o.no}" data-id="${l.id}" class="${got >= n ? 'on' : ''}" aria-label="${count(n, 'star')}"${got ? ' disabled' : ''}>★</button>`).join('')}${got ? '' : '<small>Rate it</small>'}</span>` : ''}</span>${active(x) ? '' : `<button type="button" class="btn quiet" data-k="b${o.no}${l.id}" data-again="${l.id}" data-o="${esc(l.opt)}"${can ? '' : ' disabled'}>${can ? 'Buy again' : 'Sold out'}</button>`}</div>`; }).join('')}
    <div class="parcel-foot">${x.status === 'new' ? `<button type="button" class="text-link" data-k="x${o.no}${x.seller}" data-cancel="${x.seller}" data-no="${o.no}">Cancel this parcel</button>` : ''}${active(x) ? `<a class="text-link" href="seller.html?seller=${x.seller}">See the seller's side</a>` : ''}</div></article>`;
}
const orderHTML = o => `<section class="order"><header><h2><a href="orders.html?no=${o.no}">Order ${o.no}</a></h2><span>${longDate(o.placed)}</span><strong>${money(o.total)}</strong></header>${o.parcels.map(x => parcelHTML(o, x)).join('')}</section>`;
function drawOrders() {
  const one = findOrder(query.get('no'));
  if (one) {
    const fresh = Date.now() - one.placed < HOUR;
    redraw(main, `<div class="orders one"><h1>${fresh ? `Thank you, ${esc(one.name)}` : `Order ${one.no}`}</h1><p class="hint">${fresh ? `Order ${one.no}. ` : `Placed ${longDate(one.placed)}. `}${one.parcels.length > 1 ? `It comes in ${one.parcels.length} parcels, one from each seller. ` : ''}Going to ${esc(one.address)}.</p>${orderHTML(one)}<a class="btn" href="orders.html">All your orders</a></div>`);
    return;
  }
  const mine = readStore().orders.filter(o => o.mine).sort((a, b) => b.placed - a.placed), list = mine.filter(TABS[tab][1]);
  if (!mine.length) { redraw(main, '<section class="blank"><h1>No orders yet</h1><p>Buy something and follow it here, from the seller to your door.</p><a class="btn" href="index.html?all=1">Start shopping</a></section>'); return; }
  const parcels = mine.flatMap(o => o.parcels), toRate = mine.reduce((n, o) => n + o.parcels.filter(x => x.status === 'done').flatMap(x => x.lines).filter(l => !(o.rated || {})[l.id]).length, 0);
  const had = new Set(mine.flatMap(o => o.parcels.flatMap(x => x.lines.map(l => l.id)))), cats = new Set([...had].map(id => (findProduct(id) || {}).cat));
  const ideas = forSale().filter(p => !had.has(p.id) && p.stock && p.seller !== 'you' && cats.has(p.cat)).slice(4, 14);
  redraw(main, `<div class="orders"><div class="orders-top"><h1>Your orders</h1><dl class="stats"><div><dt>Parcels on the way</dt><dd>${parcels.filter(active).length}</dd></div><div><dt>Orders placed</dt><dd>${mine.length}</dd></div><div><dt>Waiting for your rating</dt><dd>${toRate}</dd></div></dl></div>
    <div class="chips" role="group" aria-label="Show">${Object.entries(TABS).map(([k, [t, f]]) => `<button type="button" data-k="tab${k}" data-tab="${k}" aria-pressed="${k === tab}">${t} <small>${mine.filter(f).length}</small></button>`).join('')}</div>
    ${list.length ? list.map(orderHTML).join('') : '<p class="empty">Nothing here.</p>'}</div>${shelf('You might like', 'index.html?all=1', ideas)}`);
}

/* ---------- Clicks ---------- */
const draw = () => { if (page === 'home') isResults ? drawResults() : drawHome(); else if (page === 'product') { if (item) drawProduct(); } else if (page === 'checkout') drawCheckout(); else drawOrders(); };
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.scene) { scene = Number(d.scene); playing = false; drawScene(); }
  else if ('play' in d) { playing = !playing; drawScene(); }
  else if ('used' in d) { params.used = d.used; drawResults(); }
  else if (d.shot) { shot = Number(d.shot); drawProduct(); }
  else if (d.opt) { opt = d.opt; drawProduct(); }
  else if ('add' in d) { setCart(item.id, opt, inCart(item.id, opt) + qty); qty = 1; updateCount(); drawProduct(); openCart(); }
  else if (d.slide) { const rail = b.closest('.shelf').querySelector('.rail'); rail.scrollBy({ left: d.slide * rail.clientWidth * .8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  else if ('more' in d) { shown += 20; redraw($('#moreItems'), moreHTML()); }
  else if (d.tab) { tab = d.tab; drawOrders(); }
  else if (d.again) { setCart(d.again, d.o, inCart(d.again, d.o) + 1); updateCount(); openCart(); }
  else if (d.cancel) { const x = moveParcel(d.no, d.cancel, 'new', 'cancelled'); drawOrders(); say(x ? 'Parcel cancelled' : 'The seller has already started packing it'); }
  else if (d.rate) { rate(d.no, d.id, Number(d.rate)); drawOrders(); say('Thanks. Your rating is on the listing'); }
  else if (d.step && b.closest('.buy')) { qty += Number(d.step); drawProduct(); }
});
document.addEventListener('change', e => { if (e.target.id === 'sort') { params.sort = e.target.value; drawResults(); } });
document.addEventListener('input', e => { if (e.target.closest('#quickSell')) { sell0[e.target.name] = e.target.value; drawSellCard(); } });
document.addEventListener('submit', e => { if (e.target.id === 'form') { e.preventDefault(); placeOrder(e.target); } });
document.addEventListener('cartchange', () => { if (page === 'product' || page === 'checkout') draw(); });
if (page === 'product' && (!item || item.gone || (item.hidden && item.seller !== 'you'))) location.replace('index.html');
else { if (item) document.title = `${item.name} | Regent`; draw(); if (page === 'home' && !isResults) startScenes(); }
watchStore(() => { updateCount(); if (cartBox.open) drawCart(); if (page === 'home' && !isResults) return; draw(); });
