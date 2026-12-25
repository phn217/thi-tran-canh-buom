// Đình làng, mặt nhìn ra ao.
import * as THREE from 'three';
import { DINH } from '../map.js';
import { disc, roof } from '../solid.js';

/* Mái ngói đình: đầu đao cong lên ở bốn góc */
function curvedRoof(w, d, h, lift) {
  const n = 12,
    P = [],
    I = [],
    top = d * 0.5;
  for (const s of [-1, 1]) {
    const o = P.length / 3;
    for (let a = 0; a <= n; a++)
      for (let b = 0; b <= 5; b++) {
        const u = (a / n) * 2 - 1,
          v = b / 5,
          e = v * v * Math.abs(u) ** 4 * lift;
        P.push(u * (w * 0.36 + w * 0.14 * v), h * (1 - v) ** 1.25 + e, s * v * top);
      }
    for (let a = 0; a < n; a++)
      for (let b = 0; b < 5; b++) {
        const i = o + a * 6 + b;
        s > 0 ? I.push(i, i + 1, i + 6, i + 1, i + 7, i + 6) : I.push(i, i + 6, i + 1, i + 1, i + 6, i + 7);
      }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  const N = [...g.attributes.normal.array],
    k = P.length / 3; // mặt dưới mái có pháp tuyến riêng
  g.setAttribute('position', new THREE.Float32BufferAttribute([...P, ...P.map((v, i) => (i % 3 === 1 ? v - 0.03 : v))], 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute([...N, ...N.map(v => -v)], 3));
  const J = [];
  for (let i = 0; i < I.length; i += 3) J.push(I[i] + k, I[i + 2] + k, I[i + 1] + k);
  g.setIndex([...I, ...J]);
  return g;
}

export function buildTemple({ S, L }) {
  S.at(DINH.x, 0.15, DINH.z, -Math.PI / 2);
  const dw = DINH.w,
    dd = DINH.d;
  S.box(dw + 0.16, 0.16, dd + 0.3, '#cfc9b8', 0, 0, 0.05);
  S.box(dw * 0.5, 0.08, 0.3, '#ddd6c4', 0, 0, dd / 2 + 0.3);
  S.box(dw - 0.3, 1.08, dd - 0.62, '#f0dfb8', 0, 0.16, -0.22);
  S.box(dw - 0.28, 0.2, dd - 0.6, '#a34d34', 0, 0.16, -0.22);
  for (let k = 0; k < 6; k++) {
    const x = -dw / 2 + 0.16 + ((dw - 0.32) * k) / 5;
    S.cyl(0.06, 0.065, 1.1, '#8c2f1d', x, 0.71, dd / 2 - 0.1, 10);
    S.cyl(0.09, 0.1, 0.08, '#cfc9b8', x, 0.2, dd / 2 - 0.1, 10);
  }
  for (const x of [-0.86, 0, 0.86]) {
    S.box(0.62, 0.86, 0.03, '#7a3423', x, 0.16, dd / 2 - 0.52);
    for (let k = 0; k < 4; k++) S.box(0.012, 0.7, 0.036, '#c98a3f', x - 0.2 + k * 0.13, 0.26, dd / 2 - 0.515);
  }
  L.at(DINH.x, 0.15, DINH.z, -Math.PI / 2, false);
  for (const x of [-0.95, 0.95]) {
    S.box(0.01, 0.16, 0.01, '#24302f', x, 1.02, dd / 2 - 0.1);
    L.ball(0.08, '#e8553b', x, 0.96, dd / 2 - 0.1, 1, 1.2, 1);
  }
  S.box(1, 0.2, 0.04, '#8c2f1d', 0, 1.06, dd / 2 - 0.06);
  S.box(0.9, 0.12, 0.05, '#f2c14e', 0, 1.1, dd / 2 - 0.056);
  S.add(curvedRoof(dw + 1, dd + 0.9, 0.85, 0.34), '#a8402b', 0, 1.24, 0);
  roof(DINH.x - 1.3, DINH.x + 1.3, DINH.z - 2, DINH.z + 2, 1.36, 2.3);
  S.box(dw * 0.72, 0.1, 0.1, '#e8dcc0', 0, 2.05, 0);
  for (const s of [-1, 1]) {
    S.ball(0.09, '#2f8a7f', s * dw * 0.34, 2.2, 0, 1.6, 1, 0.6, 0);
    S.ball(0.06, '#2f8a7f', s * dw * 0.27, 2.24, 0, 1.2, 1.4, 0.6, 0);
  }
  S.ball(0.08, '#f2c14e', 0, 2.24, 0);
  S.at(8, 0.15, 4.7);
  S.cyl(0.12, 0.08, 0.2, '#8a7358', 0, 0.2, 0, 10);
  S.cyl(0.13, 0.13, 0.03, '#6b5a4a', 0, 0.31, 0, 10);
  S.box(0.2, 0.1, 0.2, '#cfc9b8', 0, 0, 0);
  for (let k = 0; k < 4; k++) S.box(0.008, 0.14, 0.008, '#c2452d', -0.04 + k * 0.027, 0.32, (k % 2) * 0.03);
  disc(8, 4.7, 0.14, 0.4);
  S.at(0, 0, 0, 0, false);
  S.box(0.95, 0.006, 3.4, '#ddd6c4', 7.72, 0.15, 4.7);
  S.box(0.6, 0.006, 1.6, '#ddd6c4', 7.72, 0.15, 2.4);
}
