// Bộ đồ nghề để dựng một vùng. Tọa độ (u, v) tính từ giữa vùng, từ -21,5 tới 21,5; u về phía đông, v về phía nam.
import * as THREE from 'three';
import { mulberry } from '../../sim/rng.js';
import { centre } from '../area.js';
import { Builder, MAT } from '../build.js';
import { deck, floor, plate } from '../ground.js';
import { disc, rect, roof } from '../solid.js';
import { homeKit } from './kit/homes.js';
import { landKit } from './kit/land.js';
import { plantKit } from './kit/plants.js';
import { roadKit } from './kit/roads.js';
import { along } from './kit/shapes.js';
import { thingKit } from './kit/things.js';

/* key: mã vùng. parent: nhóm chứa mọi thứ dựng ra. seed: dãy số ngẫu nhiên riêng, để thêm bớt chỗ này không làm xê dịch chỗ khác */
export function createKit(parent, key, seed) {
  const { x: cx, z: cz } = centre(key),
    S = new Builder(13), // khối đặc
    G = new Builder(13), // ô kính, tối thì sáng đèn
    L = new Builder(), // bóng đèn
    rnd = mulberry(seed),
    pick = a => a[Math.floor(rnd() * a.length)];
  const K = { key, S, G, L, rnd, pick, cx, cz, scene: parent };
  /* Đặt gốc để vẽ tiếp bằng S, G, L */
  K.at = (u, v, ry = 0, y = 0.1, shade = true) => S.at(cx + u, y, cz + v, ry, shade);
  K.glass = (u, v, ry = 0, y = 0.1) => G.at(cx + u, y, cz + v, ry, false);
  K.light = (u, v, ry = 0, y = 0.1) => L.at(cx + u, y, cz + v, ry, false);

  /* Vật cản, mái che, mặt sàn */
  K.block = (u0, u1, v0, v1, h) => rect(cx + u0, cx + u1, cz + v0, cz + v1, h);
  K.post = (u, v, r, h = 2) => disc(cx + u, cz + v, r, h);
  K.cover = (u0, u1, v0, v1, lo, hi) => roof(cx + u0, cx + u1, cz + v0, cz + v1, lo, hi);
  /* kind: dưới chân là gạch, là gỗ hay là gì khác, xem đầu tệp ground.js */
  K.floor = (u0, u1, v0, v1, y, kind) => floor(cx + u0, cx + u1, cz + v0, cz + v1, y, kind);
  K.plate = (u, v, r, y, over, kind) => plate(cx + u, cz + v, r, y, over, kind);
  /* Cầu, bậc thang từ a tới b, nửa bề ngang w. Hàm y nhận (t, u, v) */
  K.deck = ([a, b], [c, d], w, y, over, kind) =>
    deck([cx + a, cz + b], [cx + c, cz + d], w, typeof y === 'number' ? y : (t, x, z) => y(t, x - cx, z - cz), over, kind);

  landKit(K);
  const paving = roadKit(K),
    houses = homeKit(K, seed);
  plantKit(K);
  thingKit(K);

  /* Tường hay lan can chạy dọc đường cong P, cao h, dày w */
  K.wall = (P, h, y, w, c, o = 0) => {
    for (let i = 0; i < P.length - 1; i++) {
      const [a, b] = [P[i], P[i + 1]];
      K.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0]), y, false);
      S.box(Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.03, h, w, c, 0, 0, o);
    }
  };
  K.along = along;

  /*
   * Thật nhiều bản sao của một hình: tre, lu, lá sen. Chia bốn góc để khỏi vẽ phần nằm sau lưng.
   * far: hình đơn giản hơn, dùng lúc nhìn từ xa hay từ trên cao, xem src/world/regions.js
   */
  K.many = (geometry, list, far) => {
    const mat = new THREE.MeshLambertMaterial({ vertexColors: !!geometry.attributes.color }),
      parts = [[], [], [], []];
    for (const o of list) parts[(o.u > 0 ? 1 : 0) + (o.v > 0 ? 2 : 0)].push(o);
    for (const L of parts) {
      if (!L.length) continue;
      const m = new THREE.InstancedMesh(geometry, mat, L.length);
      L.forEach((o, i) => {
        const s = o.s || 1;
        M.compose(p.set(cx + o.u, o.y ?? 0.1, cz + o.v), q.setFromEuler(e.set(0, o.a || 0, 0)), v.set(s, s * (o.h || 1), s));
        m.setMatrixAt(i, M);
        if (o.c) m.setColorAt(i, c.set(o.c));
      });
      m.castShadow = m.receiveShadow = true;
      if (far) m.userData.shapes = [far, geometry];
      parent.add(m);
    }
  };

  /* Gọi sau cùng: gom mọi khối lại thành vài mesh */
  K.done = () => {
    houses();
    paving();
    parent.add(S.meshes(MAT.solid), G.meshes(MAT.glow, false), L.meshes(MAT.lamp, false));
  };
  return K;
}
const M = new THREE.Matrix4(),
  q = new THREE.Quaternion(),
  e = new THREE.Euler(),
  p = new THREE.Vector3(),
  v = new THREE.Vector3(),
  c = new THREE.Color();
