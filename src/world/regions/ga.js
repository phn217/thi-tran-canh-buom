// Ga Cũ: đường ray chạy dọc, nhà ga tường vàng, đoàn tàu nằm ga, quảng trường, khu tập thể, ruộng mía.
import * as THREE from 'three';
import { make } from '../build.js';
import { ARCH, E } from './kit/shapes.js';

const HALL = { u: -3.3, v: -8.6, w: 2, l: 8.4 }; // nhà ga
const RAIL = -7; // đoàn tàu và đường ray chính

export function buildGa(K) {
  K.slab();
  tracks(K);
  station(K);
  platform(K);
  train(K);
  waterTower(K);
  square(K);
  flats(K);
  laundry(K);
  sugarCane(K);
  for (const v of [-18, -5.2, 5, 12, 18.6]) K.lamp(1.4, v, -1, 0);
}

function tracks(K) {
  const { S } = K;
  K.rail(-E, E, RAIL);
  K.rail(-19, 11, RAIL - 2.6);
  K.road('x', -5.7, E);
  K.dirt('x', -E, -10.9, 0, 1.8);
  K.road('z', -E, -0.95);
  K.road('z', 0.95, E);
  /* Chỗ băng qua đường ray */
  K.at(-8.3, 0, 0, 0, false);
  S.box(5.2, 0.1, 2.2, '#8f8a80', 0, 0.09, 0);
  for (const u of [-1.8, -0.8, 0.8, 1.8]) S.box(0.07, 0.03, 2.2, '#c3c7c6', u, 0.18, 0);
  K.floor(-10.9, -5.7, -1.1, 1.1, 0.19, 'nhua');
  K.trail(
    [
      [-10, 0],
      [-8.3, 0],
      [-6.6, 0],
    ],
    1,
  );
  /* Chắn tàu, đang giơ lên */
  for (const [u, v, s] of [
    [-5.3, 1.45, -1],
    [-11.2, -1.45, 1],
  ]) {
    K.at(u, v);
    S.box(0.24, 0.7, 0.24, '#e8ecea', 0, 0, 0);
    for (let k = 0; k < 9; k++)
      S.box(0.09, 0.09, 0.3, k % 2 ? '#fbfdfc' : '#c2452d', 0, 0.72 + k * 0.27, s * (0.1 + k * 0.05), 0);
    K.post(u, v, 0.14);
  }
  /* Chòi gác */
  K.at(-4.9, 2.8);
  S.box(1, 1.1, 1, '#f0c65a', 0, 0, 0);
  S.gable(1.3, 0.4, 1.3, '#b4452e', 0, 1.1, 0);
  K.block(-5.4, -4.4, 2.3, 3.3, 1.5);
}

/* Tường vàng, mái ngói, hai mặt đồng hồ */
function station(K) {
  const { S, G } = K,
    { u, v, w, l } = HALL;
  K.at(u, v);
  K.glass(u, v);
  S.box(w, 1.7, l, '#eec25e', 0, 0, 0);
  S.box(w + 0.03, 0.22, l + 0.03, '#a34d34', 0, 0, 0);
  S.box(w + 0.12, 0.08, l + 0.12, '#f3efe4', 0, 1.66, 0);
  S.gable(w + 0.9, 0.78, l + 0.6, '#b4452e', 0, 1.72, 0);
  S.box(w + 0.35, 2.5, 2, '#f3cd74', 0, 0, 0);
  S.gable(w + 1, 0.7, 2.4, '#9c3b28', 0, 2.5, 0);
  S.box(w + 0.42, 0.08, 2.1, '#f3efe4', 0, 2.44, 0);
  for (const s of [-1, 1]) {
    for (let k = 0; k < 28; k++)
      S.box(1.6, 0.03, 0.035, '#963725', s * 0.72, 2.12, -l / 2 - 0.2 + ((l + 0.4) * (k + 0.5)) / 28, 0, 0, -s * 0.5);
    const face = s * (w / 2 + 0.19);
    S.cyl(0.34, 0.34, 0.06, '#f3efe4', face, 2.02, 0, 18, 0, Math.PI / 2);
    S.cyl(0.29, 0.29, 0.07, '#fbfdfc', face, 2.02, 0, 18, 0, Math.PI / 2);
    S.box(0.09, 0.2, 0.03, '#24302f', face, 2.02, 0);
    S.box(0.09, 0.03, 0.16, '#24302f', face, 2.01, 0.07);
    for (const z of [-3.4, -2.3, 2.3, 3.4]) {
      const x = (s * w) / 2;
      G.box(0.04, 0.72, 0.62, '#8fb0b0', x, 0.52, z);
      S.box(0.06, 0.05, 0.74, '#f3efe4', x, 0.47, z);
      S.box(0.06, 0.05, 0.74, '#f3efe4', x, 1.24, z);
      S.box(0.05, 0.72, 0.03, '#2f6f68', x, 0.52, z);
    }
    for (const z of [-0.55, 0.55]) S.box(0.06, 1.15, 0.62, '#2f6f68', s * (w / 2 + 0.17), 0.06, z);
    K.sign('GA CÁNH BƯỚM', u + s * (w / 2 + 0.2), 1.48, v, (s * Math.PI) / 2, 1.9, 0.34, '#0f5a55', '#fff4d0', 768, 136);
  }
  K.block(u - w / 2, u + w / 2, v - l / 2, v + l / 2, 2.4);
  K.block(u - w / 2 - 0.18, u + w / 2 + 0.18, v - 1, v + 1, 3);
}

/* Sân ga có mái che */
function platform(K) {
  const { S } = K,
    { v } = HALL;
  K.at(-5.05, v);
  S.box(1.5, 0.24, 11.4, '#cfc8b6', 0, 0, 0);
  S.box(0.12, 0.25, 11.4, '#f2c14e', -0.68, 0, 0);
  S.box(1.7, 0.07, 9.6, '#8a9896', -0.05, 1.72, 0, 0, 0, -0.08);
  for (let k = 0; k < 6; k++) {
    S.box(0.07, 1.5, 0.07, '#2f6f68', -0.35, 0.24, -4.4 + k * 1.76);
    K.post(-5.4, v - 4.4 + k * 1.76, 0.05);
  }
  K.floor(-5.8, -4.3, v - 5.7, v + 5.7, 0.34);
  K.cover(-5.95, -4.25, v - 4.8, v + 4.8, 1.7, 1.95);
}

/* Đầu máy hơi nước và hai toa xanh */
function train(K) {
  const { S, G } = K,
    steel = '#2f4a48',
    wheel = '#8c2f1d',
    dark = '#24302f',
    brass = '#c98a3f';
  K.at(RAIL, -14.6, 0, 0.22, false);
  S.box(1.16, 0.2, 3, dark, 0, 0.2, 0);
  S.cyl(0.46, 0.46, 2, steel, 0, 0.86, -0.55, 14, Math.PI / 2);
  S.cyl(0.48, 0.48, 0.12, brass, 0, 0.86, -1.5, 14, Math.PI / 2);
  S.cyl(0.13, 0.17, 0.5, dark, 0, 1.5, -1.15, 10);
  S.ball(0.16, brass, 0, 1.34, -0.35);
  S.box(1.16, 1.15, 1, '#b4452e', 0, 0.4, 0.95);
  S.box(1.4, 0.08, 1.25, dark, 0, 1.55, 0.95);
  for (const s of [-1, 1]) {
    S.box(0.03, 0.36, 0.5, '#8fb0b0', s * 0.585, 1.02, 0.95);
    for (const z of [-1.1, -0.4, 0.3]) S.cyl(0.26, 0.26, 0.08, wheel, s * 0.52, 0.24, z, 14, 0, Math.PI / 2);
    S.cyl(0.18, 0.18, 0.08, wheel, s * 0.52, 0.18, 1.1, 12, 0, Math.PI / 2);
    S.box(0.05, 0.05, 1.5, '#c9c3b2', s * 0.58, 0.26, -0.4);
  }
  for (const z of [-10.9, -6.6]) {
    K.at(RAIL, z, 0, 0.22, false);
    K.glass(RAIL, z, 0, 0.22);
    S.box(1.16, 0.12, 3.9, dark, 0, 0.24, 0);
    S.box(1.2, 0.62, 3.9, '#2f6f5a', 0, 0.36, 0);
    S.box(1.22, 0.1, 3.92, '#f2dfae', 0, 0.92, 0);
    S.box(1.18, 0.46, 3.9, '#2f6f5a', 0, 1, 0);
    S.add(ARCH, '#c9c3b2', 0, 1.44, 0, 0, 0, 0, 0.64, 0.22, 3.98);
    for (const s of [-1, 1]) {
      for (let k = 0; k < 6; k++) G.box(0.03, 0.32, 0.4, '#cfe0da', s * 0.6, 1.05, -1.55 + k * 0.62);
      for (const q of [-1.4, -1, 1, 1.4]) S.cyl(0.17, 0.17, 0.08, dark, s * 0.5, 0.17, q, 12, 0, Math.PI / 2);
    }
  }
  K.block(RAIL - 0.62, RAIL + 0.62, -16.2, -4.6, 1.9);
}

function waterTower(K) {
  const { S } = K;
  K.at(-4.2, 6.6);
  for (const a of [-0.55, 0.55]) for (const b of [-0.55, 0.55]) S.box(0.1, 2.5, 0.1, '#6b4a33', a, 0, b);
  S.cyl(0.95, 0.95, 1.25, '#8a6242', 0, 3.1, 0, 14);
  for (const y of [2.7, 3.1, 3.5]) S.cyl(0.97, 0.97, 0.05, '#4b5654', 0, y, 0, 14);
  S.cone(1.12, 0.55, '#8c3b26', 0, 4, 0, 14);
  K.block(-4.85, -3.55, 5.95, 7.25, 2.6);
}

/* Quảng trường trước ga: đài nước, cây trong bồn, nhà phố bao hai mặt */
function square(K) {
  const { S, T, rnd } = K;
  K.pave(1.9, 13.4, -13.2, -1.9, 0.14);
  for (const [u, v] of [
    [3.6, -4],
    [3.6, -11],
    [7.6, -11.6],
    [11.6, -11],
    [11.8, -4],
  ]) {
    T.round(u, v, 1.2);
    K.at(u, v);
    S.cyl(0.6, 0.62, 0.16, '#cfc9b8', 0, 0.1, 0, 14);
    K.post(u, v, 0.6, 0.3);
  }
  K.at(7.6, -7.4);
  S.cyl(1.5, 1.6, 0.16, '#cfc9b8', 0, 0.1, 0, 20);
  S.cyl(1.3, 1.3, 0.03, '#5aa6ab', 0, 0.19, 0, 20);
  S.cyl(0.22, 0.34, 0.8, '#cfc9b8', 0, 0.5, 0, 10);
  S.cyl(0.6, 0.18, 0.18, '#cfc9b8', 0, 0.95, 0, 14);
  S.cyl(0.52, 0.52, 0.02, '#7dbdb8', 0, 1.05, 0, 14);
  K.post(7.6, -7.4, 1.6, 0.5);
  for (const [u, v, a] of [
    [5.2, -9.8, 0.6],
    [10, -9.8, -0.6],
    [5.2, -5, 2.5],
    [10, -5, -2.5],
  ])
    K.bench(u, v, a);
  for (let k = 0; k < 5; k++) K.bike(2.5, -3 - k * 0.32, Math.PI / 2);
  K.row('x', 2.2, 20.8, 9, -15.6, 0, [2, 2, 3]);
  K.row('z', -12.8, -2.2, 5, 15.8, -Math.PI / 2, [2, 3, 3]);
  K.pave(1.9, 14.9, -15.6, -13.2, 0.14);
  K.pave(13.4, 15.8, -13.2, -1.9, 0.14);
  for (let k = 0; k < 6; k++) T.round(19.8 - rnd(), -12 + k * 2, 0.9 + rnd() * 0.4);
}

/* Khu tập thể: hai dãy nhà thấp, luống rau ở giữa */
/* Dây phơi đồ của cả khu, ngay chỗ giặt */
function laundry(K) {
  const { S } = K,
    long = 4,
    sag = x => 1.02 - 0.07 * (1 - (2 * x) ** 2);
  K.at(7.1, 9.78);
  for (const q of [-1, 1]) {
    S.cyl(0.03, 0.035, 1.1, '#8a5f3c', (q * long) / 2, 0.5, 0, 6);
    S.box(0.04, 0.04, 0.4, '#8a5f3c', (q * long) / 2, 1.0, 0);
    K.post(7.1 + (q * long) / 2, 9.78, 0.05);
  }
  for (let k = 0; k < 8; k++) {
    const x = ((k + 0.5) / 8 - 0.5) * long;
    S.box(long / 8 + 0.01, 0.012, 0.012, '#e3efec', x, sag(x / long) - 0.006, 0, 0, 0, 0);
  }
  const wash = ['#d8377a', '#fbfdfc', '#2f6f68', '#f2c14e', '#fbfdfc', '#b4452e', '#7fc4bc'];
  wash.forEach((c, k) => {
    const x = (k - 3) * 0.53,
      y = sag(x / long);
    if (k % 3 === 1) {
      S.box(0.44, 0.52, 0.014, c, x, y - 0.52, 0); // khăn, tấm trải
      S.box(0.44, 0.05, 0.018, '#7fc4bc', x, y - 0.47, 0);
      return;
    }
    S.box(0.25, 0.32, 0.03, c, x, y - 0.33, 0);
    for (const q of [-1, 1]) S.box(0.13, 0.1, 0.028, c, x + q * 0.165, y - 0.14, 0, 0, 0, q * -0.45);
  });
}
function flats(K) {
  const { T, rnd } = K;
  for (const v of [5.2, 11.4])
    for (let k = 0; k < 4; k++)
      K.cottage(4.2 + k * 3.5, v, 0, { w: 3.3, d: 1.7, wall: ['#f0dfb8', '#cfe0da', '#e6c9a0', '#dfe6e4'][k], mau: '#a8402b' });
  for (const u of [4.4, 8, 11.6, 15.2]) K.beds(u, 8.2, 2.2, 1.6);
  for (let k = 0; k < 7; k++) T.round(3 + k * 2.6 + rnd(), 16.2 + rnd() * 3.6, 0.9 + rnd() * 0.5);
  for (const [u, v] of [
    [18.8, 6],
    [19.4, 9],
    [19, 12.5],
  ])
    T.banana(u, v);
}

/* Bên kia đường ray */
function sugarCane(K) {
  const { T, rnd } = K,
    stem = new THREE.CylinderGeometry(0.016, 0.022, 0.95, 4, 1, true),
    leaf = new THREE.ConeGeometry(0.036, 0.72, 3, 1, true),
    /* Một bụi mía n cây, mỗi cây m lá */
    cane = (n, m, wide = 1) =>
      make(s => {
        for (let k = 0; k < n; k++) {
          const a = (k * 6.3) / n,
            c = Math.cos(a),
            d = Math.sin(a);
          s.add(stem, '#b7a85a', c * 0.07, 0.475, d * 0.07, d * 0.14, 0, -c * 0.14, wide, 1, wide);
          for (let q = 0; q < m; q++) {
            const green = q % 2 ? '#8fbf4d' : '#7aa93f';
            s.add(leaf, green, c * 0.13, 0.98, d * 0.13, 0.5 - q * 0.45, a * q, 0.4 - q * 0.35, wide, 1, 0.4 * wide);
          }
        }
      }).geometry(),
    out = [];
  for (let u = -20.6; u < -12; u += 0.62)
    for (let v = 2.6; v < 20.6; v += 0.52)
      out.push({ u: u + rnd() * 0.14, v: v + rnd() * 0.14, a: rnd() * 6, s: 0.95 + rnd() * 0.35 });
  K.patch(
    [
      [-20.9, 2.2],
      [-11.8, 2.2],
      [-11.8, 20.9],
      [-20.9, 20.9],
    ],
    '#a08455',
  );
  K.many(cane(5, 3), out, cane(3, 3, 1.5));
  K.block(-20.8, -12, 2.5, 20.7, 0.9);
  for (let k = 0; k < 8; k++) T.round(-19.8 + rnd() * 6.5, -19.8 + rnd() * 2.4, 1 + rnd() * 0.5);
}
