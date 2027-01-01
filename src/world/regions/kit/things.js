// Đồ lặt vặt: ghe, ghế đá, đèn đường, xe dựng, biển chữ, cọc rào lô đất, cò.
import * as THREE from 'three';
import { disc } from '../../solid.js';
import { signMat } from '../../signs.js';
import { BENCHES } from '../../spots.js';
import { LAMPS, bike } from '../../street.js';
import { tagNow } from '../../tags.js';
import { ARCH, HULL, square } from './shapes.js';

export function thingKit(K) {
  const { S, L, rnd, pick, cx, cz, scene, key } = K;

  /*
   * Ghe. mui: có mái vòm. hang: màu trái cây chở trên ghe. beo: cây sào treo hàng mẫu.
   * son: màu sơn. mat: mũi có vẽ mắt. s: lớn nhỏ. y: độ cao mặt nước.
   */
  K.boat = (u, v, a = 0, { s = 1, mui = false, hang = null, beo = false, son = '#7a5236', mat = true, y = -0.2 } = {}) => {
    K.at(u, v, a, y, false);
    S.add(HULL, son, 0, 0, 0, 0, 0, 0, s, s, s);
    S.add(HULL, '#d9b184', 0, 0.2 * s, 0, 0, 0, 0, s * 1.02, s * 0.12, s * 1.02);
    S.add(HULL, '#8a6242', 0, 0.21 * s, 0, 0, 0, 0, s * 0.82, s * 0.09, s * 0.88);
    if (mat)
      for (const q of [-1, 1]) {
        S.cyl(0.05 * s, 0.05 * s, 0.02, '#fbfdfc', q * 0.2 * s, 0.13 * s, 0.98 * s, 8, 0, Math.PI / 2);
        S.cyl(0.022 * s, 0.022 * s, 0.03, '#24302f', q * 0.205 * s, 0.13 * s, 0.98 * s, 6, 0, Math.PI / 2);
      }
    if (mui) {
      S.add(ARCH, '#b8964c', 0, 0.2 * s, -0.25 * s, 0, 0, 0, 0.35 * s, 0.42 * s, 0.95 * s);
      S.add(ARCH, '#d0b066', 0, 0.21 * s, -0.25 * s, 0, 0, 0, 0.36 * s, 0.43 * s, 0.7 * s);
    }
    if (hang)
      for (let k = 0; k < 16; k++) {
        const top = k > 11;
        S.ball(
          0.075 * s,
          hang[k % hang.length],
          ((k % 4) - 1.5) * 0.13 * s,
          (0.26 + (top ? 0.1 : 0)) * s,
          ((k >> 2) * 0.17 - (mui ? -0.38 : 0.3)) * s * (top ? 0.8 : 1),
          1,
          1,
          1,
          0,
        );
      }
    if (beo) {
      S.cyl(0.015, 0.02, 1.9, '#c9a95c', 0.12 * s, 1.1, 0.7 * s, 5, 0, -0.05);
      const c = hang || ['#e8a03c'];
      for (let k = 0; k < 4; k++) S.ball(0.06, c[k % c.length], 0.2 * s, 1.95 - k * 0.17, 0.7 * s, 1, 1.15, 1, 0);
    }
  };

  /* Ghế đá, ngồi được, mặt nhìn về hướng a. vat: có thật hay chỉ là hình */
  K.bench = (u, v, a, vat = true) => {
    K.at(u, v, a, 0.15);
    S.box(0.86, 0.05, 0.26, '#cfc9b8', 0, 0.15, 0);
    S.box(0.86, 0.05, 0.05, '#cfc9b8', 0, 0.34, -0.12);
    for (const s of [-1, 1]) {
      S.box(0.1, 0.15, 0.22, '#b5ae9c', s * 0.3, 0, 0);
      S.box(0.05, 0.2, 0.04, '#b5ae9c', s * 0.36, 0.18, -0.12);
    }
    if (vat) BENCHES.push({ x: cx + u, z: cz + v, a, key, tag: tagNow() });
  };
  K.lamp = (u, v, dx, dz) => {
    K.at(u, v, 0, 0.15);
    S.cyl(0.025, 0.035, 2, '#2f4a48', 0, 1, 0, 8);
    S.cyl(0.06, 0.07, 0.1, '#2f4a48', 0, 0.05, 0, 8);
    S.box(dx ? 0.46 : 0.03, 0.03, dz ? 0.46 : 0.03, '#2f4a48', dx * 0.22, 1.98, dz * 0.22);
    S.cone(0.11, 0.09, '#2f4a48', dx * 0.42, 1.96, dz * 0.42, 12);
    K.light(u, v, 0, 0.15);
    L.ball(0.06, '#fff0c8', dx * 0.42, 1.9, dz * 0.42);
    LAMPS.push({ x: cx + u + dx * 0.42, z: cz + v + dz * 0.42, key, tag: tagNow() });
    disc(cx + u, cz + v, 0.06, 2);
  };
  /* Ánh đèn hắt xuống đất ban đêm mà không có cột, ví dụ bóng đèn treo trên sạp */
  K.glow = (u, v) => LAMPS.push({ x: cx + u, z: cz + v, key, tag: tagNow() });
  K.bike = (u, v, a, c) => {
    bike(K.at(u, v, a, 0.15), c || pick(['#c2452d', '#2f6fa8', '#24302f', '#e8ecea', '#2f8a7f', '#e0a93a']));
    disc(cx + u, cz + v, 0.17, 0.4);
  };
  /* Biển chữ rộng w cao h, tâm ở độ cao y, quay mặt về hướng a */
  K.sign = (text, u, y, v, a, w, h, bg = '#0f5a55', fg = '#fff4d0', px = 512, py = 160) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), signMat(text, bg, fg, px, py));
    m.position.set(cx + u, y, cz + v);
    m.rotation.y = a;
    scene.add(m);
    return m;
  };
  /* Biển hai mặt */
  K.board = (text, u, y, v, a, w, h, ...o) => {
    const x = Math.sin(a) * 0.02,
      z = Math.cos(a) * 0.02;
    K.sign(text, u + x, y, v + z, a, w, h, ...o);
    K.sign(text, u - x, y, v - z, a + Math.PI, w, h, ...o);
  };
  /* Miếng đất trống rộng w sâu d: cọc gỗ và dây. afloat: nằm trên mặt nước */
  K.lot = (u, v, w, d, a = 0, y = 0.1, afloat = false) => {
    K.at(u, v, a, y);
    if (!afloat) {
      S.box(w, 0.008, d, '#d8c79a', 0, 0, 0);
      K.soil(square(u, v, w, d));
    }
    for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) S.box(0.07, 0.42, 0.07, '#c2452d', x, 0, z);
    for (const s of [-1, 1]) {
      S.box(w, 0.012, 0.012, '#fbfdfc', 0, 0.34, (s * d) / 2);
      S.box(0.012, 0.012, d, '#fbfdfc', (s * w) / 2, 0.34, 0);
    }
  };
  /* Bảng "Đất trống" cắm ở mép lô đất, quay mặt ra chỗ người ta đứng xem */
  K.notice = ({ u, v, w, d, y = 0.1, xem: [a, b], nuoc }) => {
    const du = a - u,
      dv = b - v,
      far = Math.hypot(du, dv),
      edge = nuoc
        ? far - 0.7
        : Math.min((w / 2 + 0.2) / (Math.abs(du / far) || 1e-6), (d / 2 + 0.2) / (Math.abs(dv / far) || 1e-6)),
      face = Math.atan2(du, dv),
      x = u + (du / far) * edge + Math.cos(face) * 0.75,
      z = v + (dv / far) * edge - Math.sin(face) * 0.75;
    K.at(x, z, face, nuoc ? 0.1 : y);
    for (const s of [-0.36, 0.36]) S.box(0.05, 0.98, 0.05, '#8a6a48', s, 0, 0);
    S.box(0.98, 0.42, 0.02, '#0b4541', 0, 0.56, 0);
    K.board('ĐẤT TRỐNG', x, (nuoc ? 0.1 : y) + 0.77, z, face, 0.92, 0.36, '#f2c14e', '#0b4541', 512, 200);
    disc(cx + x, cz + z, 0.12, 0.9);
  };

  /* Cò đứng, và cò đang bay */
  K.stork = (u, v, a = 0, y = 0.1) => {
    K.at(u, v, a, y, false);
    for (const s of [-0.03, 0.03]) S.box(0.012, 0.2, 0.012, '#3a3a36', s, 0, 0);
    S.ball(0.1, '#fbfdfc', 0, 0.27, 0, 0.75, 0.75, 1.35, 1);
    S.cyl(0.018, 0.025, 0.2, '#fbfdfc', 0, 0.39, 0.13, 6, 0.35);
    S.ball(0.035, '#fbfdfc', 0, 0.49, 0.17);
    S.cone(0.014, 0.12, '#e8a03c', 0, 0.48, 0.25, 5, Math.PI / 2);
  };
  K.fly = (u, v, y, a, b = 0.32) => {
    K.at(u, v, a, y, false);
    S.ball(0.1, '#fbfdfc', 0, 0, 0, 0.65, 0.6, 2, 1);
    for (const s of [-1, 1]) {
      S.box(0.3, 0.02, 0.2, '#fbfdfc', s * 0.18, 0.05, 0.02, 0, s * 0.12, s * b);
      S.box(0.3, 0.018, 0.14, '#e8ecea', s * 0.44, 0.05 + Math.sin(b) * 0.3, -0.02, 0, s * 0.3, s * b * 0.35);
      S.box(0.012, 0.012, 0.26, '#3a3a36', s * 0.02, -0.02, -0.3);
    }
    S.cyl(0.02, 0.028, 0.22, '#fbfdfc', 0, 0.03, 0.26, 6, 1.35);
    S.cone(0.016, 0.12, '#e8a03c', 0, 0.05, 0.41, 5, 1.57);
  };
  K.rocks = (P, step, cs = ['#b5ae9c', '#a39c8a', '#c2baa6']) =>
    P.forEach(([u, v], i) => {
      if (i % step) return;
      K.at(u, v, rnd() * 6);
      S.ball(0.14 + rnd() * 0.13, pick(cs), 0, 0.04, 0, 1.2, 0.7, 1, 0);
    });
}
