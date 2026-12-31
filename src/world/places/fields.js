// Ruộng lúa và cây cối quanh rìa thị trấn.
import * as THREE from 'three';
import { Builder, MAT, make } from '../build.js';
import { rect, disc } from '../solid.js';
import { trees } from '../street.js';
import { TAGS, withTag } from '../tags.js';

export const ORCHARD = 'vuon'; // công tắc của vườn cây sau trường

const TUFT = (() => {
  const b = make(s => {
    for (let k = 0; k < 3; k++)
      s.add(
        new THREE.ConeGeometry(0.035, 0.26, 3),
        '#ffffff',
        Math.cos(k * 2.1) * 0.04,
        0.12,
        Math.sin(k * 2.1) * 0.04,
        Math.sin(k * 2.1) * 0.25,
        0,
        -Math.cos(k * 2.1) * 0.25,
      );
  });
  return b.geometry();
})();

export function buildFields({ S, scene, rnd, pick, T }) {
  const rice = (x0, x1, z0, z1, ripe) => {
    const cx = (x0 + x1) / 2,
      cz = (z0 + z1) / 2;
    S.at(0, 0, 0, 0, false);
    S.box(x1 - x0, 0.012, z1 - z0, ripe ? '#b9a24a' : '#8fae6a', cx, 0.1, cz);
    S.box(x1 - x0 + 0.16, 0.06, 0.1, '#a98f63', cx, 0.1, z0);
    S.box(x1 - x0 + 0.16, 0.06, 0.1, '#a98f63', cx, 0.1, z1);
    S.box(0.1, 0.06, z1 - z0, '#a98f63', x0, 0.1, cz);
    S.box(0.1, 0.06, z1 - z0, '#a98f63', x1, 0.1, cz);
    for (let z = z0 + 0.28; z < z1 - 0.1; z += 0.34)
      for (let x = x0 + 0.22; x < x1 - 0.1; x += 0.3)
        S.add(
          TUFT,
          ripe ? pick(['#d8bd52', '#cfb045', '#e0c763']) : pick(['#8fbf4d', '#9ac957', '#7fb045']),
          x + (rnd() - 0.5) * 0.08,
          0.11,
          z + (rnd() - 0.5) * 0.08,
          0,
          rnd() * 3,
          0,
          1,
          0.8 + rnd() * 0.5,
          1,
        );
  };
  rice(-20.6, -14.2, 14.5, 20.7, 0);
  rice(-10, -6.4, 14.5, 20.7, 1);
  rice(-6, -2, 14.5, 20.7, 0);
  rice(2, 6, 14.5, 20.7, 1);
  rice(6.4, 10, 14.5, 20.7, 0);
  rice(14.2, 20.6, 14.5, 20.7, 1);
  rice(-21, -17.4, 2.2, 10, 0);
  S.at(8.1, 0.1, 19.6);
  for (const [x, z] of [
    [-0.45, -0.35],
    [0.45, -0.35],
    [-0.45, 0.35],
    [0.45, 0.35],
  ])
    S.cyl(0.03, 0.03, 0.9, '#8a6a48', x, 0.45, z, 6);
  S.box(1.05, 0.04, 0.85, '#a5815c', 0, 0.3, 0);
  S.gable(1.25, 0.42, 1.3, '#c9a95c', 0, 0.88, 0);
  rect(7.55, 8.65, 19.1, 20.1, 1);
  S.at(-4.2, 0.1, 17.6);
  S.cyl(0.02, 0.02, 0.95, '#8a6a48', 0, 0.47, 0, 6);
  S.box(0.7, 0.03, 0.03, '#8a6a48', 0, 0.6, 0);
  S.box(0.26, 0.34, 0.08, '#2b6f8f', 0, 0.36, 0);
  S.ball(0.09, '#e8dcc0', 0, 0.82, 0);
  S.cone(0.2, 0.13, '#ecd9a4', 0, 0.93, 0, 12);
  /* Vườn cây sau trường nằm riêng một nhóm, vì chỗ đó có thể được xây thành thư viện hay trạm xá */
  const orchard = new Builder(),
    Q = trees(orchard, rnd);
  withTag(ORCHARD, () => {
    for (const [x, z, s] of [
      [14.8, -14.6, 1.2],
      [16.6, -15.6, 1.4],
      [18.6, -14.4, 1.1],
      [15.6, -17.8, 1.3],
      [18, -18.4, 1.2],
      [20, -16.8, 1.3],
    ])
      Q.round(x, z, s);
  });
  TAGS[ORCHARD] = true;
  const garden = orchard.mesh(MAT.solid);
  scene.add(garden);
  /* Vườn quanh rìa */
  for (const [x, z, s] of [
    [-19.4, -3, 1.1],
    [-18, -5, 1.3],
    [-19.6, -7.6, 1.2],
    [-18, -9.4, 1],
    [20.4, -9, 1.2],
    [20.2, -3, 1.1],
  ])
    T.round(x, z, s);
  for (const [x, z] of [
    [-17.4, -3.8],
    [-17.3, -7.2],
    [-20, -5.6],
    [-17.2, 8.8],
    [17, -13.4],
    [-17.3, 3.4],
  ])
    T.banana(x, z);
  for (let i = 0; i < 14; i++) T.round(-19.6 + i * 2.75 + rnd() * 0.6, -19.2 - rnd() * 1.2, 1 + rnd() * 0.5);
  for (const x of [-9, -5.2, -2.7, 3, 5.6, 9]) {
    T.round(x, -6 + (rnd() - 0.5) * 0.5, 0.72 + rnd() * 0.2);
  }
  for (const [x, z] of [
    [-7, -6.4],
    [4.3, -5.7],
    [7.3, -6.3],
  ])
    T.banana(x, z);
  S.at(-3.9, 0.15, -6.1);
  S.cyl(0.3, 0.32, 0.34, '#b5ae9c', 0, 0.17, 0, 14);
  S.cyl(0.24, 0.24, 0.02, '#3a5a60', 0, 0.34, 0, 14);
  for (const s of [-1, 1]) S.box(0.04, 0.6, 0.04, '#8a6a48', s * 0.28, 0.3, 0);
  S.box(0.64, 0.04, 0.04, '#8a6a48', 0, 0.88, 0);
  disc(-3.9, -6.1, 0.34, 0.5);
  return garden;
}
