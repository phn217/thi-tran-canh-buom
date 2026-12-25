// Sân bóng và con kênh.
import * as THREE from 'three';
import { PITCH } from '../map.js';

export function buildPitch({ S, scene, rnd, T }, water) {
  S.at(0, 0, 0, 0, false);
  S.box(PITCH.w + 0.5, 0.012, PITCH.d + 0.6, '#c9b48a', PITCH.x, 0.1, PITCH.z);
  S.box(PITCH.w, 0.004, 0.04, '#f0ecdf', PITCH.x, 0.112, PITCH.z);
  for (const s of [-1, 1]) {
    S.box(PITCH.w, 0.004, 0.04, '#f0ecdf', PITCH.x, 0.112, PITCH.z + (s * PITCH.d) / 2);
    S.box(0.04, 0.004, PITCH.d, '#f0ecdf', PITCH.x + (s * PITCH.w) / 2, 0.112, PITCH.z);
    S.at(PITCH.x, 0.11, PITCH.z + s * (PITCH.d / 2 + 0.05));
    for (const x of [-0.55, 0.55]) S.cyl(0.025, 0.025, 0.7, '#c9a26e', x, 0.35, 0, 6);
    S.cyl(0.025, 0.025, 1.14, '#c9a26e', 0, 0.7, 0, 6, 0, Math.PI / 2);
    S.at(0, 0, 0, 0, false);
  }
  S.ball(0.07, '#ffffff', PITCH.x + 0.4, 0.19, PITCH.z + 0.8);
  const canal = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.02, 9.9), water.material);
  canal.position.set(19.4, 0.11, 6.6);
  scene.add(canal);
  for (const x of [17.98, 20.82]) S.box(0.14, 0.06, 9.9, '#b5a98c', x, 0.09, 6.6);
  S.at(18.8, 0.12, 5.2, 0.15);
  S.box(0.36, 0.08, 1.3, '#6b4a33', 0, 0, 0);
  for (const s of [-1, 1]) S.box(0.04, 0.16, 1.4, '#8a5a3c', s * 0.19, 0.03, 0, 0, 0, -s * 0.25);
  for (const s of [-1, 1]) S.box(0.3, 0.04, 0.3, '#8a5a3c', 0, 0.1, s * 0.72, -s * 0.5);
  S.box(0.34, 0.025, 0.12, '#a5815c', 0, 0.14, 0.1);
  for (let i = 0; i < 5; i++) T.palm(17.5, 2.6 + i * 1.95 + rnd() * 0.3, 0.9 + rnd() * 0.25);
}
