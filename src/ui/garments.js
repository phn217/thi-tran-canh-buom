// Hình vẽ nhỏ của từng món đồ mặc, dùng trong tủ đồ và ở cửa hàng. Món đội đầu, đeo mắt, quàng cổ thì vẽ luôn lên mặt bạn.
import { portrait } from './face.js';

const EDGE = 'stroke="rgba(18,53,50,.28)" stroke-width="1.2" stroke-linejoin="round"';
const p = (d, fill, more = EDGE) => `<path d="${d}" fill="${fill}" ${more}/>`;
const thin = (d, c = 'rgba(18,53,50,.32)', w = 1.4) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const dots = (list, r, colors) =>
  list.map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${colors[k % colors.length]}"/>`).join('');
const STAR = 'M36 28l3 7.6 8.2.5-6.3 5.2 2.1 7.9-7-4.4-7 4.4 2.1-7.9-6.3-5.2 8.2-.5z';

/* ---------- Áo ---------- */
const SHORT_SLEEVE = 'M27 13c3 5 15 5 18 0l14 7-5 14-6-3v29H24V31l-6 3-5-14z',
  LONG_SLEEVE = 'M27 13c3 5 15 5 18 0l11 5 9 34-8 3-9-23v28H24V32l-9 23-8-3 9-34z';
const ON_SHIRT = {
  soc: c => thin('M24.6 34h22.8M24.6 42h22.8M24.6 50h22.8', c, 3.6),
  sao: () => p(STAR, '#ffd93b', ''),
  bong: () =>
    dots(
      [
        [29, 27],
        [42, 25],
        [35, 34],
        [28, 42],
        [44, 40],
        [36, 49],
        [28, 55],
        [44, 54],
        [17, 25],
        [55, 25],
      ],
      2.1,
      ['#fffaf0', '#d8377a', '#f2c14e'],
    ),
  somi: () =>
    p('M27 13l9 8-6 6-6-10zM45 13l-9 8 6 6 6-10z', '#fff') +
    thin('M36 22v38') +
    dots(
      [
        [38, 31],
        [38, 40],
        [38, 49],
      ],
      1.1,
      ['#8fa19d'],
    ),
  baba: () =>
    p('M30 13.5l6 9 6-9c-3 2.6-9 2.6-12 0z', '#f3e3d2') +
    thin('M36 22v38M24 48l-2.5 12M48 48l2.5 12') +
    dots(
      [
        [36, 29],
        [36, 37],
        [36, 45],
        [36, 53],
      ],
      1.4,
      ['#efece0'],
    ),
  trum: (c, L) => p('M25 16c-2-11 24-11 22 0-4 7-18 7-22 0z', L.ao) + thin('M29 47h14l3 9H26zM33 21v9M39 21v9'),
};
const shirt = L =>
  p(L.tay ? LONG_SLEEVE : SHORT_SLEEVE, L.ao) +
  Object.keys(ON_SHIRT)
    .filter(k => L[k])
    .map(k => ON_SHIRT[k](L[k], L))
    .join('');
const jacket = c =>
  p('M27 13l-11 5-9 34 8 3 9-23v29h10.5V24z', c) +
  p('M45 13l11 5 9 34-8 3-9-23v29H37.5V24z', c) +
  thin('M27 13l-3 10 6 5 4.5 9M45 13l3 10-6 5-4.5 9');
const poncho = c =>
  p('M25 17c-3-13 25-13 22 0z', c) +
  p('M25 16c5 5 17 5 22 0 8 10 13 24 15 38-15 7-37 7-52 0 2-14 7-28 15-38z', c) +
  thin('M36 21v37') +
  dots(
    [
      [39, 29],
      [39, 38],
      [39, 47],
    ],
    1.4,
    ['#fffdf2'],
  );

/* ---------- Quần, váy ---------- */
const TROUSERS = 'M22 11h28l4 50H40.5L36 30l-4.5 31H18z';
const trousers = c => p(TROUSERS, c) + thin('M22 17h28M36 17v9');
const shorts = c => p('M21 15h30l6 29H39.5L36 32l-3.5 12H15z', c) + thin('M20.5 21h31M36 21v8');
const skirt = L =>
  p('M26 13h20l13 41c-14 7-32 7-46 0z', L.vay) +
  thin('M25 18h22M31 24l-5 31M41 24l5 31') +
  (L.bi
    ? dots(
        [
          [31, 27],
          [41, 26],
          [36, 34],
          [26, 40],
          [45, 39],
          [33, 46],
          [42, 49],
          [22, 50],
          [51, 50],
        ],
        2.2,
        ['#fff8e8'],
      )
    : '');
const overalls = c =>
  p('M26 9h5v12h10V9h5l2 17 6 36H40.5L36 38l-4.5 24H18l6-36z', c) +
  thin('M31 24h10v7H31zM24 32h24') +
  dots(
    [
      [28.5, 20],
      [43.5, 20],
    ],
    1.7,
    ['#f2c14e'],
  );

/* ---------- Nguyên bộ ---------- */
const longDress = L =>
  p('M28 42h7v20h-8zM37 42h7l1 20h-8z', L.quan) +
  p('M31 9h10v5l9 4 9 25-6 2.5-7-14 4 27c-9 3-19 3-28 0l4-27-7 14L13 43l9-25 9-4z', L.ao) +
  thin('M31 14c3 1.6 7 1.6 10 0M37 15l8 13M28 34l-2 24M44 34l2 24');
const frock = L =>
  p('M28 11c2 5 14 5 16 0l9 4-3 9-5-2-1 9 14 27c-13 6-31 6-44 0l14-27-1-9-5 2-3-9z', L.ao) +
  thin('M28 31h16') +
  (L.bi
    ? dots(
        [
          [33, 25],
          [40, 23],
          [31, 39],
          [41, 38],
          [36, 46],
          [26, 51],
          [45, 50],
          [35, 55],
        ],
        2,
        ['#fff8e8'],
      )
    : '');
const half = (inner, dx, dy, k) => `<g transform="translate(${dx} ${dy}) scale(${k})">${inner}</g>`;
const pair = L => half(trousers(L.quan), 28, 22, 0.62) + half(shirt(L), 0, 2, 0.72);
const suit = L => p('M27 13c3 5 15 5 18 0l3 20v27H24V33z', L.ao) + p('M34.5 21h3l2 22-3.5 5-3.5-5z', L.cavat) + jacket(L.khoac);

/* ---------- Đeo lưng, đeo vai ---------- */
const WING_UP = 'M35 34C32 14 17 6 7 10-1 15 5 33 21 38c6 2 11 1 14-4z',
  WING_LOW = 'M35 37c-7 0-19 1-22 8-3 8 5 17 12 15 6-2 9-12 10-23z';
const flip = d => `<g transform="translate(72 0) scale(-1 1)">${d}</g>`;
const BACKS = {
  canh: c => {
    const side =
      p(WING_UP, c, 'stroke="#2b2226" stroke-width="3" stroke-linejoin="round"') +
      p(WING_LOW, c, 'stroke="#2b2226" stroke-width="3" stroke-linejoin="round"') +
      thin('M28 30c-4-7-9-11-14-12M28 43c-4 1-7 4-8 8', '#fff3d0', 3);
    return side + flip(side) + p('M34.5 28h3v26h-3z', '#2b2226', '');
  },
  balo: c =>
    p('M29 12c0-6 14-6 14 0', 'none', 'stroke="rgba(18,53,50,.5)" stroke-width="3"') +
    p('M18 26c0-19 36-19 36 0v32H18z', c) +
    p('M23 39h26v19H23z', 'rgba(255,255,255,.28)') +
    thin('M23 45h26M36 42v6'),
  tui: c =>
    thin('M20 32C20 4 52 4 52 32', '#b9a77e', 3.4) +
    p('M15 30h42l-3 30H18z', c) +
    p('M15 30h42l-2 14H17z', 'rgba(18,53,50,.12)') +
    dots([[36, 44]], 2.4, ['#c2452d']),
  gui: () =>
    thin('M20 18C8 26 10 46 20 52M52 18c12 8 10 28 0 34', '#8a6a48', 3.4) +
    p('M16 14h40l-6 46H22z', '#cfa66c') +
    thin('M17.5 24h37M19 34h34M20.5 44h31M21.5 53h29M27 16l3 43M36 16v43M45 16l-3 43', '#a87f48', 1.8) +
    p('M14 11h44v6H14z', '#a87f48'),
};

const svg = body => `<svg viewBox="0 0 72 72" aria-hidden="true">${body}</svg>`;
/* o: một món trong data/clothes.js. L: vẻ ngoài của bạn, để vẽ những món nằm trên mặt */
export function garment(o, L) {
  const m = o.mac;
  if (['non', 'kinh', 'co'].includes(o.cho)) return portrait({ ...L, ...m }, { vui: 0.6 });
  if (o.cho === 'lung') {
    const k = Object.keys(m)[0];
    return svg(BACKS[k](m[k]));
  }
  if (m.mua) return svg(poncho(m.mua));
  if (o.cho === 'khoac') return svg(p('M27 13c3 5 15 5 18 0l3 20v27H24V33z', '#fbfaf5') + jacket(m.khoac));
  if (o.cho === 'bo') return svg(m.dai ? longDress(m) : m.khoac ? suit(m) : m.vay ? frock(m) : pair(m));
  if (o.cho === 'quan') return svg(m.yem ? overalls(m.yem) : m.vay ? skirt(m) : m.coc ? shorts(m.quan) : trousers(m.quan));
  return svg(shirt(m));
}
