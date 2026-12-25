// Trường học, cột cờ và sân trường.
import * as THREE from 'three';
import { MAT } from '../build.js';
import { SCHOOL, GATE } from '../map.js';
import { disc, roof } from '../solid.js';
import { signMat } from '../signs.js';

const ROOF = '#b4452e';

export function buildSchool({ S, G, scene, T }) {
  S.at(0, 0, 0, 0, false);
  S.box(2.4, 0.05, 7.6, '#d9cfb6', 14.7, 0.1, -6.2);
  S.at(SCHOOL.x, 0.12, SCHOOL.z);
  G.at(SCHOOL.x, 0.12, SCHOOL.z, 0, false);
  const sw = SCHOOL.d,
    sl = SCHOOL.w;
  S.box(sw, 2.5, sl, '#f0c65a', 0, 0, 0);
  S.box(sw + 0.02, 0.22, sl + 0.02, '#a34d34', 0, 0, 0);
  S.box(sw + 0.1, 0.07, sl + 0.1, '#f3efe4', 0, 1.24, 0);
  S.box(sw + 0.1, 0.07, sl + 0.1, '#f3efe4', 0, 2.5, 0);
  S.gable(sw + 0.7, 0.8, sl + 0.5, ROOF, 0, 2.56, 0);
  for (const s of [-1, 1])
    for (let k = 0; k < 24; k++)
      S.box(1.9, 0.03, 0.035, '#963725', s * 0.92, 2.98, -sl / 2 + (sl * (k + 0.5)) / 24, 0, 0, -s * 0.41);
  for (let f = 0; f < 2; f++)
    for (let k = 0; k < 6; k++)
      for (const s of [-1, 1]) {
        const z = -sl / 2 + 0.62 + k * 1.23,
          y = f * 1.26;
        if (s < 0 && k === 2 && !f) continue;
        G.box(0.03, 0.56, 0.66, '#8fb0b0', (s * sw) / 2, y + 0.4, z);
        S.box(0.05, 0.04, 0.74, '#f3efe4', (s * sw) / 2, y + 0.36, z);
        S.box(0.045, 0.56, 0.02, '#0f5a55', (s * sw) / 2, y + 0.4, z);
        S.box(0.045, 0.02, 0.66, '#0f5a55', (s * sw) / 2, y + 0.7, z);
      }
  for (const z of [-1, 1])
    for (let f = 0; f < 2; f++) for (const x of [-0.7, 0.7]) G.box(0.6, 0.5, 0.03, '#8fb0b0', x, f * 1.26 + 0.44, (z * sl) / 2);
  S.box(0.06, 1, 0.8, '#7a4a2b', -sw / 2, 0.02, -1.24 + 0.62 - 0.62 + 1.1 * 0);
  S.box(0.06, 0.06, 0.9, '#f3efe4', -sw / 2 - 0.01, 1.02, -1.24);
  S.box(1.1, 0.05, 6.8, '#8a9896', -sw / 2 - 0.5, 1.16, 0, 0, 0, 0.12);
  roof(SCHOOL.x - sw / 2 - 1.06, SCHOOL.x - sw / 2, SCHOOL.z - 3.42, SCHOOL.z + 3.42, 1.2, 1.5); // hành lang trước lớp
  for (const z of [-3.2, -1.9, -0.55, 0.8, 2.1, 3.2]) S.cyl(0.04, 0.04, 1.1, '#f3efe4', -sw / 2 - 0.95, 0.55, z, 8);
  const school = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.4, 3), new THREE.MeshLambertMaterial({ color: '#0f5a55' }));
  school.material = [0, 1, 2, 3, 4, 5].map(k =>
    k === 1 ? signMat('TRƯỜNG LÀNG CÁNH BƯỚM', '#0f5a55', '#fff4d0', 1024, 136) : MAT.solid.clone(),
  );
  school.position.set(SCHOOL.x - sw / 2 - 0.06, 2.02, SCHOOL.z);
  scene.add(school);
  S.at(0, 0.1, 0);
  for (const [a, b] of [
    [-10, GATE.z - 0.75],
    [GATE.z + 0.75, -2.4],
  ]) {
    S.box(0.1, 0.34, b - a, '#efe8d6', GATE.x, 0, (a + b) / 2);
    S.box(0.13, 0.04, b - a, '#b4583c', GATE.x, 0.34, (a + b) / 2);
    for (let z = a + 0.1; z < b; z += 0.16) S.box(0.02, 0.22, 0.02, '#0f5a55', GATE.x, 0.38, z);
  }
  for (const s of [-1, 1]) {
    S.box(0.2, 1.2, 0.2, '#efe8d6', GATE.x, 0, GATE.z + s * 0.82);
    S.box(0.26, 0.06, 0.26, '#b4583c', GATE.x, 1.2, GATE.z + s * 0.82);
  }
  S.box(0.08, 0.2, 1.8, '#0f5a55', GATE.x, 1.3, GATE.z);
  S.cyl(0.02, 0.03, 2.8, '#d5dee0', 15.2, 1.4, -6.2, 8);
  S.cyl(0.2, 0.24, 0.12, '#cfc9b8', 15.2, 0.06, -6.2, 12);
  disc(15.2, -6.2, 0.2, 0.3);
  T.round(14.2, -9.3, 0.95);
  T.round(14.2, -3.1, 0.9);
  const flag = new THREE.Group(),
    star = new THREE.Shape(
      Array.from(
        { length: 10 },
        (_, k) =>
          new THREE.Vector2(
            Math.sin((k * Math.PI) / 5) * (k % 2 ? 0.035 : 0.09),
            Math.cos((k * Math.PI) / 5) * (k % 2 ? 0.035 : 0.09),
          ),
      ),
    );
  flag.add(new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.36), new THREE.MeshLambertMaterial({ color: '#da251d', side: 2 })));
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.ShapeGeometry(star), new THREE.MeshLambertMaterial({ color: '#ffde00', side: 2 }));
    m.position.z = s * 0.004;
    flag.add(m);
  }
  flag.position.set(15.49, 2.68, -6.2);
  scene.add(flag);
  return flag;
}
