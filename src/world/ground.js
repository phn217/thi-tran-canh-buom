// Mặt đất: chỗ nào cao, chỗ nào là cầu, chỗ nào là nước, chỗ nào là đường.
import { ROADS, LANE, WALK, PIER } from './map.js';
import { inOldTown, regionAt } from './area.js';
import { Near } from './near.js';
import { lit, tagNow } from './tags.js';

const floors = new Near(4), // sàn, bậc, vỉa hè, cầu
  lanes = new Near(8), // đường đi trong các vùng
  decks = [], // cầu và sàn bắc trên mặt nước
  waters = [],
  hills = {}; // mã vùng: hàm (x, z) cho độ cao của đồi

/* ---------- Khai báo ---------- */
/* Khoảnh vuông cao y */
export const floor = (x0, x1, z0, z1, y) => floors.add({ x0, x1, z0, z1, y, tag: tagNow() }, x0, x1, z0, z1);

/*
 * Lối đi thẳng từ a tới b, nửa bề ngang w, cao y (một số, hoặc hàm của t từ 0 ở đầu a tới 1 ở đầu b).
 * over: bắc trên mặt nước, đi được dù bên dưới là nước.
 */
export function deck([ax, az], [bx, bz], w, y, over = true) {
  const l = Math.hypot(bx - ax, bz - az) || 1,
    o = { ax, az, ux: (bx - ax) / l, uz: (bz - az) / l, l, w, y, tag: tagNow() };
  if (over) decks.push(o);
  return floors.add(o, Math.min(ax, bx) - w, Math.max(ax, bx) + w, Math.min(az, bz) - w, Math.max(az, bz) + w);
}
/* Sàn tròn */
export function plate(x, z, r, y, over = false) {
  const o = { x, z, r, y, tag: tagNow() };
  if (over) decks.push(o);
  return floors.add(o, x - r, x + r, z - r, z + r);
}
export const hill = (region, height) => {
  hills[region] = height;
};
/* Vùng nước: các điểm [x, z] đi vòng quanh */
export function water(pts) {
  const xs = pts.map(p => p[0]),
    zs = pts.map(p => p[1]);
  waters.push({ pts, tag: tagNow(), x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) });
}
/* Đường đi: người tìm đường sẽ ưu tiên chỗ này hơn là băng ruộng */
export const lane = (x0, x1, z0, z1) => lanes.add({ x0, x1, z0, z1, tag: tagNow() }, x0, x1, z0, z1);

/* ---------- Độ cao ---------- */
const roadGap = v => Math.min(Math.abs(v + 12), Math.abs(v), Math.abs(v - 12));
function oldTown(x, z) {
  if (x > PIER.x0 && x < PIER.x1 && z > PIER.z0 && z < PIER.z1) return 0.24;
  const a = roadGap(x),
    b = roadGap(z);
  if (a < LANE || b < LANE) return 0.105;
  if (a < WALK || b < WALK) return 0.15;
  return Math.abs(x) < 10.2 && Math.abs(z) < 10.2 ? 0.15 : 0.11;
}
const inBox = (o, x, z) => x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1;
/* Điểm này nằm trên sàn o không. m: nới rộng, số âm là thu hẹp */
function on(o, x, z, m = 0) {
  if (!lit(o)) return false;
  if (o.r) return Math.hypot(x - o.x, z - o.z) < o.r + m;
  if (!o.l) return inBox(o, x, z);
  const t = (x - o.ax) * o.ux + (z - o.az) * o.uz;
  return t > -0.02 && t < o.l + 0.02 && Math.abs((x - o.ax) * o.uz - (z - o.az) * o.ux) < o.w + m;
}
const height = (o, x, z) =>
  typeof o.y === 'number' ? o.y : o.y(Math.max(0, Math.min(1, ((x - o.ax) * o.ux + (z - o.az) * o.uz) / o.l)), x, z);

export function groundY(x, z) {
  let y;
  if (inOldTown(x, z)) y = oldTown(x, z);
  else {
    const up = hills[regionAt(x, z)];
    y = Math.max(0.11, up ? 0.1 + up(x, z) : 0);
  }
  for (const o of floors.at(x, z)) if (on(o, x, z)) y = Math.max(y, height(o, x, z));
  return y;
}
export const paved = (x, z) =>
  inOldTown(x, z) ? Math.min(roadGap(x), roadGap(z)) < WALK : lanes.at(x, z).some(o => lit(o) && inBox(o, x, z));

/* ---------- Nước ---------- */
/* Điểm này có nằm trong đa giác không */
export function within(pts, x, z) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, zi] = pts[i],
      [xj, zj] = pts[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
/* Chỗ gần nhất trên bờ */
export function rim(pts, x, z) {
  let best = { d: Infinity };
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [ax, az] = pts[j],
      dx = pts[i][0] - ax,
      dz = pts[i][1] - az,
      t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))),
      px = ax + dx * t,
      pz = az + dz * t,
      d = Math.hypot(x - px, z - pz);
    if (d < best.d) best = { d, x: px, z: pz };
  }
  return best;
}
const reach = (w, x, z, m) => x > w.x0 - m && x < w.x1 + m && z > w.z0 - m && z < w.z1 + m;

/* Đang ở trên mặt nước, và không đứng trên cầu */
export const wet = (x, z) =>
  waters.some(w => lit(w) && reach(w, x, z, 0) && within(w.pts, x, z)) && !decks.some(o => on(o, x, z));

/* Chỗ gần p nhất mà vẫn đứng gọn trên cầu o */
function board(o, p, r) {
  if (o.r) {
    const d = Math.hypot(p.x - o.x, p.z - o.z) || 1,
      k = Math.min(1, (o.r - r) / d);
    return { x: o.x + (p.x - o.x) * k, z: o.z + (p.z - o.z) * k };
  }
  const t = Math.max(0, Math.min(o.l, (p.x - o.ax) * o.ux + (p.z - o.az) * o.uz)),
    e = o.w - r,
    s = Math.max(-e, Math.min(e, (p.x - o.ax) * o.uz - (p.z - o.az) * o.ux));
  return { x: o.ax + o.ux * t + o.uz * s, z: o.az + o.uz * t - o.ux * s };
}

/* Bước hụt xuống nước thì kéo p về chỗ khô gần nhất: bờ, hoặc mặt cầu. r là bán kính người */
export function shore(p, r = 0.15) {
  if (inOldTown(p.x, p.z, -1)) return false;
  for (const w of waters) {
    if (!lit(w) || !reach(w, p.x, p.z, r)) continue;
    const deep = within(w.pts, p.x, p.z),
      b = rim(w.pts, p.x, p.z);
    if (!deep && b.d >= r) continue;
    if (decks.some(o => on(o, p.x, p.z, 0.001 - r))) return false; // đang đi trên cầu
    /* Trên bờ thì lùi ra cách mép nước r. Dưới nước thì về bờ hoặc về cầu, bên nào gần hơn */
    const s = ((deep ? -1 : 1) * r) / (b.d || 1);
    let to = { x: b.x + (p.x - b.x) * s, z: b.z + (p.z - b.z) * s, d: deep ? b.d + r : r - b.d };
    for (const o of decks) {
      if (!lit(o)) continue;
      const q = board(o, p, r),
        d = Math.hypot(q.x - p.x, q.z - p.z);
      if (d < to.d) to = { ...q, d };
    }
    p.x = to.x;
    p.z = to.z;
    return true;
  }
  return false;
}
