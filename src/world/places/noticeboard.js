// Bảng tin và loa phường.
import * as THREE from 'three';
import { BOARD } from '../map.js';
import { disc } from '../solid.js';

const ROOF = '#b4452e';

export function buildBoard({ S }) {
  S.at(BOARD.x, 0.15, BOARD.z, BOARD.a);
  for (const x of [-0.55, 0.55]) S.box(0.07, 1.15, 0.07, '#8a5f3c', x, 0, 0);
  S.box(1.24, 0.74, 0.06, '#8a5f3c', 0, 0.42, 0);
  S.box(1.12, 0.62, 0.07, '#1f5c4a', 0, 0.48, 0.004);
  S.box(1.4, 0.05, 0.3, ROOF, 0, 1.17, 0.04, 0.2);
  S.box(0.34, 0.4, 0.075, '#ffffff', -0.32, 0.6, 0.006, 0, 0, 0.04);
  S.box(0.26, 0.22, 0.075, '#ffe9a6', 0.05, 0.76, 0.006, 0, 0, -0.05);
  S.box(0.26, 0.24, 0.075, '#fde3d6', 0.06, 0.5, 0.006);
  S.box(0.24, 0.34, 0.075, '#d9efe6', 0.38, 0.62, 0.006, 0, 0, -0.03);
  for (let k = 0; k < 4; k++) S.box(0.24, 0.014, 0.078, '#8a9896', -0.32, 0.68 + k * 0.05, 0.007);
  disc(BOARD.x, BOARD.z, 0.4, 0.5);
  S.at(-1.8, 0.15, 1.8);
  S.cyl(0.03, 0.04, 2.6, '#6f7875', 0, 1.3, 0, 8);
  for (const a of [0.6, 2.6, 4.6])
    S.add(new THREE.ConeGeometry(0.2, 0.38, 12, 1), '#e8ecea', Math.cos(a) * 0.22, 2.45, Math.sin(a) * 0.22, 0, -a, 1.57);
}
