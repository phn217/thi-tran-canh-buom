// Đồng Sen: đầm sen lớn, ao vịt, ruộng lúa, xóm nhỏ giữa đồng, con đường hai hàng dừa.
import * as THREE from 'three';
import { make } from '../build.js';
import { within } from '../ground.js';
import { E, distance, offset, smooth } from './kit/shapes.js';

export const LAKE = smooth(
  [
    [-19.6, 4],
    [-11, 2.6],
    [-3.4, 3.6],
    [-2.8, 11],
    [-3.8, 18.6],
    [-11, 20.4],
    [-19, 19],
    [-20.6, 11],
    [-19.6, 4],
  ],
  60,
);
const DUCK_POND = smooth(
  [
    [4, 4.4],
    [10, 3],
    [16.6, 4],
    [18.4, 9],
    [14, 12.4],
    [7, 11.8],
    [3.4, 9],
    [4, 4.4],
  ],
  50,
);
export const LEAF = new THREE.CylinderGeometry(0.3, 0.2, 0.05, 9);
export const FLOWER = make(s => {
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * 6.283;
    s.ball(0.1, '#ffffff', Math.cos(a) * 0.08, 0.1, Math.sin(a) * 0.08, 0.6, 1.25, 0.6, 0);
  }
  s.ball(0.05, '#f2c14e', 0, 0.12, 0);
}).geometry();
const TUFT = make(s => {
  for (let k = 0; k < 3; k++) {
    const c = Math.cos(k * 2.1),
      d = Math.sin(k * 2.1);
    s.add(new THREE.ConeGeometry(0.05, 0.3, 3), '#ffffff', c * 0.05, 0.14, d * 0.05, d * 0.25, 0, -c * 0.25);
  }
}).geometry();

export function buildSen(K) {
  const { T, rnd } = K;
  K.slab();
  K.dirt('z', -E, E, 0, 1.8);
  K.dirt('x', -E, E, 0, 1.8);
  for (let k = 0; k < 14; k++)
    for (const s of [-1, 1]) {
      const v = -19.6 + k * 3;
      if (Math.abs(v) <= 1.8) continue; // ngã tư
      const big = 1.2 + rnd() * 0.35;
      if (s < 0 || k !== 12) T.palm(s * 1.55, v + s * 0.6, big); // chừa lối vô miếng đất datSen, xem data/property.js
    }
  fields(K);
  hamlet(K);
  ponds(K);
  ducks(K);
  for (const [u, v] of [
    [-9, 1.9],
    [-15, 2],
    [19.6, 14],
    [19.8, 19],
    [5.4, 14.6],
    [6, 19.4],
    [11.6, 20],
    [19.4, 6],
  ])
    T.round(u, v, 0.9 + rnd() * 0.4);
  for (const [u, v, a] of [
    [-6, -6, 1],
    [-14, -15, 2],
    [-16, -6.4, 0.3],
    [8, -17, 2.6],
  ])
    K.stork(u, v, a, 0.16);
  K.beds(9, -2.6, 3, 1.2);
}

/* Thửa ruộng có bờ; ripe là lúa đã chín */
function fields(K) {
  const { S, rnd, pick } = K,
    out = [];
  for (const [u0, u1, v0, v1, ripe] of [
    [-20.8, -12, -20.8, -11.6, 1],
    [-11.6, -2.6, -20.8, -11.6, 0],
    [-20.8, -12, -11.2, -1.8, 0],
    [-11.6, -2.6, -11.2, -1.8, 1],
    [2.6, 11.4, -20.8, -12.6, 1],
    [11.8, 20.8, -20.8, -12.6, 0],
    [13.6, 20.8, -12.2, -1.8, 1],
  ]) {
    const u = (u0 + u1) / 2,
      v = (v0 + v1) / 2;
    K.at(0, 0, 0, 0, false);
    S.box(u1 - u0, 0.012, v1 - v0, ripe ? '#b9a24a' : '#8fae6a', u, 0.1, v);
    for (const q of [v0, v1]) S.box(u1 - u0 + 0.2, 0.07, 0.16, '#a98f63', u, 0.1, q);
    for (const q of [u0, u1]) S.box(0.16, 0.07, v1 - v0, '#a98f63', q, 0.1, v);
    for (let a = u0 + 0.28; a < u1 - 0.15; a += 0.4)
      for (let b = v0 + 0.28; b < v1 - 0.15; b += 0.42)
        out.push({
          u: a + (rnd() - 0.5) * 0.1,
          v: b + (rnd() - 0.5) * 0.1,
          a: rnd() * 6,
          s: 1 + rnd() * 0.35,
          c: ripe ? pick(['#d8bd52', '#cfb045', '#e0c763']) : pick(['#8fbf4d', '#9ac957', '#7fb045']),
        });
  }
  K.many(TUFT, out);
}

/* Nhà ngói, cây rơm, hai con trâu */
function hamlet(K) {
  const { S } = K;
  K.cottage(5.6, -9.4, 0.12);
  K.cottage(10.4, -8.6, -0.3, { mai: 'la' });
  K.cottage(6.6, -4.6, 0, { w: 3.6 });
  for (const [u, v, s] of [
    [10.8, -4.6, 1],
    [12.4, -3.4, 0.8],
    [3.2, -11.6, 0.8],
  ]) {
    K.at(u, v);
    S.cyl(0.62 * s, 0.78 * s, 1.1 * s, '#d9bd5e', 0, 0.55 * s, 0, 12);
    S.ball(0.66 * s, '#e0c763', 0, 1.1 * s, 0, 1, 0.8, 1);
    S.cyl(0.03, 0.03, 2.1 * s, '#8a6a48', 0, 1 * s, 0, 6);
    K.post(u, v, 0.75 * s, 1.4);
  }
  for (const [u, v, a] of [
    [11.8, -9.8, 0.6],
    [12.6, -7, 2.2],
  ])
    buffalo(K, u, v, a);
}
export function buffalo(K, u, v, a) {
  const { S } = K;
  K.at(u, v, a);
  S.ball(0.3, '#4b4a48', 0, 0.42, 0, 0.8, 0.8, 1.45);
  S.ball(0.17, '#4b4a48', 0, 0.5, 0.52, 0.8, 0.85, 1.2);
  for (const x of [-0.15, 0.15]) {
    for (const z of [-0.26, 0.26]) S.box(0.09, 0.3, 0.09, '#3a3937', x, 0, z);
    S.box(0.24, 0.035, 0.05, '#cfc9b8', x * 1.7, 0.62, 0.5, 0, 0, Math.sign(x) * 0.5);
  }
  K.post(u, v, 0.4, 0.8);
}

function ponds(K) {
  const { rnd, pick } = K,
    leaves = [],
    flowers = [];
  for (const P of [LAKE, DUCK_POND]) {
    K.patch(offset(P, 0.45), '#a98f63', 0.1, 0.035);
    K.pool(P, 0.142);
  }
  for (let k = 0; k < 2600; k++) {
    const u = -20.6 + rnd() * 39,
      v = 3 + rnd() * 17.4,
      P = u < 0 ? LAKE : DUCK_POND;
    if (!within(P, u, v) || distance(P, u, v) < 0.6 || leaves.some(b => Math.hypot(b.u - u, b.v - v) < 0.46)) continue;
    const up = rnd() < 0.35;
    leaves.push({
      u,
      v,
      y: up ? 0.3 + rnd() * 0.16 : 0.16,
      a: rnd() * 6,
      s: 0.8 + rnd() * 0.5,
      c: pick(['#5d9c55', '#4c8c5a', '#6fae62', '#7dbb5b']),
    });
    if (rnd() < 0.2)
      flowers.push({
        u: u + 0.2,
        v: v + 0.1,
        y: 0.34 + rnd() * 0.2,
        a: rnd() * 6,
        s: 0.9 + rnd() * 0.4,
        c: pick(['#e88bb0', '#f0a9c4', '#fbf1f5', '#e27aa4']),
      });
  }
  K.many(LEAF, leaves);
  K.many(FLOWER, flowers);
}

/* Chòi canh và đàn vịt */
function ducks(K) {
  const { S, rnd } = K;
  K.cottage(16, 16.2, Math.PI - 0.4, { mai: 'la', w: 2.6, d: 1.5 });
  for (let k = 0; k < 16; k++) {
    K.at(9 + rnd() * 5.4, 13.6 + rnd() * 5, rnd() * 6);
    S.ball(0.11, '#fbfdfc', 0, 0.14, 0, 0.8, 0.8, 1.3, 1);
    S.ball(0.055, '#fbfdfc', 0, 0.29, 0.1);
    S.box(0.04, 0.02, 0.07, '#e8a03c', 0, 0.27, 0.17);
  }
}
