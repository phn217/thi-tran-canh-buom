// Bến xe ở ngã tư giữa.
import * as THREE from 'three';
import { STOP, XE_OM } from '../map.js';
import { groundY } from '../ground.js';
import { disc, rect, roof } from '../solid.js';
import { signMat } from '../signs.js';
import { bike } from '../street.js';

export function buildBusStop({ S, scene }) {
  S.at(STOP.x, 0.15, STOP.z);
  for (const [x, z] of [
    [-0.8, 0.3],
    [0.8, 0.3],
    [-0.8, -0.3],
    [0.8, -0.3],
  ]) {
    S.box(0.06, 1.25, 0.06, '#2f6f68', x, 0, z);
    disc(STOP.x + x, STOP.z + z, 0.04, 1.25);
  }
  S.box(1.9, 0.05, 0.95, '#0f5a55', 0, 1.25, 0, 0.06);
  roof(STOP.x - 0.97, STOP.x + 0.97, STOP.z - 0.5, STOP.z + 0.5, 1.37, 1.6);
  S.box(1.5, 0.05, 0.24, '#c9a26e', 0, 0.2, 0.18);
  S.box(1.5, 0.2, 0.04, '#c9a26e', 0, 0.3, 0.3);
  for (const x of [-0.6, 0.6]) S.box(0.05, 0.2, 0.2, '#6b4a33', x, 0, 0.18);
  rect(STOP.x - 0.75, STOP.x + 0.75, STOP.z + 0.06, STOP.z + 0.34, 1.2);
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.28, 0.04),
    [0, 1, 2, 3]
      .map(() => new THREE.MeshLambertMaterial({ color: '#0f5a55' }))
      .concat([signMat('BẾN XE', '#0f5a55', '#f2c14e', 512, 120), signMat('BẾN XE', '#0f5a55', '#f2c14e', 512, 120)]),
  );
  sign.position.set(STOP.x, 1.52, STOP.z - 0.36);
  scene.add(sign);
  /* Ba chiếc xe ôm đậu cạnh ghế chờ, chừa lối đi trên vỉa hè */
  const [first, , last] = XE_OM,
    y = groundY(first.x, first.z);
  S.at((first.x + last.x) / 2, y, first.z);
  S.box(1.7, 0.012, 1.02, '#d8cdb6', 0, 0, 0);
  ['#c2452d', '#2f6fa8', '#e0a93a'].forEach((color, k) => {
    const { x, z, a } = XE_OM[k];
    bike(S.at(x, y, z, a), color);
    disc(x, z, 0.19, 0.4);
  });
}
