// Xóm Chài: bãi cát cong, thuyền cá, nhà mái tôn, nhà thùng nước mắm, ngọn hải đăng ngoài mỏm đá.
import * as THREE from 'three';
import { E, JAR, along, bank, offset, ring, smooth } from './kit/shapes.js';

export const ROCK = { u: 15.4, v: -8.6 };
const clampRow = P => P.map(([u, v]) => [Math.max(-E, u), Math.min(E, v)]);

export function buildBien(K) {
  const river = bank(0, K.cx, K.cz, K.cz - E, K.cz - 10.5),
    mouth = river[river.length - 1],
    beach = smooth([mouth, [8.4, -5], [6.8, 2], [3, 8.4], [-2.6, 13], [-10, 17], [-16.4, 19.6], [-E, E]], 34),
    coast = [...river.slice(0, -1), ...beach],
    east = bank(1, K.cx, K.cz, K.cz - E, K.cz - 12).map(([u, v]) => [Math.min(E - 0.1, u), v]);
  K.sea();
  K.land([[-E, -E], ...coast]);
  K.land([[E, -E], ...east, [E, -10]], '#a9c587');
  K.wet([...coast, [E, E], [E, -10], ...east.slice().reverse()], 'bien');
  const dry = shore(K, coast);
  along(east.slice(0, -2), 1.2, (u, v) => K.nipa(u + 0.4, v, 0.9, -0.05));
  lanes(K);
  houses(K);
  fishSauce(K);
  beachThings(K);
  palms(K, coast, dry);
  fleet(K);
  lighthouse(K);
}

/* Bãi cát: chỗ khô, chỗ ướt, viền bọt sóng */
function shore(K, coast) {
  const line = coast.slice(4),
    dist = P => Math.hypot(P[8][0] + E, P[8][1] + E),
    side = dist(offset(line, 4.2)) > dist(line) ? -1 : 1, // phía nào của đường cong là đất
    dry = offset(line, side * 4.2);
  K.patch(clampRow([...line, ...dry.slice().reverse()]), '#ecdcae', 0.1, 0.014, 'cat');
  K.skirt(line, clampRow(offset(line, -side * 1.7)), 0.112, -0.26, '#dcc791');
  K.skirt(clampRow(offset(line, -side * 1.25)), clampRow(offset(line, -side * 1.5)), -0.15, -0.158, '#f4faf8');
  return dry;
}

/* Hai con đường đất gặp nhau dưới gốc bàng */
function lanes(K) {
  const { S } = K;
  K.dirt('z', -E, -0.9, 0, 1.8);
  K.dirt('x', -E, 1, 0, 1.8);
  K.at(0.4, 0);
  S.cyl(2, 2, 0.02, '#d9c696', 0, 0.01, 0, 20);
  K.soil(ring(0.4, 0, 2, 2, 12));
  K.T.round(0.4, 0, 1.7);
  K.at(0.4, 0);
  S.cyl(0.8, 0.84, 0.18, '#cfc9b8', 0, 0.1, 0, 16);
  K.post(0.4, 0, 0.8, 0.3);
}

function houses(K) {
  const { pick } = K,
    paint = ['#cfe0da', '#a8cfe0', '#f0dfb8', '#f3e3c3', '#e9a77c'],
    tile = { mai: 'ngoi' };
  for (const [u, v, ry, o] of [
    [-5, -3.2, 0],
    [-9.4, -3.3, 0],
    [-13.8, -3.1, 0, tile],
    [-18.4, -3.3, 0],
    [-5.6, 3.2, Math.PI],
    [-10.2, 3.2, Math.PI, tile],
    [-15, 3.3, Math.PI],
    [-3, -8, Math.PI / 2],
    [-3, -13, Math.PI / 2, tile],
    [-3, -18, Math.PI / 2],
  ])
    K.cottage(u, v, ry, { mai: 'ton', wall: pick(paint), ...o });
  for (const v of [-17.6, -13.4, -9])
    K.cottage(4.1, v, Math.PI / 2, { mai: 'ton', cao: 0.42, w: 2.9, d: 1.6, wall: pick(['#7fc4bc', '#a8cfe0', '#eab8b0']) });
}

/* Nhà thùng: sáu hàng chum đội nón lá */
function fishSauce(K) {
  const { rnd, pick } = K,
    jars = [],
    hats = [];
  for (let i = 0; i < 9; i++)
    for (let k = 0; k < 6; k++) {
      const u = -18.6 + i * 1.05,
        v = -16.8 + k * 1.05;
      jars.push({ u, v, a: rnd() * 6, s: 1.9, c: pick(['#6b3a24', '#7a452c', '#8c5234']) });
      hats.push({ u, v, y: 0.76, a: rnd() * 6, c: pick(['#d9c38a', '#cbb274', '#e3d09a']) });
    }
  K.patch(
    [
      [-19.4, -17.6],
      [-9.4, -17.6],
      [-9.4, -10.8],
      [-19.4, -10.8],
    ],
    '#cfc0a0',
    0.1,
    0.006,
  );
  K.many(JAR, jars);
  K.many(new THREE.ConeGeometry(0.5, 0.28, 12), hats);
  K.block(-19.1, -9.7, -17.3, -11.05, 0.8);
  K.cottage(-14, -19.4, 0, { w: 6.4, d: 1.9, wall: '#e9d3a6' });
}

/* Thúng chai úp trên cát, lưới phơi */
function beachThings(K) {
  const { S, rnd, pick } = K,
    bowl = new THREE.SphereGeometry(0.62, 14, 7, 0, 6.3, 0, 1.45);
  for (const [u, v] of [
    [4.6, 1.6],
    [3.4, 4.4],
    [1, 7.2],
    [-1.6, 9.4],
    [2.6, 2.6],
    [-6.8, 13],
    [-9.6, 14.4],
  ]) {
    K.at(u, v, rnd() * 6);
    S.add(bowl, pick(['#8a6242', '#9c7350', '#7a5236']), 0, -0.04, 0, 0, 0, 0, 1, 0.62, 1);
    S.cyl(0.63, 0.63, 0.05, '#6b4a33', 0, 0.06, 0, 14);
    K.post(u, v, 0.6, 0.4);
  }
  for (const [u, v, a] of [
    [-1.2, 6.2, 0.5],
    [-4.4, 9.8, 0.7],
    [-12.6, 13.4, 0.3],
  ]) {
    K.at(u, v, a);
    for (const x of [-1.3, 1.3]) {
      S.cyl(0.035, 0.04, 1.2, '#8a6a48', x, 0.6, 0, 6);
      K.post(u + x * Math.cos(a), v - x * Math.sin(a), 0.06, 0.9);
    }
    S.box(2.6, 0.03, 0.03, '#8a6a48', 0, 1.14, 0);
    for (let k = 0; k < 14; k++) S.box(0.02, 0.95, 0.02, '#4f8f96', -1.25 + k * 0.19, 0.2, 0.02 * (k % 2));
    for (let k = 0; k < 5; k++) S.box(2.5, 0.02, 0.02, '#4f8f96', 0, 0.26 + k * 0.2, 0);
  }
}

function palms(K, coast, dry) {
  const { T, rnd } = K;
  coast.slice(6).forEach(([u, v], i) => {
    if (i % 3 || v > 20) return;
    const q = dry[Math.min(dry.length - 1, i + 2)];
    T.palm(q[0] * 0.55 + u * 0.45, q[1] * 0.55 + v * 0.45, 1.25 + rnd() * 0.45);
  });
  for (let k = 0; k < 9; k++) {
    const u = -20 + rnd() * 14,
      v = 6 + rnd() * 7;
    if (Math.abs(u + 14.4) > 4.2 || Math.abs(v - 8.6) > 3) T.palm(u, v, 1.2 + rnd() * 0.4);
  }
  for (const [u, v] of [
    [-20, -8],
    [-7.4, -7],
    [-7.6, -12],
    [-8, -19.8],
  ])
    T.round(u, v, 1.1);
}

/* Thuyền cá ngoài khơi: ca bin, cột buồm, cờ */
function fleet(K) {
  const { S } = K;
  for (const [u, v, a, c] of [
    [12.6, -3.4, 0.5, '#2f6fa8'],
    [16.6, 3.4, 2.5, '#2f8a7f'],
    [9.6, 9.6, 0.9, '#2f6fa8'],
    [4.6, 15.4, 2.2, '#c2452d'],
    [14.8, 14.6, -0.5, '#2f6fa8'],
    [-4.6, 19, 1.4, '#2f8a7f'],
  ]) {
    K.boat(u, v, a, { s: 1.75, son: c });
    S.box(0.78, 0.6, 0.9, '#f3efe4', 0, 0.34, -0.7);
    S.box(0.95, 0.07, 1.1, '#c2452d', 0, 0.94, -0.7);
    S.box(0.8, 0.2, 0.03, '#8fb0b0', 0, 0.62, -0.24);
    S.cyl(0.03, 0.04, 2, '#8a6a48', 0, 1.2, 0.35, 6);
    S.box(0.02, 0.26, 0.42, '#da251d', 0, 1.86, 0.12);
    S.box(0.03, 0.03, 1.4, '#8a6a48', 0, 1.2, 0.6, -0.5);
  }
}

/* Mỏm đá, lối ván ra hải đăng, ngọn hải đăng sọc đỏ trắng */
function lighthouse(K) {
  const { S, G, L, rnd, pick } = K,
    { u, v } = ROCK;
  for (let k = 0; k < 26; k++) {
    const a = rnd() * 6.283,
      r = Math.sqrt(rnd()) * 2.7;
    K.at(u + Math.cos(a) * r, v + Math.sin(a) * r * 0.8, rnd() * 6, -0.3, false);
    S.ball(0.8 + rnd() * 0.5, pick(['#8f8a80', '#a39c8a', '#7f7b72']), 0, 0.2 - r * 0.12, 0, 1.2, 0.8, 1, 0);
  }
  K.at(u, v, 0, 0.1, false);
  S.cyl(2, 2.3, 0.7, '#a39c8a', 0, 0.35, 0, 11);
  const n = 25,
    from = 7.9,
    to = 13.7,
    rise = t => 0.12 + t * 0.63;
  for (let k = 0; k < n; k++) {
    const t = k / (n - 1);
    K.at(from + t * (to - from), -8.8, 0, 0, false);
    S.box(0.2, 0.05, 0.9, k % 2 ? '#a5815c' : '#94714e', 0, rise(t), 0);
    if (k % 5 === 0) for (const s of [-0.42, 0.42]) S.cyl(0.05, 0.05, 1.1, '#6b4a33', 0, rise(t) - 0.45, s, 6);
  }
  K.deck([from - 0.3, -8.8], [to, -8.8], 0.46, t => rise(t) + 0.05);
  K.plate(u, v, 2.05, 0.8, true, 'gach');
  K.at(u, v, 0, 0.8, false);
  for (let k = 0; k < 6; k++) {
    const r = 0.92 - k * 0.075;
    S.cyl(r - 0.075, r, 0.86, k % 2 ? '#c2452d' : '#fbfdfc', 0, 0.43 + k * 0.86, 0, 16);
  }
  S.cyl(0.78, 0.7, 0.12, '#2f4a48', 0, 5.2, 0, 16);
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * 6.283;
    S.cyl(0.02, 0.02, 0.34, '#2f4a48', Math.cos(a) * 0.72, 5.42, Math.sin(a) * 0.72, 5);
  }
  S.cone(0.5, 0.5, '#c2452d', 0, 6.14, 0, 14);
  S.box(0.5, 0.9, 0.06, '#0f5a55', -0.9, 0, 0, 0, Math.PI / 2);
  K.glass(u, v, 0, 0.8);
  G.box(0.2, 0.26, 0.05, '#9fc0c0', 0, 2.2, 0.76);
  K.light(u, v, 0, 0.8);
  L.cyl(0.32, 0.32, 0.6, '#fff0c8', 0, 5.6, 0, 12);
  K.post(u, v, 0.95, 5);
}
