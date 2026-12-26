const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

// announcement
$('#promo button').onclick = () => $('#promo').remove();

// menus
const burger = $('.burger'), links = $('#links'), dropButtons = $$('.drop>button');
const closeMenus = () => { links.classList.remove('open'); burger.setAttribute('aria-expanded', false); dropButtons.forEach(b => b.setAttribute('aria-expanded', false)); };
burger.onclick = () => burger.setAttribute('aria-expanded', links.classList.toggle('open'));
dropButtons.forEach(b => b.onclick = () => {
  const open = b.getAttribute('aria-expanded') !== 'true';
  dropButtons.forEach(x => x.setAttribute('aria-expanded', x === b && open));
});
links.addEventListener('click', e => e.target.closest('a') && closeMenus());
document.addEventListener('click', e => e.target.closest('.nav') || closeMenus());
document.addEventListener('keydown', e => e.key === 'Escape' && closeMenus());

// cart
let count = 0, timer;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-add]'); if (!b) return;
  $('#count').textContent = ++count;
  const t = $('.toast'); t.textContent = `${b.dataset.add} added to cart`; t.classList.add('show');
  clearTimeout(timer); timer = setTimeout(() => t.classList.remove('show'), 1800);
});

// flavor cards
const track = $('.flavors .track'), [fPrev, fNext] = $$('.flavors .arr');
const step = () => track.children[1].offsetLeft - track.children[0].offsetLeft;
fPrev.onclick = () => track.scrollBy({ left: -step(), behavior: 'smooth' });
fNext.onclick = () => track.scrollBy({ left: step(), behavior: 'smooth' });
track.addEventListener('scroll', () => {
  const end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
  fPrev.classList.toggle('on', end); fNext.classList.toggle('on', !end);
}, { passive: true });

// featured flavor
const flavors = [
  { name: 'Kiwi', price: '$2.99', img: 'kiwi', notes: ['KIWI', 'TANGY', 'CRISP'], text: 'Juicy green kiwi with a crisp, tangy finish. Playful, bright, and made for days that need a little fun.' },
  { name: 'Mango', price: '$2.99', img: 'mango', notes: ['MANGO', 'SWEET', 'SMOOTH'], text: 'Ripe golden mango, smooth from the first sip. Rich, sunny, and made for moments that need a fresh start.' },
  { name: 'Cherry', price: '$3.29', img: 'cherry', notes: ['CHERRY', 'BOLD', 'JUICY'], text: 'Deep red cherry with a bold, juicy bite. Sweet, lively, and made for afternoons that feel happy already.' },
  { name: 'Pineapple', price: '$3.49', img: null, notes: ['PINEAPPLE', 'TANGY', 'SUNNY'], text: $('.desc').textContent },
];
let cur = 3;
const thumbs = $$('.thumbs button'), feat = $('.feat'), pic = $('.win img', feat);
const pick = i => {
  cur = (i + flavors.length) % flavors.length;
  const f = flavors[cur], add = $('.add', feat);
  $('h3', feat).textContent = f.name.toUpperCase(); $('p', feat).textContent = f.price;
  add.dataset.add = f.name; add.setAttribute('aria-label', `Add ${f.name} to cart`);
  pic.hidden = true;
  if (f.img) { pic.src = `assets/p-${f.img}.jpg?v=3`; void pic.offsetWidth; pic.hidden = false; }
  $('.desc').textContent = f.text;
  $$('.notes li span').forEach((s, n) => s.textContent = f.notes[n]);
  thumbs.forEach((t, n) => t.setAttribute('aria-pressed', n === cur));
};
thumbs.forEach((t, i) => t.onclick = () => pick(i));
$('.beach .prev').onclick = () => pick(cur - 1);
$('.beach .next').onclick = () => pick(cur + 1);
$$('[data-pick]').forEach(a => a.addEventListener('click', () => pick(+a.dataset.pick)));

// reviews: rotate the three cards
const reviews = $('.reviews .track'), calm = matchMedia('(prefers-reduced-motion: reduce)'), stacked = matchMedia('(max-width:1099px)');
const rotate = dir => {
  const w = reviews.children[1].offsetLeft - reviews.children[0].offsetLeft;
  if (stacked.matches) return reviews.scrollBy({ left: dir * w, behavior: 'smooth' });
  dir > 0 ? reviews.append(reviews.firstElementChild) : reviews.prepend(reviews.lastElementChild);
  if (!calm.matches) [...reviews.children].forEach(c => c.animate([{ transform: `translateX(${dir * w / 3}px)`, opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' }));
};
$('.reviews .prev').onclick = () => rotate(-1);
$('.reviews .next').onclick = () => rotate(1);

// newsletter: front end only, connect a mailing service here
$('.news form').onsubmit = e => {
  e.preventDefault();
  const input = $('#email'), msg = $('#msg'), ok = input.checkValidity();
  msg.classList.toggle('bad', !ok); input.setAttribute('aria-invalid', !ok);
  msg.textContent = ok ? 'Looks good! Sign-ups aren’t connected yet, so nothing was sent.' : 'Enter a valid email, like name@example.com.';
  ok || input.focus();
};
