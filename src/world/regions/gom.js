// Làng Gốm: ba lò bầu nung gạch, một lò rồng nằm trên dốc, sân phơi lu khạp, hố đất sét bên kia đường ray.
import * as THREE from 'three';
import { ARCH, E, JAR, offset, smooth } from './kit/shapes.js';

const CLAY = ['#a5583a', '#b4654a', '#8c4a2c', '#c07a4a', '#96502f'];

export function buildGom(K) {
  K.slab('#bccb93');
  K.rail(-E, E, -7);
  K.dirt('z', -E, 14, 0, 1.9, '#b9694a', '#a5563a');
  K.dirt('x', -5.6, E, 0, 1.9, '#b9694a', '#a5563a');
  K.patch(
    [
      [1.4, -20],
      [19.4, -20],
      [19.4, -1.6],
      [1.4, -1.6],
    ],
    '#d3b489',
    0.1,
    0.006,
  );
  kilns(K);
  dragonKiln(K);
  jars(K);
  for (const [u, v, ry, o] of [
    [-3.4, -15.6, Math.PI / 2],
    [-3.4, -10.4, Math.PI / 2, { mai: 'la' }],
    [-3.4, -4.6, Math.PI / 2],
    [5.2, 4.2, 0, { w: 4 }],
    [15.4, 4.4, 0, { w: 3.6, mai: 'la' }],
    [16.4, 11, -0.4],
    [3.8, 18.6, Math.PI],
    [-3.4, 6, Math.PI / 2],
  ])
    K.cottage(u, v, ry, o);
  clayPit(K);
  trees(K);
}

/* Ba lò bầu, mỗi lò một dáng to nhỏ */
function kilns(K) {
  const { S, pick } = K,
    shape = new THREE.LatheGeometry(
      [
        [0, 0],
        [1.42, 0],
        [1.6, 0.5],
        [1.62, 1.3],
        [1.4, 2.1],
        [0.86, 2.9],
        [0.46, 3.5],
        [0.38, 4.4],
        [0.46, 4.5],
        [0.34, 4.52],
        [0, 4.4],
      ].map(p => new THREE.Vector2(...p)),
      16,
    );
  for (const [u, v, s, a] of [
    [6.4, -13.6, 1.15, 0.5],
    [11.4, -15.4, 1.32, 0.1],
    [16, -13, 1.05, -0.5],
  ]) {
    K.at(u, v, a);
    S.add(shape, pick(['#a8583a', '#b0603f']), 0, 0, 0, 0, 0, 0, s, s, s);
    for (const [y, r] of [
      [0.6, 1.62],
      [1.3, 1.63],
      [2, 1.44],
      [2.7, 1.02],
    ])
      S.cyl(r * s, r * s, 0.07, '#8c4630', 0, y * s, 0, 16);
    S.box(0.8 * s, 1.1 * s, 0.3, '#2e211c', 0, 0, 1.5 * s);
    S.box(1.1 * s, 0.16, 0.4, '#cfc8b6', 0, 1.1 * s, 1.5 * s);
    for (let k = 0; k < 8; k++)
      S.box(0.5, 0.09, 0.12, '#7a5236', -1.5 * s + (k % 2) * 0.1, 0.1 * Math.floor(k / 2), 1.9 * s + (k % 2) * 0.16);
    K.post(u, v, 1.66 * s, 4);
  }
}

/* Lò rồng: các bầu lò nối nhau leo dốc, có mái che */
function dragonKiln(K) {
  const { S } = K;
  for (let k = 0; k < 9; k++) {
    K.at(9.2, 17.4 - k * 1.05, 0, 0.1 + k * 0.17, false);
    S.add(ARCH, k % 2 ? '#a8583a' : '#b0603f', 0, 0, 0, 0, 0, 0, 1.05, 0.95, 1.08);
    S.box(2.3, 0.3 + k * 0.17, 1.08, '#b98a68', 0, -0.22 - k * 0.17, 0);
    for (const s of [-1, 1]) S.box(0.06, 0.24, 0.24, '#2e211c', s * 0.92, 0.36, 0);
  }
  K.at(9.2, 13.2);
  for (const a of [-1.6, 1.6])
    for (const b of [-4.4, -1.4, 1.6, 4.4]) {
      S.box(0.09, 2.7 - b * 0.14, 0.09, '#6b4a33', a, 0, b);
      K.post(9.2 + a, 13.2 + b, 0.07);
    }
  K.at(9.2, 13.2, 0, 2.72, false);
  for (const s of [-1, 1]) S.box(2.2, 0.06, 10.2, '#9c3b28', s * 0.98, 0.02, 0, 0.14, 0, -s * 0.42);
  K.block(8.05, 10.35, 8.45, 17.95, 1.2);
  K.cover(7.1, 11.3, 8.1, 18.3, 2.1, 3.7);
}

/* Lu khạp phơi thành hàng, và tường xếp bằng khạp dọc đường làng */
function jars(K) {
  const { rnd, pick } = K,
    out = [];
  for (const [u0, v0, a, b, s] of [
    [3, -9.4, 9, 5, 1.1],
    [11.6, -9.6, 12, 6, 0.8],
    [3, -4.6, 7, 4, 1.35],
    [12, -4.8, 10, 5, 1],
  ]) {
    for (let i = 0; i < a; i++)
      for (let k = 0; k < b; k++)
        out.push({
          u: u0 + i * 0.5 * s,
          v: v0 + k * 0.52 * s,
          a: rnd() * 6,
          s: s * (0.95 + rnd() * 0.14),
          c: pick(CLAY),
        });
    K.block(u0 - 0.2 * s, u0 + ((a - 1) * 0.5 + 0.2) * s, v0 - 0.2 * s, v0 + ((b - 1) * 0.52 + 0.2) * s, 0.5);
  }
  const wall = (u, v0, n, rows) => {
    for (let k = 0; k < n; k++)
      for (let y = 0; y < rows(k); y++)
        out.push({ u, v: v0 + k * 0.44, y: 0.1 + y * 0.38, a: rnd() * 6, s: 1.12, c: pick(CLAY) });
    K.block(u - 0.2, u + 0.2, v0 - 0.2, v0 + (n - 1) * 0.44 + 0.2, 0.9);
  };
  wall(1.7, 2.4, 24, k => 3 - (k % 5 === 0));
  wall(-1.8, -19.4, 14, () => 2);
  K.many(JAR, out);
}

function clayPit(K) {
  const { S } = K,
    pit = smooth(
      [
        [-19, -14],
        [-13, -15.4],
        [-10, -11],
        [-11.4, -5.6],
        [-17, -4.6],
        [-20, -9],
        [-19, -14],
      ],
      40,
    );
  K.patch(offset(pit, 0.8), '#c98f62', 0.1, 0.01);
  K.pool(pit, 0.118, new THREE.MeshPhongMaterial({ color: '#c9956a', shininess: 40, specular: '#4a3526' }));
  /* Máy xúc */
  K.at(-12.4, -3.4, 0.6);
  S.box(1.2, 0.3, 0.8, '#24302f', 0, 0, 0);
  S.box(1.1, 0.7, 0.9, '#f0b429', 0, 0.3, 0);
  S.box(0.14, 1.5, 0.14, '#f0b429', 0.9, 0.6, 0, 0, 0, -0.8);
  S.box(0.12, 1, 0.12, '#f0b429', 1.75, 0.8, 0, 0, 0, 0.7);
  S.box(0.4, 0.3, 0.4, '#4b5654', 1.95, 0.45, 0);
  K.post(-12.4, -3.4, 0.7, 1.1);
}

/* Rừng bạch đàn bên kia đường ray, cây quanh làng */
function trees(K) {
  const { S, T, rnd, pick } = K;
  for (let k = 0; k < 40; k++) {
    const u = -20.4 + rnd() * 11,
      v = 3 + rnd() * 17.6,
      h = 2.6 + rnd() * 1.4;
    K.at(u, v, rnd() * 6);
    S.cyl(0.035, 0.06, h, '#d5cdb9', 0, h / 2, 0, 6);
    for (let q = 0; q < 3; q++)
      S.ball(
        0.34 - q * 0.05,
        pick(['#7fa08a', '#6f9c7c', '#8aae92']),
        (rnd() - 0.5) * 0.24,
        h * (0.72 + q * 0.15),
        (rnd() - 0.5) * 0.24,
        1,
        1.1,
        1,
        0,
      );
    K.post(u, v, 0.07);
  }
  for (let k = 0; k < 8; k++) T.round(19.8 + rnd(), -18 + k * 5, 1 + rnd() * 0.4);
  for (const [u, v] of [
    [12.6, 19.6],
    [15.6, 18.6],
    [18.8, 16.6],
    [5.4, 9.8],
    [4, 12.6],
  ])
    T.round(u, v, 1 + rnd() * 0.4);
  for (const [u, v] of [
    [-4.6, 1.8],
    [19, 3],
    [12.2, 5.4],
  ])
    T.banana(u, v);
  K.beds(18.4, 8, 2.4, 2.4);
}
