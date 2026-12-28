// The header, search, cart and footer, the same on every Regent page.
const query = new URLSearchParams(location.search), main = $('#main'), cartBox = $('#cart');
function drawHead() {
  const n = cartCount(), cat = query.get('cat') || '', q = query.get('q') || '';
  $('#head').innerHTML = `<div class="head-top"><a class="logo" href="index.html" aria-label="Regent home">${MARK}<span>Regent</span></a>
    <form class="search" role="search" action="index.html"><select name="cat" aria-label="Search in"><option value="">All</option>${Object.keys(CATS).map(c => `<option${c === cat ? ' selected' : ''}>${c}</option>`).join('')}</select>
      <input name="q" type="search" value="${esc(q)}" placeholder="Search for anything" aria-label="Search Regent" autocomplete="off" aria-controls="hints"><button aria-label="Search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg></button><div class="hints" id="hints" hidden></div></form>
    <nav class="head-links" aria-label="Your account"><a href="orders.html">Orders</a><a href="seller.html">Your shop</a><button type="button" class="cart-btn" data-cart>Cart <b id="cartCount">${n}</b></button><a class="btn sell-btn" href="sell.html">Sell an item</a></nav></div>
  <nav class="cats-nav" aria-label="Categories">${Object.keys(CATS).map(c => `<a href="${catLink(c)}"${c === cat ? ' aria-current="page"' : ''}>${c}</a>`).join('')}<a class="drops" href="index.html?deals=1"${query.get('deals') ? ' aria-current="page"' : ''}>Price drops</a></nav>`;
  $('#foot').innerHTML = `<div class="foot-word">${MARK}<p>Regent</p></div><nav aria-label="Footer"><a href="index.html?all=1">Shop everything</a><a href="sell.html">Sell an item</a><a href="orders.html">Your orders</a><a href="seller.html">Your shop</a></nav><p>A sample marketplace. Sellers, products, prices and orders are made up, and no product maker is connected to it. <button type="button" data-reset>Start again</button></p>`;
}
const updateCount = () => { $('#cartCount').textContent = cartCount(); };
function drawCart() {
  const parcels = cartParcels();
  redraw(cartBox, `<div class="box-head"><h2 id="cartTitle">Your cart</h2><button type="button" class="x" data-k="x" data-close aria-label="Close">&times;</button></div>
    <div class="cart-lines">${parcels.length ? parcels.map(x => `<section><h3>From ${esc(SELLERS[x.seller].name)}<small>${x.ship ? money(x.ship) + ' delivery' : 'Free delivery'}</small></h3>${x.lines.map(l => { const p = findProduct(l.id); return `<div class="line" data-id="${esc(l.id)}" data-opt="${esc(l.opt)}">${picture(p)}<div><a href="${link(p)}">${esc(l.name)}</a>${l.opt ? `<small>${esc(l.opt)}</small>` : ''}${stepper(l.id + l.opt, l.qty, p.stock, 'Quantity of ' + l.name)}</div><strong>${money(round2(l.price * l.qty))}</strong></div>`; }).join('')}</section>`).join('') : '<p class="empty">Nothing here yet.</p>'}</div>
    <div class="cart-foot">${parcels.length ? `<p><span>Total with delivery</span><strong>${money(orderTotal(parcels))}</strong></p><a class="btn" href="checkout.html">Check out</a>` : '<a class="btn" href="index.html?all=1">Shop everything</a>'}</div>`);
}
function openCart() { drawCart(); if (!cartBox.open) cartBox.showModal(); }

/* Suggestions while typing */
document.addEventListener('input', e => {
  if (e.target.name !== 'q') return;
  const q = e.target.value.trim(), box = $('#hints'), found = q.length > 1 ? search({ q, cat: e.target.form.cat.value }).slice(0, 5) : [];
  box.hidden = !found.length;
  box.innerHTML = found.map(p => `<a href="${link(p)}">${picture(p)}<span>${esc(p.name)}<small>${esc(SELLERS[p.seller].name)}</small></span><b>${money(p.price)}</b></a>`).join('');
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#hints').hidden = true; });
document.addEventListener('focusout', e => { const f = e.target.closest('.search'); if (f && !f.contains(e.relatedTarget)) setTimeout(() => { if (!f.contains(document.activeElement)) $('#hints').hidden = true; }, 180); });
document.addEventListener('submit', e => { const f = e.target.closest('.search'); if (f) { e.preventDefault(); const p = new URLSearchParams(); if (f.q.value.trim()) p.set('q', f.q.value.trim()); if (f.cat.value) p.set('cat', f.cat.value); if (![...p].length) p.set('all', 1); location.href = 'index.html?' + p; } });
document.addEventListener('click', e => {
  if (e.target === cartBox) cartBox.close();
  const b = e.target.closest('button');
  if (!b) return;
  if ('cart' in b.dataset) openCart();
  else if ('close' in b.dataset) b.closest('dialog').close();
  else if ('reset' in b.dataset) { resetStore(); location.href = 'index.html'; }
  else if (b.dataset.step && b.closest('.line')) {
    const l = b.closest('.line').dataset; setCart(l.id, l.opt, inCart(l.id, l.opt) + Number(b.dataset.step));
    drawCart(); updateCount(); document.dispatchEvent(new Event('cartchange'));
  }
});
drawHead();
// The shared demo toolbar has its own wording, so say what this demo does
window.addEventListener('load', () => {
  const note = $('#fx-demo-note');
  if (note) note.querySelector('p').innerHTML = '<strong>Demonstration site.</strong> One marketplace where anyone can buy and anyone can sell. List something and it goes live straight away. Nothing is charged.';
});
