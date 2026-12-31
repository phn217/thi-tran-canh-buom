// Chỗ diễn: mỗi địa danh có vài điểm đứng thoáng, và cách xếp hai ba người quay vào nhau.
import { PROPERTY } from '../../data/property.js';
import { REGION } from '../../data/regions.js';
import { CAST, byName } from '../../data/residents.js';
import { mineAs, yardAt } from '../sim/property.js';
import { bizOf } from '../sim/sim.js';
import { place } from '../world/area.js';
import { local, houseOf } from '../world/map.js';
import { blocked, collide } from '../world/solid.js';

const PI = Math.PI;
// [x, z, hướng nhìn ra chỗ bạn đứng]
export const SPOTS = {
  ben: [4.5, 1.5, PI],
  ao: [2.55, 9.15, -0.8],
  ao2: [7.3, 9.35, 0.9],
  dinh: [7.62, 5.75, -PI / 2],
  cho: [-6.3, 10.3, 0],
  cho2: [-2.62, 6.4, PI / 2],
  bang: [-1.72, 1.62, PI * 0.75],
  truong: [12.98, -5.1, -PI / 2],
  truong2: [14.75, -4.6, -PI / 2],
  ruong: [-4.2, 13.5, PI],
  ruong2: [6.2, 13.5, PI],
  cau: [3.2, 6.7, -PI / 2],
  san: [14.6, 9, -PI / 2],
  hem: [-6.4, -5.75, PI / 2],
  hem2: [6.3, -5.75, -PI / 2],
  nha: [-12.75, -9.3, PI / 2],
  dahn: [8.2, 9.5, -0.5],
  daban: [7.9, 9.2, -0.6],
  giengnuoc: [-4.7, -5.7, -PI / 2],
  ngaba: [1.45, -1.45, PI / 4],
  ngatu: [-10.5, 1.45, -PI / 4],
  kenh: [17.4, 12.2, PI],
  cayda: [7.75, 8.6, -PI / 2],
  vuon: [-16.6, -4.6, PI / 2],
};
const PLACE = {
  ben: 'Bến xe',
  ao: 'Ao sen',
  ao2: 'Ao sen',
  dinh: 'Sân đình',
  cho: 'Chợ',
  cho2: 'Chợ',
  bang: 'Bảng tin',
  truong: 'Cổng trường',
  truong2: 'Sân trường',
  ruong: 'Bờ ruộng',
  ruong2: 'Bờ ruộng',
  cau: 'Cầu ao',
  san: 'Sân bóng',
  hem: 'Hẻm sau chợ',
  hem2: 'Hẻm sau phố',
  nha: 'Nhà bà Sáu',
  giengnuoc: 'Giếng nước',
  ngaba: 'Ngã ba',
  ngatu: 'Ngã tư',
  cayda: 'Cây đa',
  vuon: 'Vườn cây',
};

/* noi: tên điểm, 'quan:Lan' là trước quán của Lan, 'nha:Yến' là trước nhà Yến, 'ban:nha' là trước nhà của bạn,
   [x, z] là tọa độ, ['song', u, v] là trong một vùng. Chỗ nằm trong vùng thì có thêm pl, mã để ghi vào sổ */
const inRegion = (k, u, v, a = 0) => ({ ...place(k, u, v), a, ten: REGION[k].ten, pl: ['s', k, u, v, a].join('|') });
export function anchor(S, noi) {
  if (REGION[noi[0]]) return inRegion(...noi);
  if (Array.isArray(noi)) return { x: noi[0], z: noi[1], a: noi[2] || 0, ten: 'Trên đường' };
  const [k, who] = noi.split(':');
  if (k === 'ban') {
    const o = PROPERTY[mineAs(S, who)];
    return o ? inRegion(o.vung, ...yardAt(o, 0, 2.75).map(v => +v.toFixed(2)), +o.q.toFixed(3)) : null;
  }
  if (k === 'quan' && who) {
    const b = bizOf(S, byName[who]);
    if (!b) return null;
    if (b.lot < 0)
      return {
        x: { rau: -9, ca: -7.65, thit: -6.3, traicay: -4.95, trau: -3.6 }[b.k],
        z: 9.75,
        a: 0,
        ten: 'Chợ',
        chu: byName[who],
      };
    const h = houseOf('l' + b.lot),
      p = local(h, 0.1, 1.12);
    return { ...p, a: h.ry, ten: b.name, lot: b.lot };
  }
  if (k === 'nha' && who) {
    const pl = S.p[byName[who]].home,
      h = houseOf(pl),
      p = local(h, 0.05, 0.95);
    return { ...p, a: h.ry, ten: 'Nhà ' + CAST[byName[who]].short };
  }
  const s = SPOTS[k];
  return { x: s[0], z: s[1], a: s[2], ten: PLACE[k] || 'Trên đường' };
}
/* Xếp n người quanh một điểm, quay vào nhau mà vẫn chừa mặt cho bạn */
export function arrange(at, n) {
  const sx = Math.cos(at.a),
    sz = -Math.sin(at.a),
    fx = Math.sin(at.a),
    fz = Math.cos(at.a),
    L =
      n === 1
        ? [[0, 0, 0]]
        : n === 2
          ? [
              [-0.31, 0, 0.95],
              [0.31, 0, -0.95],
            ]
          : n === 3
            ? [
                [-0.44, 0.06, 1.05],
                [0.44, 0.06, -1.05],
                [0, -0.3, 0],
              ]
            : [
                [-0.5, 0.1, 1.2],
                [0.5, 0.1, -1.2],
                [-0.22, -0.3, 0.4],
                [0.24, -0.3, -0.4],
                [0, 0.5, PI],
              ];
  return Array.from({ length: n }, (_, i) => {
    const [s, f, a] = L[i % L.length],
      k = 1 + Math.floor(i / L.length) * 0.5,
      p = { x: at.x + sx * s * k + fx * f, z: at.z + sz * s * k + fz * f };
    if (blocked(p.x, p.z, 0.12)) collide(p, 0.12);
    return { ...p, a: at.a + a };
  });
}
