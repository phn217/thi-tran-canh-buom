// Đường sá: mặt đường, vỉa hè gạch bông, vạch qua đường, cột điện, đèn, cây và những thứ nhỏ dọc phố.
import * as THREE from 'three';
import { mulberry } from '../sim/rng.js';
import { ROADS, LANE, WALK, HOUSES, DEPTH } from './map.js';
import { crown, disc, frond, rect } from './solid.js';
import { lit } from './tags.js';
import { canvasTexture, drawTile, make, MAT } from './build.js';

export const LAMPS = []; // chỗ có đèn đường, để đặt nguồn sáng ban đêm
export const lamps = () => LAMPS.filter(lit);
const SPANS = [
  [-21.5, -12],
  [-12, 0],
  [0, 12],
  [12, 21.5],
];

export function buildStreet(S, G, L, scene) {
  const rnd = mulberry(33),
    pick = a => a[Math.floor(rnd() * a.length)];
  /* Lòng đường */
  S.at(0, 0, 0, 0, false);
  for (const r of ROADS) {
    S.box(43, 0.012, LANE * 2, '#838b88', 0, 0.094, r);
    S.box(LANE * 2, 0.013, 43, '#838b88', r, 0.094, 0);
  }
  for (let k = 0; k < 90; k++) {
    const r = pick(ROADS),
      p = (rnd() - 0.5) * 42,
      o = (rnd() - 0.5) * 1.5,
      c = pick(['#7a827f', '#8c9490', '#7d8582']),
      a = 0.3 + rnd() * 1.1,
      b = 0.2 + rnd() * 0.3;
    rnd() < 0.5 ? S.box(a, 0.0006, b, c, p, 0.1064, r + o) : S.box(b, 0.0006, a, c, r + o, 0.1064, p);
  }
  for (const r of ROADS)
    for (let p = -21; p < 21; p += 0.9) {
      const near = Math.min(...ROADS.map(q => Math.abs(p + 0.2 - q)));
      if (near < 1.9) continue;
      S.box(0.42, 0.003, 0.045, '#e9e4d2', p + 0.2, 0.108, r);
      S.box(0.045, 0.003, 0.42, '#e9e4d2', r, 0.108, p + 0.2);
    }
  for (const a of ROADS)
    for (const b of ROADS)
      for (const s of [-1, 1])
        for (let k = 0; k < 7; k++) {
          const o = -0.78 + k * 0.26;
          S.box(0.42, 0.003, 0.14, '#f0ecdf', a + s * 1.32, 0.109, b + o);
          S.box(0.14, 0.003, 0.42, '#f0ecdf', a + o, 0.109, b + s * 1.32);
        }
  for (const [x, z] of [
    [4.2, 0.1],
    [-7, -0.2],
    [-12.2, 5],
    [0.2, -7.5],
    [12.1, -4],
    [-3, 12.2],
    [6.5, -12.1],
  ]) {
    S.cyl(0.16, 0.16, 0.006, '#5b6362', x, 0.108, z, 14);
    S.cyl(0.12, 0.12, 0.007, '#6d7674', x, 0.108, z, 14);
  }

  /* Vỉa hè gạch bông, mép vỉa */
  const strips = [],
    strip = (x0, x1, z0, z1) => strips.push([x0, x1, z0, z1]);
  for (const r of ROADS)
    for (const s of [-1, 1])
      for (const [a, b] of SPANS) {
        const lo = ROADS.includes(a) ? a : a - WALK,
          hi = ROADS.includes(b) ? b : b + WALK,
          i = r + s * LANE,
          o = r + s * WALK,
          [n, f] = i < o ? [i, o] : [o, i];
        strip(Math.max(-21.5, lo + LANE), Math.min(21.5, hi - LANE), n, f);
        if (hi - WALK > lo + WALK) strip(n, f, Math.max(-21.5, lo + WALK), Math.min(21.5, hi - WALK));
        S.box(
          Math.min(21.5, hi - LANE) - Math.max(-21.5, lo + LANE),
          0.052,
          0.05,
          '#c9c3b2',
          (Math.min(21.5, hi - LANE) + Math.max(-21.5, lo + LANE)) / 2,
          0.1,
          i + s * 0.025,
        );
        S.box(
          0.05,
          0.052,
          Math.min(21.5, hi - LANE) - Math.max(-21.5, lo + LANE),
          '#c9c3b2',
          i + s * 0.025,
          0.1,
          (Math.min(21.5, hi - LANE) + Math.max(-21.5, lo + LANE)) / 2,
        );
      }
  const P = [],
    U = [],
    N = [],
    I = [],
    T = 0.46;
  strips.forEach(([x0, x1, z0, z1], k) => {
    P.push(x0, 0.15, z1, x1, 0.15, z1, x1, 0.15, z0, x0, 0.15, z0);
    U.push(x0 / T, -z1 / T, x1 / T, -z1 / T, x1 / T, -z0 / T, x0 / T, -z0 / T);
    for (let q = 0; q < 4; q++) N.push(0, 1, 0);
    I.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setIndex(I);
  const tile = canvasTexture(256, 256, x => drawTile(x, 256, ['#e3dccb', '#c4d2c9', '#dcc7ae', '#c9866a']), true),
    walk = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tile }));
  walk.receiveShadow = true;
  scene.add(walk);

  /* Ruột các khu phố: hẻm sau nhà */
  S.at(0, 0, 0, 0, false);
  for (const x of [-6, 6]) {
    S.box(8.2, 0.05, 8.2, '#cbc5b2', x, 0.1, -6);
    S.box(8.2, 0.006, 0.9, '#d8d2c0', x, 0.15, -6);
    for (let k = 0; k < 26; k++)
      S.box(
        0.16 + rnd() * 0.3,
        0.004,
        0.12 + rnd() * 0.2,
        pick(['#bdb7a4', '#d3cdba', '#a9bb8c']),
        x - 4 + rnd() * 8,
        0.152,
        -7.3 + rnd() * 2.6,
      );
  }

  /* Cột điện, dây, đèn đường */
  const wires = [],
    link = (a, b, sag) => {
      const m = a.clone().lerp(b, 0.5);
      m.y -= sag;
      const pts = new THREE.QuadraticBezierCurve3(a, m, b).getPoints(8);
      for (let k = 0; k < 8; k++) wires.push(pts[k], pts[k + 1]);
    };
  const pole = (x, z, ax) => {
    S.at(x, 0.1, z);
    S.box(0.1, 3.3, 0.1, '#b5b2a6', 0, 0, 0);
    S.box(ax ? 0.06 : 0.8, 0.05, ax ? 0.8 : 0.06, '#6f7875', 0, 3, 0);
    S.box(0.16, 0.22, 0.12, '#8a9896', 0, 1.5, ax ? 0.09 : 0);
    S.box(0.12, 0.16, 0.012, '#fff4d0', 0, 1, 0.056);
    S.box(0.09, 0.1, 0.012, pick(['#2f6fa8', '#c2452d', '#e0a93a']), 0, 0.78, 0.056);
    disc(x, z, 0.08, 3);
  };
  for (const z of [1.72, -10.28, 13.72]) {
    let prev = null;
    for (const x of [-20, -14.4, -10.4, -5.2, -1.72, 1.72, 6, 10.4, 14.4, 20]) {
      if (z === 1.72 && Math.abs(x) === 5.2) continue;
      pole(x, z, 1);
      if (prev !== null)
        for (const o of [-0.34, 0, 0.34])
          link(new THREE.Vector3(prev, 3.14, z + o), new THREE.Vector3(x, 3.14, z + o), 0.24 + Math.abs(o) * 0.5);
      prev = x;
    }
  }
  for (const x of [-10.28, 1.72])
    for (const [a, b] of [
      [-10.28, 1.72],
      [1.72, 13.72],
    ])
      link(new THREE.Vector3(x === 1.72 ? 1.72 : -10.4, 3.1, a), new THREE.Vector3(x === 1.72 ? 1.72 : -10.4, 3.1, b), 0.8);
  for (const h of HOUSES)
    if (h.id % 2 && h.ry === 0 && h.z > -3)
      link(new THREE.Vector3(h.x + 0.2, 2.3, h.z + 0.02), new THREE.Vector3(h.x < 0 ? -5.2 : 6, 3.05, 1.72), 0.3);
  scene.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(wires),
      new THREE.LineBasicMaterial({ color: '#24302f', transparent: true, opacity: 0.6 }),
    ),
  );

  const lamp = (x, z, dx, dz) => {
    S.at(x, 0.15, z);
    S.cyl(0.025, 0.035, 2, '#2f4a48', 0, 1, 0, 8);
    S.cyl(0.06, 0.07, 0.1, '#2f4a48', 0, 0.05, 0, 8);
    S.box(dx ? 0.46 : 0.03, 0.03, dz ? 0.46 : 0.03, '#2f4a48', dx * 0.22, 1.98, dz * 0.22);
    L.at(x, 0.15, z, 0, false);
    S.cone(0.11, 0.09, '#2f4a48', dx * 0.42, 1.96, dz * 0.42, 12);
    L.ball(0.06, '#fff0c8', dx * 0.42, 1.9, dz * 0.42);
    LAMPS.push({ x: x + dx * 0.42, z: z + dz * 0.42 });
    disc(x, z, 0.06, 2);
  };
  for (const x of [-8.4, -3.4, 4.6, 8.6]) {
    lamp(x, -1.12, 0, 1);
    lamp(x, 1.12, 0, -1);
    lamp(x, -10.88, 0, -1);
    lamp(x, 10.88, 0, 1);
  }
  for (const z of [-8, -4, 4, 8]) {
    lamp(-10.88, z, -1, 0);
    lamp(1.12, z, -1, 0);
    lamp(10.88, z, 1, 0);
  }
  lamp(-16.5, -13.12, 0, 1);
  lamp(16, -10.88, 0, -1);
  lamp(16, 1.12, 0, -1);
  lamp(-16, 1.12, 0, -1);

  /* Thùng rác, xe máy dựng, ghế đá trên vỉa hè */
  for (const [x, z, a] of [
    [-1.35, 2.9, 0],
    [1.4, -9.4, 0],
    [10.6, -9, 0],
    [-10.6, 9.4, 0],
    [2.6, 10.6, 0],
  ]) {
    S.at(x, 0.15, z, a);
    S.box(0.2, 0.3, 0.2, '#2f8a57', 0, 0, 0);
    S.box(0.23, 0.04, 0.23, '#24704a', 0, 0.3, 0);
    disc(x, z, 0.13, 0.4);
  }
  const spots = [
    ...Array.from({ length: 5 }, (_, i) => [-9 + i * 0.3, 10.5, Math.PI]),
    ...Array.from({ length: 4 }, (_, i) => [10.35, 3 + i * 0.3, Math.PI / 2]),
    ...Array.from({ length: 4 }, (_, i) => [13.2, -8.8 + i * 0.32, Math.PI / 2]),
    [6.2, -11.2, 1.5],
    [-15.7, -13.2, 1.4],
    [-4.2, -13.2, 1.7],
    [-13.1, -6, 0.1],
    [3.4, 13.2, 1.5],
  ];
  const cols = ['#c2452d', '#2f6fa8', '#24302f', '#e8ecea', '#2f8a7f', '#e0a93a'];
  spots.forEach(([x, z, a], k) => {
    bike(S.at(x, 0.15, z, a), cols[k % 6]);
    disc(x, z, 0.17, 0.4);
  });
}
/* Xe máy, đầu xe hướng +z */
export function bike(s, col) {
  for (const z of [-0.24, 0.24]) {
    s.add(WHEEL, '#24302f', 0, 0.12, z, 0, Math.PI / 2);
    s.cyl(0.05, 0.05, 0.03, '#aab6b8', 0, 0.12, z, 8, 0, Math.PI / 2);
  }
  s.box(0.1, 0.12, 0.34, col, 0, 0.13, -0.04);
  s.box(0.13, 0.05, 0.32, '#24302f', 0, 0.27, -0.1);
  s.box(0.1, 0.22, 0.05, col, 0, 0.15, 0.17, -0.35);
  s.box(0.26, 0.02, 0.02, '#6f7875', 0, 0.42, 0.12);
  s.ball(0.045, '#fff4d0', 0, 0.37, 0.19);
  s.box(0.03, 0.05, 0.04, '#c2452d', 0, 0.24, -0.28);
  for (const x of [-0.12, 0.12]) s.box(0.012, 0.07, 0.012, '#6f7875', x, 0.43, 0.12);
}
const WHEEL = new THREE.TorusGeometry(0.105, 0.026, 6, 14);

/* Cây: ba dáng */
export function trees(S, rnd) {
  const pick = a => a[Math.floor(rnd() * a.length)];
  return {
    round(x, z, s = 1, solid = true) {
      const up = Math.max(0, 1.04 - 0.91 * s), // cây nhỏ thì thân cao thêm, để tán không chạm đầu người đi dưới gốc
        trunk = 1.1 * s + up;
      S.at(x, 0.1, z, rnd() * 6);
      S.cyl(0.05 * s, 0.085 * s, trunk, '#7a5a40', 0, trunk / 2, 0, 6);
      const c = pick(['#4c8c5a', '#5d9c55', '#3f7a55', '#6aa35c']);
      S.ball(0.5 * s, c, 0, 1.45 * s + up, 0, 1, 0.85, 1);
      S.ball(0.34 * s, c, 0.32 * s, 1.25 * s + up, 0.14 * s);
      S.ball(0.32 * s, c, -0.28 * s, 1.3 * s + up, -0.16 * s);
      S.ball(0.28 * s, pick(['#6aa35c', '#5d9c55']), 0.05 * s, 1.75 * s + up, 0.1 * s);
      if (!solid) return;
      disc(x, z, 0.1 * s, 1);
      crown(x, z, 0.64 * s, 0.1 + 0.91 * s + up, 0.1 + 2.03 * s + up);
    },
    palm(x, z, s = 1) {
      const a = rnd() * 6,
        b = (rnd() - 0.5) * 0.16;
      S.at(x, 0.1, z, a);
      for (let k = 0; k < 6; k++)
        S.cyl(
          0.05 * s,
          0.06 * s,
          0.42 * s,
          k % 2 ? '#94805f' : '#8a7358',
          b * k * k * 0.12,
          (0.2 + k * 0.4) * s,
          0,
          7,
          0,
          -b * k * 0.24,
        );
      const tx = b * 36 * 0.13,
        ty = 2.45 * s;
      for (let k = 0; k < 9; k++) {
        const t = (k / 9) * 6.283;
        for (let q = 0; q < 3; q++)
          S.add(
            LEAF,
            q % 2 ? '#4f9358' : '#5da562',
            tx + Math.cos(t) * (0.16 + q * 0.27) * s,
            ty + (0.1 - q * q * 0.1) * s,
            -Math.sin(t) * (0.16 + q * 0.27) * s,
            0,
            t,
            -0.15 - q * 0.5,
            0.34 * s,
            0.02,
            0.13 * s,
          );
      }
      for (let k = 0; k < 3; k++) S.ball(0.07 * s, '#7d9c45', tx + Math.cos(k * 2.1) * 0.09, ty - 0.08, Math.sin(k * 2.1) * 0.09);
      disc(x, z, 0.08, 2);
      frond(x, z, 1.05 * s, 0.1 + 1.9 * s, 0.1 + 2.75 * s);
    },
    banana(x, z) {
      S.at(x, 0.1, z, rnd() * 6);
      S.cyl(0.05, 0.08, 0.8, '#a9b96a', 0, 0.4, 0, 7);
      for (let k = 0; k < 7; k++) {
        const t = k * 2.4;
        S.add(
          LEAF,
          pick(['#7dbb5b', '#6aa94e']),
          Math.cos(t) * 0.26,
          0.98 + (k % 3) * 0.1,
          -Math.sin(t) * 0.26,
          0,
          t,
          0.35 - (k % 3) * 0.3,
          0.6,
          0.015,
          0.2,
        );
      }
      disc(x, z, 0.08, 1);
      crown(x, z, 0.5, 1, 1.4);
    },
    bush(x, z, s = 1, y = 0.1) {
      S.at(x, y, z, rnd() * 6);
      const c = pick(['#4c8c5a', '#5d9c55', '#6aa35c']);
      S.ball(0.2 * s, c, 0, 0.14 * s, 0, 1.2, 0.9, 1, 0);
      S.ball(0.15 * s, c, 0.17 * s, 0.1 * s, 0.05 * s, 1, 1, 1, 0);
    },
  };
}
const LEAF = new THREE.BoxGeometry(1, 1, 1);
