// Hình trên các thẻ chọn của nhà đất: màu tường, kiểu mái, món trang trí, thứ cất trên đất. Chụp ở src/play/booth.js.
import { createBooth } from '../../play/booth.js';
import { DECORATE } from '../../world/property/decor.js';
import { house } from '../../world/property/house.js';
import { BUILD } from '../../world/property/uses.js';
import { NEW_HOME } from '../../../data/property.js';

/* Máy đứng đâu, nhìn vào đâu, góc mở, và true là bỏ bóng râm cho thấy đúng màu. Tọa độ tính từ giữa miếng đất */
const WALL = [[0.5, 1.05, 3.2], [0.1, 0.72, -0.6], 38, true],
  ROOF = [[1.6, 2.9, 5.2], [0, 0.92, -1], 33, true],
  PLOT = [[2.4, 2.4, 6.2], [0, 0.6, -0.2], 32];
const THING = {
  hoa: [[-0.5, 1.1, 2.1], [-0.98, 0.12, 0.5], 32],
  rao: [[-0.4, 1.5, 5.2], [1.2, 0.12, 1.5], 27],
  chau: [[0.9, 1.2, 4.2], [0.72, 0.38, 1.74], 20],
  den: [[0.1, 0.96, 1.9], [0, 0.98, 0.28], 40],
  vong: [[1.2, 1.1, 2.1], [0.92, 0.6, 0.2], 34],
  chim: [[-0.7, 1.05, 1.3], [-0.95, 0.88, 0.24], 25],
  ban: [[0.4, 1.5, 3.3], [1.42, 0.2, 1.3], 29],
  mai: [[-1, 1.4, 4.4], [-1.62, 0.8, 1.64], 28],
  cong: [[0.9, 1.3, 5.6], [0, 0.82, 2.08], 29],
  ho: [[-0.8, 1.5, 2.4], [-1.16, 0.05, 1.14], 32],
  gach: [[0.6, 1.9, 2.6], [0.1, 0, 1.1], 34],
};

export function createCards(app) {
  const booth = createBooth(app),
    small = src => `<img src="${src}" alt="" />`;
  return {
    /* look: căn nhà của bạn trông ra sao, chỉ đổi màu tường t hoặc kiểu mái m */
    wall: (look, t) => small(booth(`t.${t}.${look.m}`, Y => house(Y, { w: 3, m: look.m, t }), WALL)),
    roof: (look, m) => small(booth(`m.${m}.${look.t}`, Y => house(Y, { w: 3, t: look.t, m }), ROOF)),
    thing: k => small(booth('do.' + k, Y => DECORATE[k](Y), THING[k])),
    /* Thứ cất được trên đất. Quán nước thì ghi luôn tên bạn trên bảng hiệu */
    use: k => {
      const ten = app.game.me.ten.toLocaleUpperCase('vi');
      return k === 'nha'
        ? booth('cat.nha', Y => house(Y, NEW_HOME), PLOT, 320, 180)
        : booth(`cat.${k}.${k === 'quan' ? ten : ''}`, Y => BUILD[k](Y, { ten, chin: true }), PLOT, 320, 180);
    },
  };
}
