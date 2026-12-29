// A small scale model for every job, drawn in code: boxes, cylinders and flat shapes seen from one corner.
// Pieces are listed from the back of the scene to the front. x runs down to the right, y down to the left, z up.
const mixHex = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const side = (c) => mixHex(c, '#23281f', .17);
const TONES = { main: '#0a9fd2', act: '#f0623f' }; // the logo's blue is Flowspace, coral means a job is losing money
const WHITE = '#ffffff', DARK = '#2b2f2b', WOOD = '#e8cf9c', GLASS = '#c3e6e6', LEAF = '#5c9a2c', CARD = '#d9b27a', GREY = '#a3a9a1', FLOOR = '#f3f4f0', LIGHT = '#fff1c2', PANEL = '#2f3a45';

function model(draw, accent) {
  let out = '', x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, n = 0; const uid = 'm' + (++model.n);
  const at = (x, y, z) => { const p = [(x - y) * .866, (x + y) * .5 - z]; x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); return p; };
  const top = (c) => mixHex(c, '#ffffff', .3);
  const poly = (pts, c, o) => { out += `<path d="M${pts.map((p) => at(...p).map((v) => v.toFixed(1)).join(' ')).join('L')}Z" fill="${c}"${o ? ` opacity="${o}"` : ''}/>`; };
  const L = (x, z, w, h, Y, c, o) => poly([[x, Y, z], [x + w, Y, z], [x + w, Y, z + h], [x, Y, z + h]], c, o);
  const R = (y, z, d, h, X, c, o) => poly([[X, y, z], [X, y + d, z], [X, y + d, z + h], [X, y, z + h]], c, o);
  const T = (x, y, w, d, z, c, o) => poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], c, o);
  const box = (x, y, z, w, d, h, c, o) => { L(x, z, w, h, y + d, c, o); R(y, z, d, h, x + w, side(c), o); T(x, y, w, d, z + h, top(c), o); };
  const cyl = (x, y, z, r, h, c, r2 = r, o = 1) => {
    const [cx, cy] = at(x, y, z), ty = cy - h, a = r * 1.2247, b = r * .7071, a2 = r2 * 1.2247, b2 = r2 * .7071, g = uid + (++n);
    at(x + r, y - r, z); at(x - r, y + r, z); at(x + r * .7, y + r * .7, z); at(x, y, z + h + b2);
    out += `<g opacity="${o}"><linearGradient id="${g}"><stop stop-color="${top(c)}"/><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="${side(c)}"/></linearGradient><path d="M${cx - a} ${cy}A${a} ${b} 0 0 0 ${cx + a} ${cy}L${cx + a2} ${ty}A${a2} ${b2} 0 0 1 ${cx - a2} ${ty}Z" fill="url(#${g})"/><ellipse cx="${cx}" cy="${ty}" rx="${a2}" ry="${b2}" fill="${top(c)}"/></g>`;
  };
  const ball = (x, y, z, r, c) => {
    const [cx, cy] = at(x, y, z), g = uid + (++n); x0 = Math.min(x0, cx - r); x1 = Math.max(x1, cx + r); y0 = Math.min(y0, cy - r);
    out += `<radialGradient id="${g}" cx=".35" cy=".28" r=".85"><stop stop-color="${top(c)}"/><stop offset="1" stop-color="${side(c)}"/></radialGradient><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${g})"/>`;
  };
  const slab = (w, d, c = FLOOR) => { box(0, 0, -7, w, d, 7, WHITE); T(5, 5, w - 10, d - 10, 0, c); };
  const tree = (x, y, s = 1) => { cyl(x, y, 0, 1.6 * s, 9 * s, WOOD); ball(x, y, 17 * s, 10 * s, LEAF); ball(x + 3 * s, y + 3 * s, 12 * s, 7 * s, LEAF); };
  const plant = (x, y) => { cyl(x, y, 0, 3.5, 7, WHITE, 4.5); ball(x, y, 13, 7, LEAF); };
  const windows = (f, from, to, step, z, w, h, plane, c = GLASS) => { for (let i = from; i < to; i += step) f(i, z, w, h, plane, c); };
  const room = (w, d, h, back, left) => { slab(w, d); box(0, 0, 0, w, 4, h, back); box(0, 4, 0, 4, d - 4, h, left); };
  const awning = (x, w, y, z, c) => { const k = 9, s = w / k; for (let i = 0; i < k; i++) { const q = i % 2 ? WHITE : c; poly([[x + i * s, y, z], [x + (i + 1) * s, y, z], [x + (i + 1) * s, y + 17, z - 11], [x + i * s, y + 17, z - 11]], top(q)); L(x + i * s, z - 16, s, 5, y + 17, q); } };
  const desk = (x, y) => { box(x + 1, y + 1, 0, 2, 13, 14, GREY); box(x + 27, y + 1, 0, 2, 13, 14, GREY); box(x, y, 14, 30, 15, 2.4, WOOD); box(x + 8, y + 3, 19, 15, 1.4, 10, DARK); L(x + 9, 20, 13, 8, y + 4.4, GLASS); cyl(x + 15, y + 23, 0, 1.2, 8, GREY); cyl(x + 15, y + 23, 8, 5, 2.4, accent); };
  draw({ poly, L, R, T, box, cyl, ball, slab, tree, plant, windows, room, awning, desk, top, A: accent });
  const p = 2;
  return `<svg class="art" viewBox="${(x0 - p).toFixed(1)} ${(y0 - p).toFixed(1)} ${(x1 - x0 + 2 * p).toFixed(1)} ${(y1 - y0 + 2 * p).toFixed(1)}" aria-hidden="true">${out}</svg>`;
}
model.n = 0;

const MODELS = {
  office({ room, windows, L, R, box, T, desk, plant, A }) {
    room(150, 124, 58, WHITE, A);
    windows(L, 14, 130, 33, 18, 25, 28, 4); windows(R, 62, 116, 27, 18, 20, 28, 4, GLASS);
    T(10, 10, 58, 46, .1, FLOOR); box(22, 24, 9, 32, 18, 2.4, WOOD); box(36, 30, 0, 4, 6, 9, GREY);
    box(68, 6, 0, 1.6, 50, 40, GLASS, .5); box(6, 56, 0, 62, 1.6, 40, GLASS, .5);
    desk(84, 16); desk(84, 60); desk(28, 74); plant(138, 14); plant(14, 112); plant(136, 112);
  },
  solar({ slab, box, L, R, windows, poly, T, tree, A }) {
    slab(160, 128, FLOOR); tree(14, 16, 1.1); tree(148, 14, .9);
    box(26, 18, 0, 108, 78, 44, WHITE); box(23, 15, 44, 114, 84, 5, A);
    windows(L, 34, 72, 19, 14, 14, 20, 96); L(78, 0, 18, 32, 96, DARK); L(80, 2, 14, 28, 96, GLASS); windows(L, 102, 126, 14, 14, 11, 20, 96); windows(R, 28, 90, 22, 14, 15, 20, 134, side(GLASS));
    box(74, 96, 34, 26, 12, 3, A);
    for (const y of [22, 58]) for (let c = 0; c < 3; c++) {
      const x = 30 + c * 34, w = 31, P = (u, v) => [x + w * u, y + 26 * v, 70 - 17 * v];
      if (c === 2) poly([[x + w, y, 49], [x + w, y + 26, 49], P(1, 1), P(1, 0)], GREY);
      poly([P(0, 0), P(1, 0), P(1, 1), P(0, 1)], WHITE);
      for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) { const a = .04 + i * .235, b = .05 + k * .31; poly([P(a, b), P(a + .21, b), P(a + .21, b + .28), P(a, b + .28)], (i + k) % 3 ? PANEL : mixHex(PANEL, '#ffffff', .14)); }
    }
    T(80, 98, 14, 26, .1, WHITE); tree(20, 114, .8); tree(140, 112, 1);
  },
  lab({ room, windows, L, R, box, cyl, T, A }) {
    room(150, 116, 60, WHITE, A);
    windows(L, 78, 140, 33, 20, 26, 28, 4); box(12, 4, 32, 54, 10, 22, WHITE); L(14, 34, 24, 18, 14, GLASS); L(40, 34, 24, 18, 14, GLASS);
    box(10, 4, 0, 132, 18, 20, WHITE); for (let i = 0; i < 6; i++) { L(13 + i * 21.500, 2, 19, 15, 22, FLOOR); L(20 + i * 21.500, 13, 6, 1.500, 22, DARK); } box(8, 4, 20, 136, 20, 3, DARK);
    cyl(28, 14, 23, 4, 11, GLASS, 4, .85); cyl(42, 14, 23, 5, 7, A, 5); cyl(100, 14, 23, 2, 14, GREY); cyl(120, 14, 23, 4, 9, A);
    for (const y of [58]) {
      box(36, y, 0, 92, 32, 20, WHITE); windows(L, 40, 124, 22, 3, 19, 14, y + 32, FLOOR); R(y + 4, 3, 24, 14, 128, A); box(33, y - 3, 20, 98, 38, 3.500, DARK);
      cyl(56, y + 14, 23.500, 13, 9, A, 9.500); cyl(56, y + 14, 32.500, 9.500, 10, GLASS, 4, .75); cyl(56, y + 14, 42.500, 4, 11, GLASS, 4, .8);
      cyl(86, y + 10, 23.500, 6, 17, GLASS, 6, .7); cyl(86, y + 10, 23.500, 6, 8, A); cyl(106, y + 20, 23.500, 7, 13, GLASS, 7, .7); cyl(106, y + 20, 23.500, 7, 6, A);
    }
    for (const x of [56, 86, 114]) { cyl(x, 104, 0, 1.500, 13, GREY); cyl(x, 104, 13, 6, 3, A); }
  },
  cafe({ slab, box, L, R, awning, cyl, tree, windows, plant, A }) {
    slab(156, 132, FLOOR); tree(146, 16, .9);
    box(18, 14, 0, 112, 62, 64, WHITE); box(15, 11, 64, 118, 68, 5, A); box(30, 22, 69, 22, 18, 9, GREY); cyl(108, 34, 69, 5, 14, GREY);
    L(24, 8, 62, 34, 76, DARK); L(26, 10, 28, 30, 76, LIGHT); L(56, 10, 28, 30, 76, LIGHT); L(94, 0, 26, 42, 76, DARK); L(97, 3, 20, 36, 76, GLASS); windows(R, 22, 70, 25, 14, 18, 28, 130, side(GLASS));
    L(50, 53, 48, 9, 76, DARK); L(56, 56, 36, 3, 76, WHITE); awning(18, 112, 76, 50, A);
    for (const [x, y] of [[36, 112], [78, 116]]) { cyl(x - 14, y - 4, 0, 5, 9, A); cyl(x, y, 0, 1.500, 14, GREY); cyl(x, y, 14, 10, 2, WHITE); cyl(x + 2, y, 16, 2.500, 4, DARK); cyl(x + 14, y + 4, 0, 5, 9, A); }
    plant(124, 92); plant(140, 92);
  },
  safety({ room, box, L, R, T, cyl, windows, A }) {
    room(158, 124, 70, WHITE, GREY); L(62, 0, 40, 46, 4, A); for (let i = 1; i < 6; i++) L(62, i * 8, 40, 1, 4, '#ffffff', .6);
    const rack = (x, y, w) => { for (const z of [0, 24, 48]) { if (z) box(x, y, z - 2, w, 20, 2.500, A); for (let i = 0; i < Math.floor(w / 17); i++) if ((i + z / 24 + x) % 4 !== 3) box(x + 3 + i * 17, y + 3, z + .500, 13, 14, [15, 12, 17][(i + z / 24) % 3], (i + z) % 5 ? CARD : WHITE); } for (const i of [x, x + w]) box(i, y + 19, 0, 2.500, 2.500, 68, DARK); };
    rack(8, 8, 52); rack(106, 8, 44);
    T(8, 64, 142, 2.500, .1, A); T(8, 84, 142, 2.500, .1, A);
    box(20, 94, 0, 26, 20, 3, WOOD); box(22, 96, 3, 11, 16, 12, CARD); box(34, 96, 3, 11, 16, 17, CARD);
    for (const x of [78, 100, 122]) { box(x - 6, 98, 0, 12, 12, 1.500, A); cyl(x, 104, 1.500, 4.500, 7, A, 3); cyl(x, 104, 8.500, 3, 4, WHITE, 2.200); cyl(x, 104, 12.500, 2.200, 4, A, 1); }
  },
  signs({ slab, box, L, R, T, windows, tree, plant, cyl, A }) {
    slab(156, 122, FLOOR); tree(14, 14, 1);
    box(28, 14, 0, 104, 64, 46, DARK); box(25, 11, 46, 110, 70, 4, WHITE); windows(R, 22, 74, 18, 10, 14, 26, 132, side(GLASS));
    windows(L, 34, 74, 20, 8, 17, 30, 78); L(80, 0, 40, 38, 78, WHITE); L(83, 2, 16, 34, 78, GLASS); L(101, 2, 16, 34, 78, GLASS);
    box(44, 66, 50, 4, 4, 8, GREY); box(108, 66, 50, 4, 4, 8, GREY); box(32, 64, 56, 96, 8, 36, A);
    L(62, 72, 36, 4, 72, DARK); for (const [x, h] of [[52, 12], [57, 20], [97, 20], [102, 12]]) L(x, 74 - h / 2, 4, h, 72, DARK);
    T(80, 80, 40, 38, .1, WHITE); box(36, 98, 0, 20, 4, 24, A); L(40, 14, 12, 3, 102, DARK); L(40, 8, 8, 3, 102, DARK); plant(72, 92); plant(130, 92);
  },
  chair({ room, box, L, R, T, cyl, plant, windows, A }) {
    room(146, 118, 58, A, WHITE); L(56, 34, 34, 12, 4, WHITE); windows(R, 16, 100, 34, 18, 24, 26, 4);
    box(34, 28, 0, 78, 16, 24, WHITE); L(34, 3, 78, 9, 44, A); box(31, 25, 24, 84, 22, 3, WOOD); box(52, 30, 27, 14, 1.500, 10, DARK); cyl(98, 36, 27, 3, 5, WHITE, 4);
    T(24, 66, 98, 44, .1, WHITE); for (const x of [30, 78]) { box(x, 72, 0, 36, 6, 20, A); box(x, 78, 0, 36, 16, 9, A); box(x + 2, 78, 9, 15, 15, 3, WHITE); box(x + 19, 78, 9, 15, 15, 3, WHITE); }
    cyl(70, 104, 0, 7, 8, WOOD); plant(134, 14); plant(12, 108);
  },
  bolt({ slab, box, L, R, T, poly, windows, cyl, tree, top, A }) {
    slab(160, 124, FLOOR); cyl(24, 24, 0, 7, 72, WHITE, 5); cyl(44, 22, 0, 6, 58, WHITE, 4.500);
    box(34, 28, 0, 106, 62, 38, WHITE);
    for (let i = 0; i < 3; i++) { const x = 34 + i * 35.300; poly([[x, 28, 38], [x + 35.300, 28, 60], [x + 35.300, 90, 60], [x, 90, 38]], top(A)); poly([[x, 90, 38], [x + 35.300, 90, 38], [x + 35.300, 90, 60]], WHITE); poly([[x + 35.300, 28, 38], [x + 35.300, 90, 38], [x + 35.300, 90, 60], [x + 35.300, 28, 60]], i === 2 ? side(GLASS) : side(A)); }
    windows(L, 40, 84, 15, 14, 11, 14, 90); L(94, 0, 36, 30, 90, DARK); for (let i = 1; i < 5; i++) L(94, i * 6, 36, 1, 90, GREY); windows(R, 36, 84, 17, 14, 12, 14, 140, side(GLASS));
    box(50, 104, 0, 16, 10, 24, A); poly([[60, 114, 21], [54, 114, 11], [58, 114, 11], [56, 114, 4], [63, 114, 13], [59, 114, 13]], DARK); tree(20, 108, .8); tree(148, 110, .9);
  },
  book({ slab, box, L, R, awning, tree, plant, windows, A }) {
    slab(150, 118, FLOOR); tree(138, 14, 1);
    box(20, 14, 0, 104, 60, 72, WHITE); box(17, 11, 72, 110, 66, 5, A); windows(L, 28, 112, 30, 56, 18, 12, 74); windows(R, 24, 66, 24, 14, 16, 28, 124, side(GLASS));
    L(26, 6, 60, 36, 74, DARK); L(28, 8, 56, 32, 74, LIGHT); for (const z of [10, 22]) for (let i = 0; i < 9; i++) L(31 + i * 5.700, z, 4, 7 + (i * 3 + z) % 4, 74, [A, A, A, DARK, A][(i + z) % 5]);
    L(94, 0, 24, 42, 74, DARK); L(97, 3, 18, 36, 74, GLASS); awning(20, 104, 74, 50, A); box(34, 98, 0, 26, 12, 9, WOOD); for (let i = 0; i < 4; i++) box(36 + i * 6, 100, 9, 4, 8, 7 + i % 2 * 2, [A, A, A, WHITE][i]); plant(130, 90);
  },
  bulb({ slab, box, L, R, T, tree, cyl, windows, A }) {
    slab(140, 124, FLOOR); tree(14, 18, 1);
    box(34, 16, 0, 74, 56, 112, WHITE); box(31, 13, 112, 80, 62, 5, DARK); for (let z = 38; z < 108; z += 18) { windows(L, 41, 104, 16.500, z, 11, 11, 72, (z / 18 | 0) % 2 ? A : LIGHT); windows(R, 22, 68, 16.500, z, 11, 11, 108, side(LIGHT)); }
    L(42, 0, 58, 28, 72, DARK); L(45, 2, 16, 24, 72, LIGHT); L(63, 2, 16, 24, 72, LIGHT); L(81, 2, 16, 24, 72, LIGHT); box(38, 72, 29, 66, 18, 4, A); cyl(42, 87, 0, 1.500, 29, GREY); cyl(100, 87, 0, 1.500, 29, GREY); T(56, 76, 30, 44, .1, A); tree(22, 106, .8); tree(122, 100, .9);
  },
  oven({ room, box, L, R, T, cyl, windows, A }) {
    room(146, 112, 74, FLOOR, WHITE);
    for (const x of [18, 82]) { cyl(x + 23, 18, 62, 7, 24, GREY); box(x, 6, 48, 46, 28, 14, GREY); box(x, 6, 0, 46, 28, 38, DARK); L(x + 5, 6, 36, 20, 34, LIGHT); L(x + 8, 9, 30, 6, 34, A); L(x + 5, 30, 36, 2, 34, GREY); }
    box(30, 66, 0, 88, 26, 20, WHITE); L(30, 3, 88, 8, 92, A); box(27, 63, 20, 94, 32, 3, WOOD); for (let i = 0; i < 4; i++) cyl(42 + i * 20, 79, 23, 7, 5, WOOD, 5);
  },
  wave({ slab, box, tree, T, cyl, A }) {
    slab(146, 116, FLOOR); box(20, 14, 0, 104, 84, 4, GREY);
    for (const z of [4, 40]) { for (const [x, y] of [[24, 18], [116, 18], [24, 90], [70, 90], [116, 90]]) box(x, y, z, 5, 5, 34, z > 4 && y > 50 ? A : DARK); box(20, 14, z + 32, 104, 84, 4, z > 4 ? A : WHITE); }
    box(8, 102, 0, 22, 9, 5, WOOD); tree(136, 104, .7);
  }
};
const art = (k, tone) => model(MODELS[k] || MODELS.wave, TONES[tone] || TONES.main);

const LOOK = { dental: 'chair', energy: 'bolt', books: 'book' };
// Every job is blue. One that is losing money turns coral, wherever it appears
const toneOf = (j) => money(j).profit < 0 ? 'act' : 'main';
const jobArt = (j) => art(j.art || LOOK[j.id] || j.id, toneOf(j));
