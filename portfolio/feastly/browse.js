// Feastly: homepage (index.html).

// The plates that take turns in the hero. "tone" picks light or dark text.
const HERO_PLATES = [
  { slug: 'golden-spoon', dish: 'curry-chicken-roti', cut: 'curry', label: 'Guyanese', bg: '#f5a623', tone: 'light' },
  { slug: 'saffron-house', dish: 'butter-chicken', cut: 'butter-chicken', label: 'Indian', bg: '#bf3417', tone: 'dark' },
  { slug: 'green-bowl', dish: 'buddha-bowl', cut: 'bowl', label: 'Healthy', bg: '#1d4b33', tone: 'dark' },
  { slug: 'bella-vita', dish: 'fettuccine-alfredo', cut: 'pasta', label: 'Italian', bg: '#c3cc74', tone: 'light' },
  { slug: 'smoke-char', dish: 'bbq-wings', cut: 'wings', label: 'BBQ', bg: '#5d1a12', tone: 'dark' }
];

const POPULAR = [
  { slug: 'tide-and-net', dish: 'grilled-salmon', cut: 'salmon', bg: '#ffd77f' },
  { slug: 'golden-spoon', dish: 'curry-chicken-roti', cut: 'curry', bg: '#bf3417', dark: true },
  { slug: 'golden-spoon', dish: 'mauby-punch', cut: 'mauby', bg: '#c3cc74', tall: true },
  { slug: 'green-bowl', dish: 'buddha-bowl', cut: 'bowl', bg: '#f5a623' },
  { slug: 'saffron-house', dish: 'butter-chicken', cut: 'butter-chicken', bg: '#1d4b33', dark: true },
  { slug: 'smoke-char', dish: 'bbq-wings', cut: 'wings', bg: '#f3cdb6' },
  { slug: 'bella-vita', dish: 'fettuccine-alfredo', cut: 'pasta', bg: '#5d1a12', dark: true }
];

const CUISINE_PHOTOS = {
  'All': 'jade-wok/fried-rice', 'Guyanese & Caribbean': 'golden-spoon/cookup-rice', 'Chinese': 'jade-wok/pork-dumplings',
  'Indian': 'saffron-house/palak-paneer', 'Italian': 'bella-vita/margherita-pizza', 'BBQ & Grill': 'smoke-char/bbq-ribs',
  'Vegan & Healthy': 'green-bowl/smoothie-bowl', 'Bakery & Desserts': 'sweet-crumb/cinnamon-roll', 'Mexican': 'casa-salsa/street-tacos',
  'Seafood': 'tide-and-net/garlic-shrimp'
};

/* ---------- Hero: the spinning plate ---------- */
function initHero() {
  const hero = document.getElementById('hero');
  const stage = document.getElementById('plates');
  const picker = document.getElementById('platePicker');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0, timer = null;

  stage.innerHTML = HERO_PLATES.map((p, i) =>
    `<img src="assets/images/cut/${p.cut}.webp" alt="${i === 0 ? getDish(p.slug, p.dish).name : ''}" class="plate${i === 0 ? ' on' : ''}"${i ? '' : ' fetchpriority="high"'}>`).join('');
  picker.innerHTML = HERO_PLATES.map((p, i) =>
    `<button type="button" aria-pressed="${i === 0}" data-plate="${i}"><img src="assets/images/cut/${p.cut}.webp" alt=""><span>${p.label}</span></button>`).join('');
  const plates = [...stage.children];

  function show(i) {
    const p = HERO_PLATES[i], dish = getDish(p.slug, p.dish), r = getRestaurant(p.slug);
    if (i !== current) {
      plates.forEach(x => x.classList.remove('out'));
      plates[current].classList.add('out');
      plates[current].alt = '';
    }
    plates.forEach((x, k) => x.classList.toggle('on', k === i));
    plates[i].classList.remove('out');
    plates[i].alt = dish.name;
    hero.style.setProperty('--hb', p.bg);
    document.body.dataset.tone = p.tone;
    picker.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    document.getElementById('heroKitchen').textContent = r.name;
    document.getElementById('heroRating').innerHTML = `${icon('star')} ${dish.rating.toFixed(1)}`;
    document.getElementById('heroDish').textContent = dish.name;
    document.getElementById('heroPrice').textContent = money(dish.price);
    document.getElementById('heroTime').textContent = r.deliveryTime;
    const add = document.getElementById('heroAdd');
    add.dataset.slug = p.slug; add.dataset.add = p.dish;
    current = i;
  }
  const stop = () => { clearInterval(timer); timer = null; };
  const start = () => { if (!calm && !timer && !hero.dataset.picked) timer = setInterval(() => show((current + 1) % plates.length), 5000); };

  picker.addEventListener('click', e => {
    const b = e.target.closest('[data-plate]');
    if (!b) return;
    hero.dataset.picked = '1'; // once someone chooses, stop turning by itself
    stop();
    show(+b.dataset.plate);
  });
  hero.addEventListener('mouseenter', stop);
  hero.addEventListener('mouseleave', start);
  hero.addEventListener('focusin', stop);
  hero.addEventListener('focusout', start);
  new IntersectionObserver(([en]) => en.isIntersecting ? start() : stop()).observe(hero);
  show(0);
}

/* ---------- Delivery address ---------- */
function initAddress() {
  const form = document.getElementById('addressForm');
  const input = document.getElementById('addressInput');
  const note = document.getElementById('deliverTo');
  const paint = () => {
    const a = localStorage.getItem(ADDRESS_KEY);
    note.hidden = !a;
    note.innerHTML = a ? `${icon('pin')} Delivering to <b>${escapeHTML(a)}</b>` : '';
  };
  input.value = localStorage.getItem(ADDRESS_KEY) || '';
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = input.value.trim();
    if (v) localStorage.setItem(ADDRESS_KEY, v); else localStorage.removeItem(ADDRESS_KEY);
    paint();
    document.getElementById('restaurants').scrollIntoView();
  });
  paint();
}

/* ---------- Kitchens ---------- */
function kitchenCard(r, wide) {
  return `
    <a class="kitchen${wide ? ' wide' : ''}" href="order.html?restaurant=${r.slug}">
      <span class="kitchen-photo"><img src="${r.cover}" alt="" loading="lazy"><span class="time">${icon('clock')} ${r.deliveryTime}</span></span>
      <span class="kitchen-row"><strong>${r.name}</strong><span class="score">${icon('star')} ${r.rating.toFixed(1)}</span></span>
      <span class="kitchen-info">${r.cuisine} · ${r.address.split(',')[0]}</span>
    </a>`;
}

function dishMini(r, d) {
  return `
    <article class="kitchen mini">
      <span class="kitchen-photo"><img src="${d.image}" alt="" loading="lazy"></span>
      <span class="kitchen-row"><strong>${d.name}</strong></span>
      <span class="kitchen-info">${money(d.price)}</span>
      <button type="button" class="add" data-slug="${r.slug}" data-add="${d.id}" aria-label="Add ${d.name} to your order">${icon('plus')}</button>
    </article>`;
}

function renderKitchens(cuisine) {
  const list = cuisine === 'All' ? RESTAURANTS : RESTAURANTS.filter(r => r.cuisine === cuisine);
  const grid = document.getElementById('restaurantGrid');
  if (cuisine === 'All') grid.innerHTML = list.map((r, i) => kitchenCard(r, i === 0 || i === list.length - 1)).join('');
  else {
    grid.innerHTML = list.map(r => kitchenCard(r, true)).join('');
    // One kitchen on its own: show two of its best dishes beside it
    if (list.length === 1) grid.innerHTML += [...list[0].menu].sort((a, b) => b.rating - a.rating).slice(0, 2).map(d => dishMini(list[0], d)).join('');
  }
  document.getElementById('kitchenCount').textContent = `${list.length} kitchen${list.length === 1 ? '' : 's'}`;
}

function initCuisines() {
  const wrap = document.getElementById('cuisineFilters');
  const cuisines = ['All', ...new Set(RESTAURANTS.map(r => r.cuisine))];
  wrap.innerHTML = cuisines.map((c, i) =>
    `<button type="button" aria-pressed="${i === 0}" data-cuisine="${c}"><img src="assets/images/${CUISINE_PHOTOS[c]}.jpg" alt="" loading="lazy"><span>${c.split(' & ')[0]}</span></button>`).join('');
  const pick = c => {
    wrap.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cuisine === c));
    renderKitchens(c);
  };
  wrap.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(b.dataset.cuisine); });
  document.getElementById('footerCuisines').innerHTML = cuisines.slice(1).map(c => `<li><a href="#restaurants" data-go="${c}">${c}</a></li>`).join('');
  document.querySelectorAll('[data-go]').forEach(a => a.addEventListener('click', () => pick(a.dataset.go)));
  pick('All');
}

/* ---------- Popular dishes and kitchen of the week ---------- */
function initPopular() {
  const rail = document.getElementById('popularRail');
  rail.innerHTML = POPULAR.map(p => {
    const d = getDish(p.slug, p.dish), r = getRestaurant(p.slug);
    return `
    <article class="pop${p.dark ? ' dark' : ''}${p.tall ? ' tall' : ''}" style="--pb:${p.bg}">
      <img src="assets/images/cut/${p.cut}.webp" alt="" loading="lazy">
      <div class="pop-body">
        <h3><a href="order.html?restaurant=${r.slug}">${d.name}</a></h3>
        <p>${r.name}</p>
        <strong>${money(d.price)}</strong>
        <button type="button" class="add" data-slug="${r.slug}" data-add="${d.id}" aria-label="Add ${d.name} to your order">${icon('plus')}</button>
      </div>
    </article>`;
  }).join('');
  document.querySelectorAll('[data-rail]').forEach(b => b.addEventListener('click', () =>
    rail.scrollBy({ left: +b.dataset.rail * (rail.firstElementChild.offsetWidth + 24) * 2, behavior: 'smooth' })));

  const jade = getRestaurant('jade-wok');
  document.getElementById('weekMenu').innerHTML = ['chow-mein', 'pork-dumplings', 'kung-pao-chicken'].map(id => {
    const d = getDish('jade-wok', id);
    return `<li><img src="${d.image}" alt="" loading="lazy"><span><strong>${d.name}</strong>${money(d.price)}</span><button type="button" class="add" data-slug="${jade.slug}" data-add="${id}" aria-label="Add ${d.name} to your order">${icon('plus')}</button></li>`;
  }).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  initHero();
  initAddress();
  initCuisines();
  initPopular();
  document.addEventListener('click', async e => {
    const btn = e.target.closest('[data-add]');
    if (!btn) return;
    const { slug, add } = btn.dataset;
    if (await addToCart(slug, add)) {
      flashAdded(btn);
      showToast(`${getDish(slug, add).name} added to your order`);
    }
  });
});
