// Mặt đất: chỗ nào cao, chỗ nào là cầu, chỗ nào là nước, chỗ nào là đường, và dưới chân là gạch, là cỏ hay là cát.
import { ROADS, LANE, WALK, PIER, PITCH, POND } from './map.js';
import { inOldTown, regionAt } from './area.js';
import { Near } from './near.js';
import { lit, tagNow } from './tags.js';

const floors = new Near(4), // sàn, bậc, vỉa hè, cầu
  lanes = new Near(8), // đường đi trong các vùng
  decks = [], // cầu và sàn bắc trên mặt nước
  soils = [], // sân đất, bãi cát, lối mòn
  waters = [],
  hills = {}; // mã vùng: hàm (x, z) cho độ cao của đồi

/* ---------- Khai báo ---------- */
/*
 * kind: dưới chân là gì, để bước lên thì kêu cho đúng. 'gach' (gạch, đá), 'nhua' (nhựa đường, xi măng), 'dat', 'co', 'cat', 'go', 'soi'.
 * Khoảnh vuông cao y
 */
export const floor = (x0, x1, z0, z1, y, kind = 'gach') => floors.add({ x0, x1, z0, z1, y, kind, tag: tagNow() }, x0, x1, z0, z1);

/*
 * Lối đi thẳng từ a tới b, nửa bề ngang w, cao y (một số, hoặc hàm của t từ 0 ở đầu a tới 1 ở đầu b).
 * over: bắc trên mặt nước, đi được dù bên dưới là nước.
 */
export function deck([ax, az], [bx, bz], w, y, over = true, kind = 'go') {
  const l = Math.hypot(bx - ax, bz - az) || 1,
    o = { ax, az, ux: (bx - ax) / l, uz: (bz - az) / l, l, w, y, kind, tag: tagNow() };
  if (over) decks.push(o);
  return floors.add(o, Math.min(ax, bx) - w, Math.max(ax, bx) + w, Math.min(az, bz) - w, Math.max(az, bz) + w);
}
/* Sàn tròn */
export function plate(x, z, r, y, over = false, kind = over ? 'go' : 'gach') {
  const o = { x, z, r, y, kind, tag: tagNow() };
  if (over) decks.push(o);
  return floors.add(o, x - r, x + r, z - r, z + r);
}
export const hill = (region, height) => {
  hills[region] = height;
};
/* Một mảng bờ cong: các điểm [x, z] đi vòng quanh */
function area(pts, kind) {
  const xs = pts.map(p => p[0]),
    zs = pts.map(p => p[1]);
  return { pts, kind, tag: tagNow(), x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) };
}
/* Vùng nước. kind: 'ao' nước đứng, 'suoi', 'song', 'bien' */
export const water = (pts, kind = 'ao') => waters.push(area(pts, kind));
/* Sân đất, bãi cát, lối mòn: chỉ để biết bước chân kêu ra sao */
export const soil = (pts, kind) => soils.push(area(pts, kind));
/* Đường đi: người tìm đường sẽ ưu tiên chỗ này hơn là băng ruộng */
export const lane = (x0, x1, z0, z1, kind = '') => lanes.add({ x0, x1, z0, z1, kind, tag: tagNow() }, x0, x1, z0, z1);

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

/* ---------- Dưới chân là gì ---------- */
/* Sân và lối đi nằm trong các khu nhà của Phố Cũ: x0, x1, z0, z1, loại */
const YARDS = [
  [-10.1, -1.9, -10.1, 10.1, 'nhua'], // nền chợ và sân sau các dãy nhà
  [1.9, 10.1, -10.1, -1.9, 'nhua'],
  [7.25, 8.2, 3, 6.4, 'gach'], // lối vào đình
  [7.42, 8.02, 1.6, 3.2, 'gach'],
  [13.5, 15.9, -10, -2.4, 'nhua'], // sân trường
  [PITCH.x - PITCH.w / 2 - 0.25, PITCH.x + PITCH.w / 2 + 0.25, PITCH.z - PITCH.d / 2 - 0.3, PITCH.z + PITCH.d / 2 + 0.3, 'dat'],
];
function oldSurface(x, z) {
  if (x > PIER.x0 && x < PIER.x1 && z > PIER.z0 && z < PIER.z1) return 'go';
  if (Math.min(roadGap(x), roadGap(z)) < LANE) return 'nhua';
  if (paved(x, z) || Math.hypot(x - POND.x, z - POND.z) < POND.r + 0.5) return 'gach';
  return YARDS.find(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1)?.[4] || 'co';
}
/* Mặt sàn cao nhất thắng, rồi tới mảng đất mảng cát, rồi tới mặt đường. Không có gì thì là cỏ */
export function surface(x, z) {
  let top = null,
    y = -9;
  for (const o of floors.at(x, z)) {
    const h = on(o, x, z) ? height(o, x, z) : -9;
    if (h > y) [top, y] = [o, h];
  }
  if (top) return top.kind;
  const here = o => o.kind && lit(o) && inBox(o, x, z),
    soil = soils.find(o => here(o) && within(o.pts, x, z));
  if (soil) return soil.kind;
  return inOldTown(x, z) ? oldSurface(x, z) : lanes.at(x, z).find(here)?.kind || 'co';
}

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

/* Nước gần nhất trong vòng m: { d, x, z, kind }, để biết có nghe tiếng sóng, tiếng suối không */
export function nearWater(x, z, m) {
  const d = Math.max(0, Math.hypot(x - POND.x, z - POND.z) - POND.r);
  let best = d < m ? { d, x: POND.x, z: POND.z, kind: 'ao' } : null;
  for (const w of waters) {
    if (!lit(w) || !reach(w, x, z, m)) continue;
    const b = rim(w.pts, x, z),
      far = within(w.pts, x, z) ? 0 : b.d;
    if (far < (best ? best.d : m)) best = { d: far, x: b.x, z: b.z, kind: w.kind };
  }
  return best;
}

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
