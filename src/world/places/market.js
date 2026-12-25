// Chợ: nhà lồng, năm sạp có chủ ở hàng trước, hàng bán lặt vặt phía sau.
import { make, MAT } from '../build.js';
import { MARKET, STALLS } from '../map.js';
import { disc, rect, roof } from '../solid.js';
import { bike } from '../street.js';

const ROOF = '#b4452e';

const tarp = (S, c) => {
  for (let k = 0; k < 8; k++) S.box(0.16, 0.02, 1.02, k % 2 ? c : '#f5efe2', -0.56 + k * 0.16, 1.42, 0.02, 0.17);
};

const goods = [
  s => {
    for (let k = 0; k < 5; k++)
      for (let z = 0; z < 3; z++)
        s.ball(
          0.07,
          ['#5fa650', '#7dbb5b', '#d94f3a', '#8fcf6a', '#e8743b'][k],
          -0.4 + k * 0.2,
          0.43,
          -0.16 + z * 0.15,
          1.1,
          0.8,
          0.9,
          0,
        );
    for (let k = 0; k < 6; k++) s.box(0.03, 0.14, 0.03, '#4c8c5a', -0.42 + k * 0.06, 0.38, 0.2, 0.5);
  },
  s => {
    s.box(0.98, 0.03, 0.48, '#dfeaee', 0, 0.38, 0);
    for (let k = 0; k < 6; k++)
      for (let z = 0; z < 2; z++) {
        const x = -0.4 + k * 0.16,
          c = ['#8fa6b0', '#b9c8ce', '#c98a7a'][k % 3];
        s.ball(0.05, c, x, 0.44, -0.1 + z * 0.22, 0.7, 0.5, 1.9, 1);
        s.cone(0.035, 0.06, c, x, 0.44, -0.21 + z * 0.22, 4, Math.PI / 2);
      }
  },
  s => {
    s.box(0.98, 0.04, 0.48, '#e9d8c0', 0, 0.38, 0);
    for (let k = 0; k < 5; k++) {
      s.box(0.13, 0.07, 0.24, ['#c2574f', '#d98078', '#b84a42'][k % 3], -0.36 + k * 0.18, 0.42, 0.05);
      s.box(0.13, 0.015, 0.24, '#f5e0d8', -0.36 + k * 0.18, 0.49, 0.05);
    }
    for (let k = 0; k < 4; k++) s.box(0.1, 0.26, 0.05, '#c2574f', -0.36 + k * 0.24, 0.95, -0.28);
    s.box(0.9, 0.02, 0.02, '#6f7875', 0, 1.22, -0.28);
  },
  s => {
    const c = ['#f0a830', '#d94f3a', '#5fa650', '#8c4f8a', '#e9d070'];
    for (let k = 0; k < 5; k++)
      for (let i = 0; i < 6; i++)
        s.ball(
          0.052,
          c[k],
          -0.4 + k * 0.2 + (i % 2) * 0.09 - 0.045,
          0.43 + (i > 3 ? 0.07 : 0),
          -0.14 + Math.floor(i / 2) * 0.12 * (i > 3 ? 0.6 : 1),
          1,
          1,
          1,
          0,
        );
    s.ball(0.13, '#3f7a4e', 0.36, 0.5, -0.18, 1.25, 1, 1);
  },
  s => {
    for (let k = 0; k < 6; k++) {
      s.cyl(0.07, 0.07, 0.05, '#5fa650', -0.38 + k * 0.15, 0.41, 0.08, 8);
      s.ball(0.035, '#c98a3f', -0.38 + k * 0.15, 0.46, 0.08);
    }
    s.cyl(0.09, 0.09, 0.1, '#b98f5c', -0.3, 0.43, -0.14, 10);
    s.cyl(0.09, 0.09, 0.1, '#b98f5c', 0, 0.43, -0.14, 10);
    s.ball(0.07, '#f5efe2', 0, 0.48, -0.14, 1, 0.5, 1);
    s.box(0.2, 0.12, 0.16, '#c2452d', 0.32, 0.38, -0.14);
  },
];

export function buildMarket({ S, L, scene, rnd }) {
  const { x: mx, z: mz, w: mw, d: md } = MARKET;
  S.at(0, 0, 0, 0, false);
  S.box(8.2, 0.05, 8.2, '#d3ccba', -6, 0.1, 6);
  for (let a = 0; a < 16; a++)
    for (let b = 0; b < 16; b++) if ((a + b) % 2) S.box(0.5, 0.004, 0.5, '#c8c0ad', -9.85 + a * 0.51, 0.15, 2.15 + b * 0.51);
  S.at(mx, 0.15, mz);
  for (const x of [-mw / 2 + 0.3, 0, mw / 2 - 0.3])
    for (const z of [-md / 2 + 0.2, md / 2 - 0.2]) {
      S.box(0.14, 1.95, 0.14, '#efe8d6', x, 0, z);
      S.box(0.2, 0.2, 0.2, '#b4583c', x, 0, z);
      S.box(0.2, 0.06, 0.2, '#b4583c', x, 1.82, z);
      disc(mx + x, mz + z, 0.11, 2);
    }
  S.box(mw + 0.1, 0.09, md + 0.1, '#8d3a28', 0, 1.95, 0);
  S.gable(md + 0.7, 0.85, mw + 0.5, ROOF, 0, 2.04, 0, Math.PI / 2);
  S.box(mw - 2.6, 0.3, 1.1, '#efe8d6', 0, 2.62, 0);
  S.gable(1.8, 0.5, mw - 2, '#9c3b28', 0, 2.9, 0, Math.PI / 2);
  roof(mx - mw / 2 - 0.25, mx + mw / 2 + 0.25, mz - md / 2 - 0.35, mz + md / 2 + 0.35, 2.08, 3.6);
  for (const z of [3.05, 8.98]) roof(STALLS[0] - 0.64, STALLS[4] + 0.64, z - 0.54, z + 0.54, 1.47, 1.7); // bạt che sạp
  for (const s of [-1, 1])
    for (let k = 0; k < 22; k++)
      S.box(0.035, 0.03, 2.5, '#963725', -mw / 2 - 0.1 + ((mw + 0.2) * (k + 0.5)) / 22, 2.45, s * 1.25, s * 0.332);
  for (const x of [-2, 0, 2]) {
    L.at(mx, 0.15, mz, 0, false);
    L.ball(0.07, '#fff0c8', x, 1.72, 0);
    S.at(mx, 0.15, mz);
    S.cone(0.15, 0.1, '#2f6f68', x, 1.8, 0, 12);
  }
  const produce = [
    ['#5fa650', '#7dbb5b', '#d94f3a', '#e8a83c'],
    ['#e9d070', '#a5603a', '#7dbb5b', '#f5efe2'],
    ['#d94f3a', '#f0a830', '#8c4f8a', '#5fa650'],
    ['#c98a5a', '#e8dcc0', '#b4583c', '#e9d070'],
  ];
  for (const z of [-0.72, 0.72])
    for (let k = 0; k < 4; k++) {
      const x = -1.95 + k * 1.3;
      S.box(1, 0.05, 0.5, '#c9a26e', x, 0.26, z);
      for (const [a, b] of [
        [-0.45, -0.2],
        [0.45, -0.2],
        [-0.45, 0.2],
        [0.45, 0.2],
      ])
        S.box(0.04, 0.26, 0.04, '#8a6a48', x + a, 0, z + b);
      const c = produce[(k + (z > 0 ? 2 : 0)) % 4];
      for (let q = 0; q < 4; q++) {
        S.cyl(0.12, 0.1, 0.06, '#b98f5c', x - 0.36 + q * 0.24, 0.34, z, 10);
        for (let i = 0; i < 5; i++)
          S.ball(
            0.045,
            c[q],
            x - 0.36 + q * 0.24 + Math.cos(i * 1.26) * 0.055,
            0.4 + (i === 4 ? 0.04 : 0),
            z + Math.sin(i * 1.26) * 0.055,
            1,
            1,
            1,
            0,
          );
      }
      rect(mx + x - 0.5, mx + x + 0.5, mz + z - 0.25, mz + z + 0.25, 0.4);
    }
  for (const [x, z] of [
    [-2.9, 0],
    [2.9, -0.2],
  ]) {
    S.box(0.3, 0.22, 0.3, '#b98f5c', x, 0, z);
    S.ball(0.12, '#5fa650', x, 0.26, z);
    disc(mx + x, mz + z, 0.2, 0.4);
  }
  /* Sạp: hàng trước là năm sạp có chủ, hàng sau bán lặt vặt */
  const stalls = STALLS.map((x, k) => {
    const back = make(s => {
      s.at(x, 0.15, 8.98);
      s.box(1.02, 0.34, 0.5, ['#8a6a48', '#6f8f98', '#a55a4c', '#8a6a48', '#5b7a4e'][k], 0, 0, 0);
      s.box(1.08, 0.04, 0.58, '#c9a26e', 0, 0.34, 0);
      goods[k](s);
    }).mesh(MAT.solid);
    scene.add(back);
    rect(x - 0.54, x + 0.54, 8.68, 9.28, 0.5);
    S.at(x, 0.15, 8.98);
    for (const a of [-0.56, 0.56]) {
      S.box(0.03, 1.34, 0.03, '#6f7875', a, 0, 0.28);
      S.box(0.03, 1.5, 0.03, '#6f7875', a, 0, -0.4);
    }
    tarp(S, ['#3f9a78', '#2f6fa8', '#d9663a', '#e6b63c', '#7aa65a'][k]);
    return back;
  });
  STALLS.forEach((x, k) => {
    S.at(x, 0.15, 3.05, Math.PI);
    S.box(1, 0.34, 0.46, '#a5815c', 0, 0, 0);
    S.box(1.06, 0.03, 0.54, '#c9a26e', 0, 0.34, 0);
    for (const a of [-0.56, 0.56]) {
      S.box(0.03, 1.34, 0.03, '#6f7875', a, 0, 0.28);
      S.box(0.03, 1.5, 0.03, '#6f7875', a, 0, -0.4);
    }
    tarp(S, ['#d9663a', '#e6b63c', '#2f6fa8', '#3f9a78', '#c2452d'][k]);
    for (let q = 0; q < 6; q++)
      S.box(
        0.13,
        0.07 + rnd() * 0.08,
        0.32,
        [
          ['#e8dcc0', '#c9b08a', '#d9a45c'],
          ['#c2452d', '#2b6f8f', '#f2c14e'],
          ['#6b4a33', '#8c5a3c', '#a5815c'],
          ['#ffffff', '#cfe0f0', '#a8cfe0'],
          ['#5fa650', '#e8743b', '#f2c14e'],
        ][k][q % 3],
        -0.4 + q * 0.16,
        0.37,
        0,
      );
    rect(x - 0.54, x + 0.54, 2.78, 3.32, 0.5);
  });
  bike(S.at(-9.7, 0.15, 4.6, 0.2), '#2f6fa8');
  disc(-9.7, 4.6, 0.2, 0.4);
  return stalls;
}
