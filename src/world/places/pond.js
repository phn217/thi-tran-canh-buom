// Ao sen, cầu gỗ, cây đa, ghế đá và bàn cờ trong sân đình.
import * as THREE from 'three';
import { POND, PIER, BANYAN } from '../map.js';
import { crown, disc } from '../solid.js';
import { BENCHES } from '../spots.js';

export function buildPond({ S, scene, rnd, pick, T }) {
  S.at(0, 0, 0, 0, false);
  S.box(8.2, 0.05, 8.2, '#b5cd93', 6, 0.1, 6);
  S.at(POND.x, 0.1, POND.z, 0, false);
  S.add(
    new THREE.LatheGeometry(
      [
        [2.8, 0.04],
        [2.78, 0.062],
        [2.52, 0.065],
        [2.5, 0.12],
        [2.3, 0.12],
        [2.28, 0.04],
      ].map(p => new THREE.Vector2(...p)),
      44,
    ),
    '#d3ccba',
  );
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(POND.r, 40).rotateX(-Math.PI / 2),
    new THREE.MeshPhongMaterial({ color: '#5aa6ab', shininess: 60, specular: '#25484a' }),
  );
  water.position.set(POND.x, 0.168, POND.z);
  water.receiveShadow = true;
  scene.add(water);
  for (let i = 0; i < 24; i++) {
    const a = i * 2.4 + 0.7,
      r = 0.5 + (i % 8) * 0.22,
      x = Math.cos(a) * r + 0.3,
      z = Math.sin(a) * r;
    if (x < -1.1 && Math.abs(z) < 0.6) continue;
    S.cyl(0.17 + rnd() * 0.07, 0.15, 0.012, pick(['#5d9c55', '#4c8c5a', '#6fae62']), x, 0.078, z, 10);
    if (i % 3 === 0) {
      S.cyl(0.008, 0.008, 0.2, '#5d9c55', x + 0.06, 0.17, z, 5);
      for (let k = 0; k < 6; k++)
        S.ball(0.05, '#fbf6ec', x + 0.06 + Math.cos(k * 1.05) * 0.035, 0.29, z + Math.sin(k * 1.05) * 0.035, 0.55, 1.1, 0.55, 0);
      S.ball(0.028, '#f2c14e', x + 0.06, 0.3, z, 1, 1, 1, 0);
    }
  }
  S.at(0, 0.1, 0, 0, false);
  for (let k = 0; k < 14; k++) S.box(0.1, 0.03, 0.4, k % 2 ? '#a5815c' : '#94714e', PIER.x0 + 0.12 + k * 0.118, 0.12, 6.7);
  for (const [x, z] of [
    [2.7, 6.48],
    [2.7, 6.92],
    [3.7, 6.48],
    [3.7, 6.92],
  ]) {
    S.cyl(0.03, 0.03, 0.5, '#6b4a33', x, 0.15, z, 6);
  }
  for (const b of BENCHES) {
    S.at(b.x, 0.15, b.z, b.a);
    S.box(0.86, 0.05, 0.26, '#cfc9b8', 0, 0.15, 0);
    for (const s of [-0.3, 0.3]) S.box(0.1, 0.15, 0.22, '#b5ae9c', s, 0, 0);
    S.box(0.86, 0.05, 0.05, '#cfc9b8', 0, 0.34, -0.12);
    for (const s of [-0.36, 0.36]) S.box(0.05, 0.2, 0.04, '#b5ae9c', s, 0.18, -0.12);
  }
  S.at(BANYAN.x, 0.1, BANYAN.z);
  S.cyl(0.24, 0.4, 1.5, '#7a5a40', 0, 0.75, 0, 9);
  for (let k = 0; k < 7; k++) {
    const a = k * 0.9;
    S.cyl(0.03, 0.09, 1.1, '#6b4a33', Math.cos(a) * 0.32, 0.5, Math.sin(a) * 0.32, 6, Math.sin(a) * -0.35, Math.cos(a) * 0.35);
    S.cyl(0.012, 0.012, 0.9, '#8a7358', Math.cos(a) * 0.85, 1.5, Math.sin(a) * 0.85, 5);
  }
  for (const [a, b, c, r] of [
    [0, 2.35, 0, 0.95],
    [0.85, 2.1, 0.3, 0.66],
    [-0.8, 2.05, 0.35, 0.68],
    [0.1, 2.05, -0.85, 0.66],
    [-0.2, 2.1, 0.9, 0.6],
    [0.3, 2.95, 0.1, 0.6],
  ])
    S.ball(r, pick(['#3f7a55', '#4c8c5a']), a, b, c, 1, 0.8, 1);
  crown(BANYAN.x, BANYAN.z, 1.5, 1.6, 3.5);
  S.cyl(0.62, 0.66, 0.16, '#cfc9b8', 0, 0.1, 0, 18);
  T.bush(2.25, 2.3, 1, 0.15);
  T.bush(9.8, 9.7, 1.1, 0.15);
  T.bush(2.3, 9.8, 1.1, 0.15);
  T.round(9.6, 2.35, 0.75);
  T.round(6.4, 2.6, 0.7);
  // bàn cờ trong sân đình
  S.at(7.88, 0.15, 3.35);
  S.cyl(0.16, 0.2, 0.16, '#cfc9b8', 0, 0.08, 0, 10);
  S.box(0.36, 0.03, 0.36, '#ddd6c4', 0, 0.17, 0);
  for (let k = 0; k < 9; k++)
    S.cyl(0.016, 0.016, 0.015, k % 2 ? '#c2452d' : '#24302f', -0.12 + (k % 3) * 0.12, 0.205, -0.12 + Math.floor(k / 3) * 0.12, 8);
  for (const s of [-0.26, 0.26]) S.cyl(0.09, 0.1, 0.15, '#b5ae9c', s, 0.075, 0, 10);
  disc(7.88, 3.35, 0.16, 0.3);
  return water;
}
