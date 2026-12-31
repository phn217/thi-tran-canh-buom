// Căn nhà, lối vô, bảng rao bán, và cọc mốc của miếng đất trống.
import { ROOFS, WALLS } from '../../../data/property.js';
import { site } from '../regions/site.js';
import { SIDE } from './yard.js';

export const HOUSE_Z = -1.05, // nhà lùi về phía sau, chừa sân trước
  DEEP = 1.7,
  EAVE = HOUSE_Z + DEEP / 2 + 0.42; // hàng cột hiên

/* look: { w, cao, t: màu tường, m: kiểu mái } */
export function house(Y, { w, cao = 0, t, m }) {
  const [, mai, mau, gan] = ROOFS[m],
    front = HOUSE_Z + DEEP / 2,
    base = cao ? cao + 0.05 : 0.1;
  Y.K.cottage(...Y.at(0, HOUSE_Z), Y.q, { w, d: DEEP, cao, wall: WALLS[t][1], mai, mau, gan, vat: Y.real });
  const S = Y.solid(0, front);
  S.ball(0.022, '#f2c14e', 0.17, base + 0.42, 0.035); // tay nắm cửa
  S.box(0.05, 0.03, 0.09, '#24302f', 0.42, base + 0.98, 0.04);
  Y.light(0, front).ball(0.05, '#fff0c8', 0.42, base + 0.93, 0.08);
  Y.glow(0, 0.1);
}
/* Mấy tấm đá lót từ cửa ra đường */
export function path(Y) {
  const S = Y.solid(0, 0);
  for (let k = 0; k < 5; k++)
    S.box(0.5 - (k % 2) * 0.06, 0.018, 0.27, k % 2 ? '#c9c3b2' : '#d6d0c0', (k % 2) * 0.05 - 0.02, 0, 0.55 + k * 0.36);
}

/* Bảng cắm ở mép sân, bên trái lối vô: rao bán, hoặc ghi tên chủ. s: lớn nhỏ */
export function board(Y, text, s = 1, [bg, fg] = ['#b4452e', '#fff4d0']) {
  const x = -1.32,
    z = 1.96,
    S = Y.solid(x, z);
  for (const k of [-0.42, 0.42]) {
    S.box(0.05, 0.6, 0.05, '#8a6a48', k * s, 0, 0);
    Y.post(x + k * s, z, 0.05, 0.9);
  }
  S.box(1.12 * s, 0.46 * s, 0.02, '#6b4a33', 0, 0.58, 0);
  Y.sign(text, x, 0.1 + 0.58 + 0.23 * s, z, 1.06 * s, 0.4 * s, { bg, fg, both: true });
}
/* Đất trống: bốn cọc mốc, dây căng, chừa lối vô ở phía trước */
export function stakes(Y) {
  const S = Y.solid(0, 0),
    e = SIDE - 0.06;
  S.box(e * 2, 0.008, e * 2, '#d8c79a', 0, 0, 0);
  for (const x of [-e, e]) for (const z of [-e, e]) S.box(0.07, 0.42, 0.07, '#c2452d', x, 0, z);
  S.box(e * 2, 0.012, 0.012, '#fbfdfc', 0, 0.34, -e);
  for (const s of [-1, 1]) S.box(0.012, 0.012, e * 2, '#fbfdfc', s * e, 0.34, 0);
}
/* Đang cất: giàn giáo, gạch, bạt */
export function building(Y) {
  const [u, v] = Y.at(0, -0.3);
  site(Y.K, { u, v, w: 3.6, d: 3.2 });
}
