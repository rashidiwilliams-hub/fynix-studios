/* Packages page: the bar of package names follows the scroll */
(() => {
  const bar = document.getElementById('pk-sticky'), inner = bar.firstElementChild, links = [...inner.querySelectorAll('a')];
  const packs = links.map((a) => document.querySelector(a.getAttribute('href'))); let now = -2;
  const sync = () => {
    const line = innerHeight * .4, i = packs.findIndex((p) => { const r = p.getBoundingClientRect(); return r.top <= line && r.bottom > line; });
    if (i === now) return; now = i;
    links.forEach((a, k) => { if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    const a = links[i]; if (a) inner.scrollTo({ left: a.offsetLeft - (inner.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' });
  };
  addEventListener('scroll', sync, { passive: true }); addEventListener('resize', sync); sync();
})();
