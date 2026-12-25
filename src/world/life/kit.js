// Đồ dùng chung cho những thứ nhúc nhích: tạo nhiều bản của một khối, và đặt từng bản vào chỗ.
import * as THREE from 'three';
import { make, MAT } from '../build.js';

const O = new THREE.Object3D();
export const color = new THREE.Color();
export const inst = (scene, fn, n, mat = MAT.solid, shadow = true) => {
  const m = new THREE.InstancedMesh(fn.isBufferGeometry ? fn : make(fn).geometry(), mat, n);
  m.castShadow = shadow;
  m.frustumCulled = false;
  scene.add(m);
  return m;
};
export const put = (m, i, x, y, z, a = 0, s = 1, rx = 0, rz = 0) => {
  O.position.set(x, y, z);
  O.rotation.set(rx, a, rz, 'YXZ');
  O.scale.setScalar(s);
  O.updateMatrix();
  m.setMatrixAt(i, O.matrix);
};
