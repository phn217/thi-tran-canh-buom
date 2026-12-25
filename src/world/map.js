// Bản đồ: nhà cửa, đường sá, chỗ đứng, đường đi và vật cản. Đơn vị: 1 ô bằng khoảng 2 mét. Người lớn cao 0,8 ô.
import { LOTS } from '../../data/shops.js';
import { mulberry } from '../sim/rng.js';

export const ROADS = [-12, 0, 12];
export const EDGE = 21; // ba đường ngang, ba đường dọc
export const LANE = 1;
export const WALK = 1.9; // nửa lòng đường, mép ngoài vỉa hè
export const POND = { x: 4.95, z: 6.7, r: 2.3 };
export const PIER = { x0: 2.1, x1: 3.75, z0: 6.5, z1: 6.9 };
export const DINH = { x: 9.05, z: 4.7, w: 3, d: 1.7 };
export const BANYAN = { x: 8.8, z: 8.5 };
export const MARKET = { x: -6.3, z: 6, w: 6.4, d: 4.2 };
export const STALLS = [-9, -7.65, -6.3, -4.95, -3.6];
export const SCHOOL = { x: 17.4, z: -6.2, w: 7.4, d: 3 };
export const GATE = { x: 13.55, z: -6.2 };
export const BOARD = { x: -2.3, z: 2.3, a: Math.PI * 0.75 };
export const STOP = { x: 3.2, z: 2.45 };
export const XE_OM = [0, 1, 2].map(k => ({ x: 4.65 + k * 0.55, z: 2.42, a: Math.PI })); // ba chỗ đậu xe ôm, đầu xe quay ra đường
export const PITCH = { x: 15.5, z: 6.3, w: 3, d: 7 };
const rnd = mulberry(7);
const pick = a => a[Math.floor(rnd() * a.length)];

/* Mọi căn nhà: gốc ở giữa mặt tiền, ry là hướng nhìn. 15 căn đầu là mặt bằng buôn bán. */
export const HOUSES = [];

function row(from, to, n, make) {
  // chia đều n căn, hơi lệch cho tự nhiên
  const ws = Array.from({ length: n }, () => 1 + rnd() * 0.35),
    sum = ws.reduce((a, b) => a + b),
    len = to - from;
  let p = from;
  for (const w0 of ws) {
    const w = (w0 / sum) * len;
    HOUSES.push({ id: HOUSES.length, w, first: p === from, last: false, ...make(p + w / 2) });
    p += w;
  }
  HOUSES[HOUSES.length - 1].last = true;
}

const F = a => pick(a);

row(1.9, 10.1, 5, c => ({ x: c, z: -1.9, ry: 0, floors: F([2, 2, 3]) })); // 0-4: mặt đường giữa, nhìn ra ao

row(-10.1, -1.9, 5, c => ({ x: c, z: -1.9, ry: 0, floors: F([2, 3, 3]) })); // 5-9: nhìn ra chợ

row(2.2, 10.1, 5, c => ({ x: -13.9, z: c, ry: Math.PI / 2, floors: F([1, 2, 2]) })); // 10-14: bên trái chợ

row(-10.1, -1.9, 5, c => ({ x: -13.9, z: c, ry: Math.PI / 2, floors: F([2, 3, 4]) }));

for (const [a, b] of [
  [-10.1, -1.9],
  [1.9, 10.1],
]) {
  row(a, b, 5, c => ({ x: c, z: -10.1, ry: Math.PI, floors: F([1, 2, 3, 3]) }));
  row(a, b, 5, c => ({ x: c, z: -13.9, ry: 0, floors: F([2, 3, 3, 4]) }));
}

row(-20.5, -13.9, 4, c => ({ x: c, z: -13.9, ry: 0, floors: F([1, 2, 3]) }));

for (const h of HOUSES) if (h.id < LOTS) h.floors = Math.max(2, h.floors);

export const DEPTH = 2.7;
export const FLOOR0 = 1.32;
export const FLOOR1 = 1.12; // bề sâu nhà, chiều cao tầng trệt và tầng trên
export const heightOf = h => FLOOR0 + (h.floors - 1) * FLOOR1;
export const houseOf = pl => (pl[0] === 'l' || pl[0] === 'k' ? HOUSES[+pl.slice(1)] : HOUSES[LOTS + +pl.slice(1) - 1]);

/* Từ tọa độ riêng của căn nhà (ngang, ra phía trước) sang tọa độ thị trấn */
export const local = (h, x, z) => {
  const c = Math.cos(h.ry),
    s = Math.sin(h.ry);
  return { x: h.x + x * c + z * s, z: h.z - x * s + z * c };
};

const roadGap = v => Math.min(Math.abs(v + 12), Math.abs(v), Math.abs(v - 12));

export function groundY(x, z) {
  if (x > PIER.x0 && x < PIER.x1 && z > PIER.z0 && z < PIER.z1) return 0.24;
  if (Math.abs(x) > EDGE + 0.4 || Math.abs(z) > EDGE + 0.4) return 0.1;
  const a = roadGap(x),
    b = roadGap(z);
  if (a < LANE || b < LANE) return 0.105;
  if (a < WALK || b < WALK) return 0.15;
  return Math.abs(x) < 10.2 && Math.abs(z) < 10.2 ? 0.15 : 0.11;
}
