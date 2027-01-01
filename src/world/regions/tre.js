// Rừng Tre: chùa Trúc, con suối có cầu gỗ, hồ nước nóng giữa rừng.
import * as THREE from 'three';
import { mulberry } from '../../sim/rng.js';
import { make } from '../build.js';
import { crown } from '../solid.js';
import { E, curvedRoof, distance, offset, ribbon, ring, smooth } from './kit/shapes.js';

export const SPRING = { u: -15, v: 7.6 };
const STREAM = smooth(
  [
    [-E, -10],
    [-16, -8.4],
    [-11, -10.6],
    [-5, -8.2],
    [1, -9.6],
    [6, -6.4],
    [12, -6.2],
    [16.5, -8.6],
    [E, -7.6],
  ],
  60,
);
const TO_TEMPLE = smooth(
  [
    [0, 0],
    [2.4, -3],
    [3, -6.6],
    [5.6, -9.6],
    [9.4, -11],
  ],
  24,
);
const TO_SPRING = smooth(
  [
    [-1, 0],
    [-5, 1.4],
    [-10, 2.2],
    [-13, 5.4],
  ],
  24,
);

export function buildTre(K) {
  K.slab('#a3c07c');
  K.rail(-E, E, -7);
  stream(K);
  K.dirt('x', 0, E, 0, 1.7);
  K.dirt('z', 0, E, 0, 1.7);
  K.patch(ribbon(TO_TEMPLE, 0.55), '#cfc8b6', 0.1, 0.016, 'gach');
  K.patch(ribbon(TO_SPRING, 0.5), '#d2bd8f', 0.1, 0.012);
  K.trail(TO_TEMPLE, 0.55);
  K.trail(TO_SPRING, 0.5);
  temple(K);
  bellTower(K);
  spring(K);
  K.cottage(-12.6, 11.8, 2.7, { mai: 'la' });
  K.cottage(4.4, 4.4, -0.7, { mai: 'la' });
  K.cottage(9, 5.4, 0.3, { mai: 'ngoi' });
  K.beds(13.4, 5, 3, 2.6);
  bamboo(K);
}

function stream(K) {
  const { S } = K;
  K.patch(ribbon(STREAM, 0.95), '#8f8a6a', 0.1, 0.004, 'soi');
  K.pool(ribbon(STREAM, 0.68), 0.112, undefined, 'suoi');
  K.rocks(offset(STREAM, 0.86), 1);
  K.rocks(offset(STREAM, -0.86), 1, ['#b5ae9c', '#a39c8a']);
  /* Cầu gỗ */
  K.at(4, -7.6, -0.72, 0.1, false);
  const rise = k => 0.12 + 0.2 * Math.sin((k / 12) * Math.PI);
  for (let k = 0; k < 13; k++) S.box(1, 0.05, 0.17, k % 2 ? '#a5815c' : '#94714e', 0, rise(k), -1.2 + k * 0.2);
  for (const s of [-0.48, 0.48]) {
    for (const z of [-1.15, 0, 1.15]) S.cyl(0.03, 0.035, 0.75, '#8a6a48', s, 0.4 + (z ? 0 : 0.2), z, 6);
    S.box(0.04, 0.04, 2.4, '#8a6a48', s, 0.78, 0);
  }
  const dx = Math.sin(-0.72) * 1.35,
    dz = Math.cos(-0.72) * 1.35;
  K.deck([4 + dx, -7.6 + dz], [4 - dx, -7.6 - dz], 0.5, t => 0.13 + 0.2 * Math.sin(t * Math.PI) + 0.05);
  /* Đường ray bắc qua suối */
  K.at(-7, -9.2, 0, 0.02, false);
  S.box(2.5, 0.1, 3.2, '#8a7f6c', 0, 0, 0);
  K.deck([-7, -11], [-7, -7.4], 1.1, 0.17);
}

/* Cổng tam quan, chánh điện */
function temple(K) {
  const { S } = K,
    red = '#8c2f1d',
    tile = '#a8402b';
  K.pave(7.4, 17.6, -19.6, -10.2, 0.13);
  K.at(9.2, -10.2);
  for (const a of [-1.15, 0, 1.15]) {
    S.box(0.2, a ? 1.5 : 1.95, 0.24, red, a ? a : -0.42, 0, 0);
    if (!a) S.box(0.2, 1.95, 0.24, red, 0.42, 0, 0);
  }
  for (const a of [-1.6, 1.6]) S.box(0.26, 1.5, 0.3, '#efe8d6', a, 0, 0);
  for (const a of [-1.6, -1.15, -0.42, 0.42, 1.15, 1.6]) K.post(9.2 + a, -10.2, 0.13);
  S.add(curvedRoof(4.2, 1.1, 0.4, 0.2), tile, 0, 1.5, 0);
  S.add(curvedRoof(2.2, 0.9, 0.36, 0.2), tile, 0, 2, 0);
  K.at(11, -16.6);
  S.box(5.4, 0.24, 3, '#cfc8b6', 0, 0, 0);
  S.box(4.4, 1.15, 1.9, '#f0dfb8', 0, 0.24, -0.2);
  for (let k = 0; k < 6; k++) {
    S.cyl(0.07, 0.08, 1.2, red, -2.1 + k * 0.84, 0.84, 1.05, 9);
    K.post(11 - 2.1 + k * 0.84, -15.55, 0.08);
  }
  for (const x of [-1.3, 0, 1.3]) S.box(0.8, 0.92, 0.04, '#7a3423', x, 0.24, 0.77);
  S.add(curvedRoof(6.4, 3.7, 0.95, 0.42), tile, 0, 1.4, 0);
  S.box(3.8, 0.2, 0.2, '#e8dcc0', 0, 2.32, 0);
  S.add(curvedRoof(3.6, 1.9, 0.7, 0.3), tile, 0, 2.5, 0);
  K.block(8.8, 13.2, -17.75, -15.85, 2.4);
  K.floor(8.3, 13.7, -18.1, -15.1, 0.34);
  K.cover(7.9, 14.1, -18.4, -14.8, 1.45, 2.4);
}

/* Tháp chuông năm tầng */
function bellTower(K) {
  const { S } = K;
  K.at(15.6, -13.2);
  S.cyl(1.5, 1.6, 0.2, '#cfc8b6', 0, 0.1, 0, 8);
  for (let k = 0; k < 5; k++) {
    const r = 1 - k * 0.13,
      y = 0.2 + k * 1.02;
    S.cyl(r, r, 0.9, '#f0dfb8', 0, y + 0.35, 0, 8);
    S.cyl(r * 0.62, r + 0.42, 0.34, '#a8402b', 0, y + 0.92, 0, 8);
    for (let q = 1; q < 8; q += 2) {
      const a = (q / 8) * 6.283;
      S.box(0.24, 0.4, 0.05, '#7a3423', Math.sin(a) * r * 0.93, y + 0.1, Math.cos(a) * r * 0.93, 0, a);
    }
  }
  S.cyl(0.05, 0.1, 0.8, '#f2c14e', 0, 5.7, 0, 8);
  S.ball(0.14, '#f2c14e', 0, 5.6, 0);
  K.post(15.6, -13.2, 1.15, 5);
  K.plate(15.6, -13.2, 1.55, 0.3);
}

/* Hồ nước nóng, bờ kè đá */
function spring(K) {
  const { S, rnd, pick } = K,
    { u, v } = SPRING;
  K.at(u, v);
  S.cyl(2.3, 2.4, 0.1, '#c2baa6', 0, 0.05, 0, 18);
  for (let k = 0; k < 20; k++) {
    const a = (k / 20) * 6.283;
    S.ball(
      0.36 + rnd() * 0.16,
      pick(['#b5ae9c', '#a39c8a', '#c2baa6']),
      Math.cos(a) * 2.05,
      0.12,
      Math.sin(a) * 1.9,
      1.1,
      0.75,
      1,
      1,
    );
  }
  K.pool(ring(u, v, 1.85, 1.7), 0.235);
  K.wet(ring(u, v, 2.35, 2.2), 'suoi');
}

function bamboo(K) {
  const { rnd, T, cx, cz } = K,
    /* Một bụi tre bảy cây. sides: thân mấy cạnh. leaf: hình của một chùm lá */
    clump = (sides, leaf) =>
      make(s => {
        const r = mulberry(9);
        for (let k = 0; k < 7; k++) {
          const a = k * 0.9 + r(),
            t = 0.06 + r() * 0.13,
            h = 3 + r() * 1.3,
            c = Math.cos(a),
            d = Math.sin(a);
          s.add(
            new THREE.CylinderGeometry(0.028, 0.042, h, sides, 1, true),
            ['#8aa84a', '#7a9a3f', '#9db554'][k % 3],
            c * (0.2 + t * h * 0.5),
            h / 2,
            d * (0.2 + t * h * 0.5),
            d * t,
            0,
            -c * t,
          );
          for (let q = 0; q < 3; q++) {
            const y = h * (0.66 + q * 0.17),
              e = 0.2 + t * y;
            const w = 0.42 - q * 0.05,
              [x, z] = [c * e + (r() - 0.5) * 0.3, d * e + (r() - 0.5) * 0.3];
            s.add(leaf, ['#7fb045', '#6aa347', '#93bf58'][(k + q) % 3], x, y, z, 0, 0, 0, w * 1.1, w * 0.55, w * 1.1);
          }
        }
      }).geometry(),
    /* Chỗ phải chừa: đường ray, đường đi, suối, chùa, hồ, nhà */
    free = (u, v) =>
      Math.abs(u + 7) > 2 &&
      !(u > -1.6 && Math.abs(v) < 1.7) &&
      !(v > -1 && Math.abs(u) < 1.7) &&
      distance(STREAM, u, v) > 1.7 &&
      distance(TO_TEMPLE, u, v) > 1.5 &&
      distance(TO_SPRING, u, v) > 1.4 &&
      !(u > 6.6 && u < 18.4 && v < -9.4) &&
      Math.hypot(u - SPRING.u, v - SPRING.v) > 3.6 &&
      !(Math.abs(u + 15) < 3.7 && v > 1.8 && v < 6) &&
      Math.hypot(u + 12.6, v - 11.8) > 2.8 &&
      !(u > 2 && u < 15.6 && v > 2 && v < 7.6),
    out = [];
  for (let k = 0; k < 3200 && out.length < 320; k++) {
    const u = -20.9 + rnd() * 41.8,
      v = -20.9 + rnd() * 41.8;
    if (!free(u, v) || out.some(b => Math.hypot(b.u - u, b.v - v) < 0.98)) continue;
    const s = 0.92 + rnd() * 0.42;
    out.push({ u, v, a: rnd() * 6, s });
    K.post(u, v, 0.24, 2);
    crown(cx + u, cz + v, 0.8 * s, 1.9 * s, 4.4 * s);
  }
  K.many(clump(5, new THREE.IcosahedronGeometry(1, 0)), out, clump(3, new THREE.OctahedronGeometry(1.1)));
  for (let k = 0; k < 26; k++) {
    const b = out[(k * 11) % out.length];
    T.bush(b.u + 0.7, b.v + 0.4, 0.9 + rnd() * 0.5);
  }
}
