// The seller's side: listing an item, and running a shop.
const selling = document.documentElement.dataset.page === 'sell';

/* ---------- List an item ---------- */
const SAMPLES = [['product-backpack.jpg', 'Leather satchel', 'Fashion'], ['product-sunglasses-2.jpg', 'Box of glasses frames', 'Fashion'], ['pillow1.jpg', 'Sofa cushions', 'Home'], ['pexels-microwave-retro-4686822.jpg', 'Retro microwave', 'Kitchen']];
const item = { name: (query.get('name') || '').slice(0, 40), price: query.get('price') || '', cat: 'Home', used: true, stock: '1', desc: '', img: '' };
function drawSell() {
  main.innerHTML = `<section class="lister"><form id="sellForm" novalidate><h1>Sell an item</h1><p class="hint">It goes live as soon as you list it.</p>
      <div class="photo-box"><label class="upload"><input type="file" name="photo" accept="image/*"><span id="upText">Add a photo</span></label><div class="samples" role="group" aria-label="Or use a sample photo"><p>No photo handy? Try one of these</p>${SAMPLES.map((s, i) => `<button type="button" data-sample="${i}" aria-label="${s[1]}"><img src="${IMG + s[0]}" alt=""></button>`).join('')}</div></div>
      <label class="field"><span>What is it?</span><input name="name" maxlength="40" value="${esc(item.name)}" autocomplete="off"></label>
      <div class="two"><label class="field"><span>Price, US$</span><input name="price" type="number" min="1" max="100000" step="0.01" inputmode="decimal" value="${esc(item.price)}"></label><label class="field"><span>How many?</span><input name="stock" type="number" min="1" max="999" step="1" inputmode="numeric" value="1"></label></div>
      <div class="two"><label class="field"><span>Category</span><select name="cat">${Object.keys(CATS).map(c => `<option${c === item.cat ? ' selected' : ''}>${c}</option>`).join('')}</select></label><fieldset class="cond"><legend>Condition</legend><label><input type="radio" name="used" value="1" checked><span>Used</span></label><label><input type="radio" name="used" value=""><span>New</span></label></fieldset></div>
      <label class="field"><span>Tell buyers about it</span><textarea name="desc" rows="3" maxlength="240"></textarea></label>
      <p class="error" id="error" role="alert"></p><button class="btn">List it now</button></form>
    <aside class="preview" id="preview" aria-label="How buyers will see it"></aside></section>`;
  drawPreview();
}
function drawPreview() {
  const price = Number(item.price), ok = price >= 1;
  redraw($('#preview'), `<p>How buyers will see it</p>${item.img ? `<img class="round" src="${item.img}" alt="Your photo">` : '<span class="round blank-round">Your photo</span>'}<div class="pv-text"><b>${esc(item.name) || 'Your item'}</b><strong>${ok ? money(round2(price)) : 'US$0'}</strong><small>${item.used ? 'Used' : 'New'}, in ${item.cat}</small></div>
    <p class="you-get"><span>You get when it sells</span><b>${ok ? money(round2(price * (1 - FEE))) : 'US$0'}</b></p>`);
}
function loadPhoto(file) {
  if (!file) return;
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => { // keep it small enough to save in the browser
    const k = Math.min(1, 800 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    item.img = c.toDataURL('image/webp', 0.82); URL.revokeObjectURL(url);
    $('#upText').textContent = 'Change the photo'; $('#error').textContent = ''; drawPreview();
  };
  img.onerror = () => { URL.revokeObjectURL(url); $('#error').textContent = 'That file could not be opened as a photo.'; };
  img.src = url;
}
function publish(f) {
  f.querySelectorAll('[aria-invalid]').forEach(i => i.removeAttribute('aria-invalid'));
  const el = f.elements, fail = (i, t) => { i.setAttribute('aria-invalid', 'true'); i.focus(); $('#error').textContent = t; };
  const price = Number(item.price), stock = Number(item.stock);
  if (!item.name.trim()) return fail(el.name, 'Say what the item is.');
  if (!(price >= 1 && price <= 100000)) return fail(el.price, 'Enter a price from 1 to 100,000.');
  if (!Number.isInteger(stock) || stock < 1 || stock > 999) return fail(el.stock, 'Enter a whole number from 1 to 999.');
  const p = { id: 'you-' + Date.now().toString(36), seller: 'you', name: item.name.trim(), cat: item.cat, price: round2(price), stock, used: item.used, days: 4, ship: 5, photo: true, img: item.img, desc: item.desc.trim() || 'Ask the seller for more details.' };
  if (!addProduct(p)) { $('#error').textContent = 'This browser is out of space. Try a different photo.'; return; }
  main.innerHTML = `<section class="live">${p.img ? `<img class="round" src="${p.img}" alt="">` : `<span class="round blank-round">${esc(p.name.charAt(0).toUpperCase())}</span>`}<div><h1 tabindex="-1">It’s live</h1><p>${esc(p.name)} is on Regent at ${money(p.price)}. Anyone searching can find it now.</p><div class="btns"><a class="btn" href="${link(p)}">See your listing</a><a class="btn quiet" href="seller.html">Go to your shop</a></div></div></section>`;
  scrollTo(0, 0); main.querySelector('h1').focus();
}

/* ---------- Your shop ---------- */
let who = SELLERS[query.get('seller')] ? query.get('seller') : 'you';
const parcelsOf = k => readStore().orders.flatMap(o => o.parcels.filter(x => x.seller === k).map(x => ({ ...x, o }))).sort((a, b) => b.o.placed - a.o.placed);
const isOpen = x => !['done', 'cancelled'].includes(x.status);
function drawShop() {
  const all = parcelsOf(who), good = all.filter(x => x.status !== 'cancelled'), open = all.filter(isOpen), items = allProducts().filter(p => p.seller === who && !p.gone), first = items.find(p => p.stock && !p.hidden);
  redraw(main, `<section class="shop-top"><div class="st-head"><h1>${esc(SELLERS[who].name)}</h1><label>Looking at <select id="who" data-k="who">${Object.entries(SELLERS).map(([k, s]) => `<option value="${k}"${k === who ? ' selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label></div>
      <dl class="stats"><div><dt>You get, last 7 days</dt><dd>${money(round2(good.filter(x => x.o.placed > Date.now() - 7 * DAY).reduce((n, x) => n + sellerGets(x), 0)))}</dd></div><div><dt>To send</dt><dd>${open.filter(x => x.status !== 'out').length}</dd></div><div><dt>For sale</dt><dd>${items.filter(p => !p.hidden && p.stock).length}</dd></div></dl></section>
    <section class="shop-body"><div class="row-head"><h2>Orders</h2>${first ? '<button type="button" class="btn quiet" data-k="test" data-test>Try a test order</button>' : ''}</div>
      ${all.length ? `<ul class="parcels">${open.concat(all.filter(x => !isOpen(x))).map(x => { const n = NEXT[x.status], p = findProduct(x.lines[0].id); return `<li class="${isOpen(x) ? '' : 'shut'}">${p ? picture(p) : '<span></span>'}<div><b>${x.lines.map(l => `${esc(l.name)}${l.opt ? `, ${esc(l.opt)}` : ''}${l.qty > 1 ? ` x ${l.qty}` : ''}`).join('<br>')}</b><small>${esc(x.o.name)}, ${esc(x.o.address)}. ${ago(x.o.placed)}</small></div><span class="status ${x.status}">${STATUS[x.status]}</span><span class="gets"><b>${money(sellerGets(x))}</b><small>after fee</small></span><div class="acts">${n ? `<button type="button" class="btn" data-k="m${x.o.no}" data-move="${n[0]}" data-from="${x.status}" data-no="${x.o.no}">${n[1]}</button>${x.status === 'out' ? '' : `<button type="button" class="text-link" data-k="c${x.o.no}" data-move="cancelled" data-from="${x.status}" data-no="${x.o.no}">Cancel</button>`}` : ''}</div></li>`; }).join('')}</ul>` : `<p class="empty">${items.length ? 'No orders yet. Try a test order to see how one arrives.' : 'Orders show up here once you have something for sale.'}</p>`}
      <div class="row-head"><h2>For sale</h2>${who === 'you' ? '<a class="btn" href="sell.html">Sell an item</a>' : ''}</div>
      ${items.length ? `<ul class="stock-list">${items.map(p => `<li${p.hidden ? ' class="off"' : ''}><span class="sl-pic" style="--tone:${p.tone || '#eceef2'}">${picture(p)}</span><span class="sl-name"><a href="${link(p)}">${esc(p.name)}</a>${p.stock === 0 ? '<em>Sold out</em>' : p.stock <= LOW ? `<em>${p.stock} left</em>` : ''}</span>
        <label class="sl-price"><span>Price, US$</span><input type="number" min="1" step="1" inputmode="decimal" value="${p.price}" data-k="p${p.id}" data-price="${p.id}"></label>
        <div class="sl-stock" data-id="${p.id}"><span>In stock</span>${stepper('s' + p.id, p.stock, 9999, 'Stock of ' + p.name)}</div>
        <label class="switch"><input type="checkbox" data-k="h${p.id}" data-show="${p.id}"${p.hidden ? '' : ' checked'}><i></i><span>For sale</span></label>${who === 'you' ? `<button type="button" class="text-link" data-remove="${p.id}">Remove</button>` : ''}</li>`).join('')}</ul>` : `<div class="first-item"><h3>Your first listing takes a minute</h3><p>Add a photo, name a price, and it goes live.</p><a class="btn" href="sell.html">Sell an item</a></div>`}</section>`);
}
function testOrder() {
  const p = allProducts().find(x => x.seller === who && x.stock && !x.hidden); if (!p) return;
  const o = p.option ? p.option.items[0] : '', parcels = splitParcels([{ id: p.id, name: p.name, opt: o, qty: 1, price: unitPrice(p, o) }], findProduct);
  if (addOrder({ name: 'Test buyer', address: '1 Sample Street', parcels, total: orderTotal(parcels) })) { drawShop(); say(`New order: ${p.name}`); }
}

/* ---------- Clicks and typing ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.sample) { const s = SAMPLES[d.sample], f = $('#sellForm').elements; item.img = IMG + s[0]; if (!item.name.trim() || SAMPLES.some(x => x[1] === item.name)) { item.name = f.name.value = s[1]; } item.cat = f.cat.value = s[2]; drawPreview(); }
  else if ('test' in d) testOrder();
  else if (d.move) { const x = moveParcel(d.no, who, d.from, d.move); say(!x ? 'That order had already changed' : d.move === 'cancelled' ? 'Cancelled. The stock is back' : `Order ${d.no}: ${STATUS[d.move].toLowerCase()}`); drawShop(); }
  else if (d.remove) { const p = findProduct(d.remove); if (confirm(`Remove ${p.name} from Regent?`)) { removeProduct(p.id); drawShop(); say('Listing removed'); } }
  else if (d.step && b.closest('.sl-stock')) { const p = findProduct(b.closest('.sl-stock').dataset.id); changeProduct(p.id, { stock: Math.max(0, p.stock + Number(d.step)) }); drawShop(); }
});
document.addEventListener('input', e => { const t = e.target; if (t.closest('#sellForm') && t.name in item) { item[t.name] = t.name === 'used' ? !!t.value : t.value; drawPreview(); } });
document.addEventListener('change', e => {
  const t = e.target, d = t.dataset;
  if (t.name === 'photo') loadPhoto(t.files[0]);
  else if (t.id === 'who') { who = t.value; history.replaceState(null, '', 'seller.html?seller=' + who); drawShop(); }
  else if (d.price) { const n = round2(Number(t.value)), p = findProduct(d.price); if (!(n >= 1 && n <= 100000)) { t.value = p.price; say('Enter a price from 1 to 100,000'); return; } changeProduct(p.id, { price: n }); drawShop(); say(`${p.name} is now ${money(n)}`); }
  else if (d.show) { changeProduct(d.show, { hidden: !t.checked }); drawShop(); say(t.checked ? 'Back on sale' : 'Hidden from buyers'); }
});
document.addEventListener('submit', e => { if (e.target.id === 'sellForm') { e.preventDefault(); publish(e.target); } });
if (selling) drawSell(); else drawShop();
watchStore(() => { updateCount(); if (cartBox.open) drawCart(); if (!selling) drawShop(); });
