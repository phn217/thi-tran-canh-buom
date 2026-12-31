// Giữa đầm sen: thủy đình, ao cá, hoặc để yên.
import { FLOWER, LEAF } from '../sen.js';

const U = -12,
  V = 10.4;

const trong = K => K.lot(U, V, 4.4, 4.4, 0, 0.14, true);

/* Cầu gỗ gấp khúc đi qua các điểm W, sàn cao y */
function boardwalk(K, W, y = 0.4) {
  const { S } = K;
  for (let i = 0; i < W.length - 1; i++) {
    const [a, b] = [W[i], W[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.round(l / 0.21),
      ry = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (let k = 0; k <= n; k++) {
      K.at(a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n, ry, y - 0.3, false);
      S.box(0.18, 0.045, 1.15, k % 2 ? '#b98a5c' : '#a5784c', 0, 0.3, 0);
      if (k % 6 === 0) for (const s of [-0.54, 0.54]) S.cyl(0.04, 0.045, 0.85, '#8c2f1d', 0, 0.42, s, 6);
    }
    K.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ry, y - 0.3, false);
    for (const s of [-0.54, 0.54]) S.box(l, 0.04, 0.05, '#8c2f1d', 0, 0.8, s);
    const over = 0.35 / l;
    K.deck(
      [a[0] - (b[0] - a[0]) * over, a[1] - (b[1] - a[1]) * over],
      [b[0] + (b[0] - a[0]) * over, b[1] + (b[1] - a[1]) * over],
      0.56,
      y + 0.045,
    );
  }
  /* Bậc từ bờ lên cầu */
  const [a, b] = W,
    ry = -Math.atan2(b[1] - a[1], b[0] - a[0]);
  K.at(a[0], a[1], ry, 0.1, false);
  for (let k = 0; k < 3; k++) S.box(0.22, 0.05, 1, '#a5784c', -0.16 - k * 0.2, 0.24 - k * 0.08, 0);
}

function thuyDinh(K) {
  const { S, L } = K;
  boardwalk(K, [
    [-2, 7],
    [-6, 7.4],
    [-8.4, 10.6],
    [-12, 10.4],
    [-14.4, 13.6],
    [-17.6, 13.4],
  ]);
  K.at(U, V, 0, 0.1, false);
  S.cyl(1.9, 1.9, 0.12, '#a5784c', 0, 0.3, 0, 8);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * 6.283 + 0.39,
      c = Math.cos(a) * 1.5,
      s = Math.sin(a) * 1.5;
    S.cyl(0.06, 0.07, 1.5, '#8c2f1d', c, 1.1, s, 8);
    K.post(U + c, V + s, 0.07);
  }
  S.cyl(0.9, 2.3, 0.5, '#a8402b', 0, 2.1, 0, 8);
  S.cyl(0.1, 1.05, 0.7, '#a8402b', 0, 2.68, 0, 8);
  S.ball(0.12, '#f2c14e', 0, 3.1, 0);
  K.plate(U, V, 1.85, 0.46, true);
  K.cover(U - 2.1, U + 2.1, V - 2.1, V + 2.1, 1.95, 3.1);
  K.light(U, V);
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * 6.283;
    L.ball(0.1, '#ffb35c', Math.cos(a) * 1.5, 1.65, Math.sin(a) * 1.5, 1, 1.2, 1);
  }
}

/* Lồng cá giữa đầm, lối ván ra cho ăn, chòi giữ cá */
function aoCa(K) {
  const { S } = K;
  boardwalk(K, [
    [-2, 7],
    [-7, 7.6],
    [-9.2, 9.6],
  ]);
  for (const [a, b] of [
    [-11.4, 8.8],
    [-14.3, 8.8],
    [-11.4, 11.7],
    [-14.3, 11.7],
  ]) {
    K.at(a, b, 0, 0.14, false);
    for (const s of [-1, 1]) {
      S.box(2.6, 0.08, 0.26, '#a5815c', 0, 0.08, s * 1.2);
      S.box(0.26, 0.08, 2.6, '#a5815c', s * 1.2, 0.08, 0);
      for (const q of [-1, 1]) {
        S.cyl(0.03, 0.03, 0.6, '#6b4a33', s * 1.2, 0.36, q * 1.2, 6);
        S.cyl(0.16, 0.16, 0.5, '#2f6fa8', s * 1.2, 0, q * 0.6, 8, Math.PI / 2);
      }
      S.box(2.4, 0.012, 0.012, '#4f8f96', 0, 0.62, s * 1.2);
      S.box(0.012, 0.012, 2.4, '#4f8f96', s * 1.2, 0.62, 0);
    }
    for (let k = 0; k < 5; k++)
      S.ball(0.09, k % 2 ? '#e8743b' : '#c9c3b2', Math.cos(k * 1.3) * 0.6, 0.02, Math.sin(k * 1.3) * 0.6, 0.6, 0.3, 1.4, 0);
  }
  K.deck([-9.2, 9.4], [-10.1, 10.25], 0.62, 0.4);
  K.deck([-10, 10.25], [-15.6, 10.25], 0.42, 0.3);
  K.deck([-12.85, 7.6], [-12.85, 12.9], 0.42, 0.3);
  K.at(-9.6, 11.6, 0, 0.14, false);
  S.box(1.5, 0.08, 1.3, '#a5784c', 0, 0.2, 0);
  for (const a of [-0.6, 0.6]) for (const b of [-0.5, 0.5]) S.cyl(0.035, 0.04, 1.5, '#8a6a48', a, 0.6, b, 6);
  S.gable(1.7, 0.5, 1.7, '#c9a95c', 0, 1.3, 0);
}

/* Để yên: sen nở dày hơn, cò và le le về */
function yen(K) {
  const { rnd, pick } = K,
    leaves = [],
    flowers = [];
  for (let k = 0; k < 260; k++) {
    const a = rnd() * 6.283,
      r = Math.sqrt(rnd()) * 4.6,
      o = { u: U + Math.cos(a) * r * 1.3, v: V + Math.sin(a) * r, a: rnd() * 6, s: 0.7 + rnd() * 0.4 };
    leaves.push({ ...o, y: 0.3 + rnd() * 0.28, c: pick(['#5d9c55', '#6fae62', '#7dbb5b']) });
    if (k % 2)
      flowers.push({ ...o, u: o.u + 0.2, y: 0.5 + rnd() * 0.25, s: 1.1, c: pick(['#e88bb0', '#f0a9c4', '#fbf1f5', '#e27aa4']) });
  }
  K.many(LEAF, leaves);
  K.many(FLOWER, flowers);
  for (const [u, v, a] of [
    [-13.4, 9, 0.5],
    [-10.2, 11.8, 2.2],
    [-14.8, 12.2, -1],
    [-9.4, 8.2, 1.4],
  ])
    K.stork(u, v, a, 0.12);
  K.fly(-12.6, 11.2, 2.3, 0.9, 0.4);
  K.fly(-10.8, 9.4, 2.7, 1.1, 0.15);
  K.bench(-2.2, 9.6, -Math.PI / 2);
  K.bench(-2.2, 13.4, -Math.PI / 2);
}

export const senLots = { trong, thuyDinh, aoCa, yen };
