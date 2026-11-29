const CART_KEY = 'relentless_cart';
const VAT_RATE = 0.14; // Guyana standard VAT

function getCart() { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; } }
function setCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  document.querySelectorAll('.cart-badge').forEach(b => b.textContent = cart.reduce((s, c) => s + c.qty, 0));
}
function findProgram(slug) {
  return (typeof PROGRAMS !== 'undefined') ? PROGRAMS.find(p => p.slug === slug) : null;
}
function cartSubtotal(cart) {
  return cart.reduce((s, c) => {
    const p = findProgram(c.slug);
    return p ? s + p.price * c.qty : s;
  }, 0);
}
function formatMoney(n) { return `G$${Math.round(n).toLocaleString('en-US')}`; }

document.addEventListener('DOMContentLoaded', () => {
  const cart = getCart();
  document.querySelectorAll('.cart-badge').forEach(b => b.textContent = cart.reduce((s, c) => s + c.qty, 0));

  const checkoutEmpty = document.getElementById('checkoutEmpty');
  const checkoutContent = document.getElementById('checkoutContent');

  if (cart.length === 0) {
    checkoutEmpty.hidden = false;
    checkoutContent.hidden = true;
    return;
  }

  const summaryItems = document.getElementById('summaryItems');
  summaryItems.innerHTML = cart.map(c => {
    const p = findProgram(c.slug);
    if (!p) return '';
    return `<div class="summary-item"><span>${p.name} × ${c.qty}</span><strong>${formatMoney(p.price * c.qty)}</strong></div>`;
  }).join('');

  const subtotal = cartSubtotal(cart);
  const vat = subtotal * VAT_RATE;
  const total = subtotal + vat;
  document.getElementById('summarySubtotal').textContent = formatMoney(subtotal);
  document.getElementById('summaryTax').textContent = formatMoney(vat);
  document.getElementById('summaryTotal').textContent = formatMoney(total);

  const paymentRadios = document.querySelectorAll('input[name="payment"]');
  const cardFields = document.getElementById('cardFields');
  paymentRadios.forEach(r => {
    r.addEventListener('change', () => {
      cardFields.hidden = document.querySelector('input[name="payment"]:checked').value !== 'card';
    });
  });

  document.getElementById('checkoutForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('checkoutName').value || 'there';
    const orderNumber = 'RF-' + Date.now().toString().slice(-6);

    document.getElementById('confirmName').textContent = name.split(' ')[0];
    document.getElementById('confirmOrderNumber').textContent = '#' + orderNumber;
    document.getElementById('confirmTotal').textContent = formatMoney(total);

    document.querySelector('.checkout-grid').hidden = true;
    document.getElementById('checkoutConfirmation').hidden = false;

    setCart([]);
  });

  const navToggle = document.getElementById('navToggle');
  const mainNav = document.querySelector('.main-nav');
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      mainNav.classList.toggle('open');
      navToggle.classList.toggle('open');
    });
  }

  document.getElementById('cartBtn')?.addEventListener('click', () => {
    window.location.href = 'checkout.html';
  });
  document.getElementById('joinNowBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    window.location.href = 'index.html#contact';
  });
});

