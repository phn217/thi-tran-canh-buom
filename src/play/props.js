// Món đồ nằm chờ bạn dưới đất, chỉ có mặt trong lúc diễn một tình huống. Khóa là vat: '…' trong data/situations.
// Đồ ở các vùng quanh Phố Cũ thì nằm trong src/world/regions/props.js.
import { make, MAT } from '../world/build.js';
import { groundY } from '../world/ground.js';
import { PROPS } from '../world/regions/props.js';

const MODEL = {
  /* cái ví da, ló ra tờ tiền và góc tấm hình */
  vi: s => {
    s.box(0.15, 0.03, 0.1, '#7a4a2c', 0, 0.005, 0);
    s.box(0.15, 0.012, 0.1, '#5e3620', 0, 0.026, 0.004, 0.16);
    s.box(0.11, 0.006, 0.05, '#3f8f6a', 0.01, 0.02, -0.055, 0, 0.12);
    s.box(0.045, 0.006, 0.05, '#fbfdfc', -0.045, 0.022, -0.058, 0, -0.2);
  },
  /* cái võng ngoài hiên, mắc giữa hai cọc gỗ */
  vong: s => {
    for (const x of [-0.74, 0.74]) {
      s.cyl(0.03, 0.035, 0.82, '#8a5f3c', x, 0.41, 0, 8);
      s.cyl(0.09, 0.1, 0.05, '#6b4a33', x, 0.025, 0, 8);
    }
    const N = 14,
      y = u => 0.17 + u * u * 0.42; // võng trũng ở giữa
    for (let k = 0; k < N; k++) {
      const u = ((k + 0.5) / N) * 2 - 1,
        slope = Math.atan((u * 0.84) / 0.58);
      s.box(0.092, 0.012, 0.34 - Math.abs(u) * 0.2, k % 3 === 1 ? '#f2c14e' : '#c2452d', u * 0.58, y(u), 0, 0, 0, slope);
    }
    for (const q of [-1, 1]) s.box(0.2, 0.012, 0.02, '#e8dcc0', q * 0.655, 0.63, 0, 0, 0, q * 0.72);
  },
};

export function createProps(app) {
  const list = {};
  for (const k in MODEL) {
    const m = (list[k] = make(MODEL[k]).mesh(MAT.solid));
    m.visible = false;
    app.town.scene.add(m);
  }
  /* Bày hoặc cất món đồ của cảnh c */
  return (c, on) => {
    if (PROPS[c.vat]) {
      app.town.regions.prop(c.vat, on);
      return;
    }
    const m = list[c.vat];
    if (!m) return;
    m.visible = on;
    m.position.set(c.x, groundY(c.x, c.z) + 0.01, c.z);
    m.rotation.y = c.ids.length ? c.a : 0.7;
  };
}
