// Nền đất, bãi cát, ruộng, mặt nước.
import * as THREE from 'three';
import { SIZE } from '../../area.js';
import { soil, water } from '../../ground.js';
import { slab } from './shapes.js';

export const WATER = new THREE.MeshPhongMaterial({ color: '#5aa6ab', shininess: 60, specular: '#25484a' });
const EARTH = '#8a5f45',
  GRASS = '#b5cd93';

export function landKit(K) {
  const { S, scene, cx, cz } = K,
    flat = () => K.at(0, 0, 0, 0, false);
  const pond = (geometry, y, mat) => {
    const m = new THREE.Mesh(geometry.rotateX(-Math.PI / 2), mat);
    m.position.set(cx, y, cz);
    m.receiveShadow = true;
    scene.add(m);
    return m;
  };
  /* Cả vùng là đất */
  K.slab = (grass = GRASS) => {
    flat();
    S.box(SIZE, 1.05, SIZE, EARTH, 0, -1.1, 0);
    S.box(SIZE, 0.15, SIZE, grass, 0, -0.05, 0);
  };
  /* Miếng đất có bờ cong, pts là các điểm [u, v] đi vòng quanh */
  K.land = (pts, grass = GRASS) => {
    flat();
    S.add(slab(pts, 1.05), EARTH, 0, -1.1, 0);
    S.add(slab(pts, 0.15), grass, 0, -0.05, 0);
  };
  /* Bước lên chỗ này thì kêu như 'dat', 'cat' hay 'gach'. Chỉ ghi lại thôi, không vẽ gì */
  K.soil = (pts, kind = 'dat') =>
    soil(
      pts.map(([u, v]) => [cx + u, cz + v]),
      kind,
    );
  /* Mảng màu trên mặt đất: sân đất, bãi cát, ruộng */
  K.patch = (pts, c, y = 0.1, h = 0.01, kind) => {
    flat();
    S.add(slab(pts, h), c, 0, y, 0);
    K.soil(pts, kind);
  };
  /* Cả vùng là nước, đất thì đặt lên trên bằng K.land */
  K.sea = (c = '#4b8f94') => {
    flat();
    S.box(SIZE, 0.75, SIZE, EARTH, 0, -1.1, 0);
    S.box(SIZE, 0.17, SIZE, c, 0, -0.35, 0);
    pond(new THREE.PlaneGeometry(SIZE, SIZE), -0.165, WATER);
  };
  /* Người không đi xuống chỗ này được. kind: nước 'ao', 'suoi', 'song' hay 'bien' */
  K.wet = (pts, kind) =>
    water(
      pts.map(([u, v]) => [cx + u, cz + v]),
      kind,
    );
  /* Ao, suối, đầm */
  K.pool = (pts, y = 0.115, mat = WATER, kind = 'ao') => {
    K.wet(pts, kind);
    return pond(new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)))), y, mat);
  };
  /* Dải dốc nối hai đường cong, ví dụ bãi cát thoải xuống nước */
  K.skirt = (A, B, y0, y1, c) => {
    const P = [];
    for (let i = 0; i < A.length - 1; i++) {
      const a = [A[i][0], y0, A[i][1]],
        b = [A[i + 1][0], y0, A[i + 1][1]],
        d = [B[i][0], y1, B[i][1]],
        e = [B[i + 1][0], y1, B[i + 1][1]];
      P.push(...a, ...e, ...b, ...a, ...d, ...e);
    }
    const make = () => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.computeVertexNormals();
      return g;
    };
    let g = make();
    if (g.attributes.normal.getY(0) < 0) {
      // lật mặt lại cho ngửa lên trời
      for (let i = 0; i < P.length; i += 9)
        for (let k = 0; k < 3; k++) [P[i + 3 + k], P[i + 6 + k]] = [P[i + 6 + k], P[i + 3 + k]];
      g = make();
    }
    flat();
    S.add(g, c);
  };
}
