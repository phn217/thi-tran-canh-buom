// Khói bếp bay lên từ những nhà đang nấu ăn.
import * as THREE from 'three';
import { put } from './kit.js';

export function createSmoke(scene) {
  /* Khói bếp */
  const NS = 30,
    smoke = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(0.06, 1),
      new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.32, depthWrite: false }),
      NS,
    );
  smoke.frustumCulled = false;
  scene.add(smoke);
  let vents = [];
  let time = 0;
  return {
    vents(v) {
      vents = v;
    },
    step(dt) {
      time += dt;
      for (let i = 0; i < NS; i++) {
        const v = vents[i % Math.max(1, vents.length)],
          t = (time * 0.34 + (i / NS) * 3.7) % 1;
        if (v)
          put(
            smoke,
            i,
            v.x + Math.sin(t * 5 + i) * 0.05,
            v.y + t * 0.75,
            v.z + Math.cos(t * 4 + i) * 0.04,
            0,
            (0.35 + t * 1.5) * (1 - t * t),
          );
        else put(smoke, i, 0, -9, 0, 0, 0.001);
      }
      smoke.instanceMatrix.needsUpdate = true;
    },
  };
}
