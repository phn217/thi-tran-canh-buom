// Làm trong mờ một công trình, để xem trước nó nằm ở đâu, to cỡ nào.
import * as THREE from 'three';
import { MAT } from '../build.js';

const faint = new Map(); // chất liệu gốc: bản trong mờ của nó
function soften(m) {
  if (faint.has(m)) return faint.get(m);
  const o = m.clone();
  Object.assign(o, { transparent: true, opacity: 0.8, depthWrite: true });
  if (o.emissive) {
    o.emissive = new THREE.Color('#fff6d8');
    o.emissiveIntensity = 0.16;
    o.emissiveMap = null;
  }
  faint.set(m, o);
  return o;
}
export function ghost(group, on) {
  group.traverse(m => {
    if (!m.isMesh) return;
    const real = (m.userData.real ??= m.material);
    m.userData.shade ??= m.castShadow;
    m.material = on ? soften(real) : real;
    m.castShadow = !on && m.userData.shade && real !== MAT.glow && real !== MAT.lamp;
  });
}
