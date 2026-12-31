// Vẽ trong một miếng đất theo tọa độ riêng của nó: x theo bề ngang, z ra phía trước, gốc ở giữa.
// Nhờ vậy cùng một căn nhà, một món trang trí đặt ở đâu, quay hướng nào cũng được.
import { yardAt } from '../../sim/property.js';
import { crown } from '../solid.js';
import { bike } from '../street.js';

export const SIDE = 2.1; // từ giữa miếng đất ra mép
const none = () => {};

/* spot: { u, v, q } giữa miếng đất và hướng nhìn. real = false thì chỉ vẽ hình, không cản đường, không sáng đèn dưới đất */
export function createYard(K, spot, real = true) {
  const { q } = spot,
    at = (x, z) => yardAt(spot, x, z),
    /* Hai góc đối diện của một khung chữ nhật, xếp lại cho nhỏ trước lớn sau */
    span = (x0, x1, z0, z1) => {
      const [a, b] = at(x0, z0),
        [c, d] = at(x1, z1);
      return [Math.min(a, c), Math.max(a, c), Math.min(b, d), Math.max(b, d)];
    },
    when = f => (real ? f : none);
  return {
    K,
    q,
    at,
    real,
    /* Đặt gốc rồi vẽ khối đặc, ô kính, bóng đèn */
    solid(x, z, a = 0, y = 0.1, shade = true) {
      K.at(...at(x, z), q + a, y, shade);
      return K.S;
    },
    glass(x, z, a = 0, y = 0.1) {
      K.glass(...at(x, z), q + a, y);
      return K.G;
    },
    light(x, z, a = 0, y = 0.1) {
      K.light(...at(x, z), q + a, y);
      return K.L;
    },
    block: when((x0, x1, z0, z1, h) => K.block(...span(x0, x1, z0, z1), h)),
    cover: when((x0, x1, z0, z1, lo, hi) => K.cover(...span(x0, x1, z0, z1), lo, hi)),
    post: when((x, z, r, h) => K.post(...at(x, z), r, h)),
    glow: when((x, z) => K.glow(...at(x, z))),
    leaves: when((x, z, r, lo, hi) => {
      const [u, v] = at(x, z);
      crown(K.cx + u, K.cz + v, r, lo, hi);
    }),
    bench: (x, z, a = 0) => K.bench(...at(x, z), q + a, real),
    bike(x, z, a, c) {
      bike(this.solid(x, z, a, 0.1), c);
      this.post(x, z, 0.17, 0.4);
    },
    /* Biển chữ, tâm ở độ cao y. Kiểu both là hai mặt */
    sign(text, x, y, z, w, h, { bg = '#0b4541', fg = '#f2c14e', px = 512, py = 200, both = false } = {}) {
      const [u, v] = at(x, z);
      (both ? K.board : K.sign)(text, u, y, v, q, w, h, bg, fg, px, py);
    },
  };
}
