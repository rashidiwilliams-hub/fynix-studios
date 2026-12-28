// Nyam: platform view (platform.html). Every number is added up from the same
// orders the restaurants see, so the pages always agree.

const $ = id => document.getElementById(id);
const COMMISSION = 0.15; // of food sales; delivery fees go to the riders

function render() {
  const s = readStore(), sold = s.orders.filter(o => o.status !== 'declined');
  const rows = RESTAURANTS.map(r => {
    const mine = sold.filter(o => o.slug === r.slug), sales = mine.reduce((n, o) => n + foodValue(o), 0);
    return { r, orders: mine.length, open: mine.filter(isOpen).length, sales, cut: Math.round(sales * COMMISSION) };
  }).sort((a, b) => b.sales - a.sales);
  const sum = key => rows.reduce((n, x) => n + x[key], 0), top = rows[0].sales || 1;

  $('stats').innerHTML = [['Orders', sum('orders')], ['Food sales', money(sum('sales'))], [`Commission (${COMMISSION * 100}%)`, money(sum('cut'))]]
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');

  const out = s.orders.filter(o => o.status === 'out').sort((a, b) => (b.mine ? 1 : 0) - (a.mine ? 1 : 0) || a.placed - b.placed);
  const held = document.activeElement && document.activeElement.dataset.done;
  $('liveCount').textContent = out.length;
  $('live').innerHTML = out.map(o => `
    <article class="trip${o.mine ? ' mine' : ''}">
      <div><h3>${getRestaurant(o.slug).name} to ${escapeHTML(o.address || 'the customer')}</h3><p>${o.mine ? '<b>Your order</b> · ' : ''}#${o.number} · ${o.rider} · Ordered ${ago(o.placed).toLowerCase()}</p></div>
      <button type="button" class="btn btn-line" data-done="${o.number}" aria-label="Mark order ${o.number} delivered">Mark delivered</button>
    </article>`).join('') || '<p class="none">No deliveries on the road</p>';
  if (held) { const b = document.querySelector(`[data-done="${held}"]`); if (b) b.focus({ preventScroll: true }); }

  const busy = Object.fromEntries(out.map(o => [o.rider, o]));
  $('riderCount').textContent = `${RIDERS.filter(n => !busy[n]).length} free`;
  $('riders').innerHTML = RIDERS.map(n => `<li class="${busy[n] ? 'busy' : ''}"><span>${n}</span><small>${busy[n] ? `On #${busy[n].number}` : 'Free'}</small></li>`).join('');

  $('restCount').textContent = rows.length;
  $('restaurants').innerHTML = `
    <thead><tr><th scope="col">Restaurant</th><th scope="col" class="n wide">In progress</th><th scope="col" class="n wide">Orders</th><th scope="col" class="n">Food sales</th><th scope="col" class="n">Commission</th></tr></thead>
    <tbody>${rows.map(x => `<tr><th scope="row"><a href="restaurant.html?restaurant=${x.r.slug}">${x.r.name}</a><i class="bar" aria-hidden="true"><i style="width:${(x.sales / top * 100).toFixed(1)}%"></i></i></th><td class="n wide">${x.open}</td><td class="n wide">${x.orders}</td><td class="n">${money(x.sales)}</td><td class="n">${money(x.cut)}</td></tr>`).join('')}</tbody>
    <tfoot><tr><th scope="row">Total</th><td class="n wide">${sum('open')}</td><td class="n wide">${sum('orders')}</td><td class="n">${money(sum('sales'))}</td><td class="n">${money(sum('cut'))}</td></tr></tfoot>`;
}

$('live').addEventListener('click', e => {
  const b = e.target.closest('[data-done]');
  if (!b) return;
  const o = moveOrder(+b.dataset.done, 'out', {});
  render();
  $('view').focus({ preventScroll: true });
  showToast(o ? `Order #${o.number} delivered. ${o.rider} is free` : 'That order was already delivered');
});

document.addEventListener('DOMContentLoaded', () => {
  markSeen('platform');
  render();
  watchStore(render);
  setInterval(() => { if (!document.hidden) markSeen('platform'); }, 1500);
  setInterval(render, 30000);
});
