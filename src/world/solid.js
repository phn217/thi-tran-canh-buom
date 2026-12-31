// Vật cản: tường, cây, cột. Lo việc không đi xuyên tường, máy quay không bị che, và chỗ nào có mái.
import { HOUSES, local, DEPTH, heightOf, POND, DINH, SCHOOL, GATE, BANYAN, PIER, BOARD } from './map.js';
import { WORLD } from './area.js';
import { shore } from './ground.js';
import { Near } from './near.js';
import { TAGS, lit, tagNow } from './tags.js';

export { TAGS };

const REACH = 0.4; // người to nhất cũng chưa tới số này
const walls = new Near(2), // mọi vật cản dưới chân
  boxes = new Near(6), // tường cao, che được máy quay
  poles = new Near(6), // cột và thân cây
  crowns = new Near(6),
  fronds = new Near(6), // tàu lá dừa
  roofs = new Near(6),
  eaves = new Near(6);

/* Hình hộp cao h, và hình tròn bán kính r. tag: chỉ cản khi đồ vật đó đang bày ra */
export function rect(x0, x1, z0, z1, h = 3, tag = tagNow()) {
  const o = { x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), h, tag };
  walls.add(o, o.x0 - REACH, o.x1 + REACH, o.z0 - REACH, o.z1 + REACH);
  if (h >= 1) boxes.add(o, o.x0 - 0.15, o.x1 + 0.15, o.z0 - 0.15, o.z1 + 0.15);
  return o;
}
export function disc(x, z, r, h = 1, tag = tagNow()) {
  const o = { x, z, r, h, tag },
    a = r + REACH,
    b = r + 0.2;
  walls.add(o, x - a, x + a, z - a, z + a);
  if (h >= 1) poles.add(o, x - b, x + b, z - b, z + b);
  return o;
}
/* Tán cây: bán kính r, từ độ cao lo tới hi. Không cản người đi, chỉ để máy quay biết mà né */
export const crown = (x, z, r, lo, hi) => crowns.add({ x, z, r, lo, hi, tag: tagNow() }, x - r, x + r, z - r, z + r);
/* Tàu lá dừa xòe quanh ngọn. Lá thưa nên máy quay đi theo bạn cứ nhìn xuyên qua, chỉ lúc dựng cảnh mới né */
export const frond = (x, z, r, lo, hi) => fronds.add({ x, z, r, lo, hi, tag: tagNow() }, x - r, x + r, z - r, z + r);
/* Mái che ở chợ, bến xe, trường, đình, rạp cưới: mặt dưới cao lo, chỗ cao nhất là hi */
export const roof = (x0, x1, z0, z1, lo, hi, tag = tagNow()) =>
  roofs.add({ x0, x1, z0, z1, lo, hi, tag }, x0 - 0.15, x1 + 0.15, z0 - 0.15, z1 + 0.15);
/* Mái hiên trước một căn nhà phố */
export const eave = h => eaves.add({ ...h, tag: tagNow() }, h.x - 1.6, h.x + 1.6, h.z - 1.6, h.z + 1.6);

const under = (r, x, z, m = 0) => x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m;

/* Điểm này nằm trong tán cây nào */
const among = (list, x, y, z) =>
  list.at(x, z).find(c => lit(c) && y > c.lo - 0.04 && y < c.hi + 0.04 && Math.hypot(x - c.x, z - c.z) < c.r);
export const leafy = (x, y, z) => among(crowns, x, y, z);
/* Điểm này nằm trong một bức tường */
export const walled = (x, z) => walls.at(x, z).some(s => !s.r && lit(s) && under(s, x, z));

/* ---------- Vật cản của Phố Cũ ---------- */
for (const h of HOUSES) {
  const a = local(h, -h.w / 2, 0),
    b = local(h, h.w / 2, -DEPTH);
  rect(a.x, b.x, a.z, b.z, heightOf(h) + 0.3);
  eave(h);
}
disc(POND.x, POND.z, POND.r + 0.08, 0).pond = true;
rect(DINH.x - DINH.d / 2, DINH.x + DINH.d / 2, DINH.z - DINH.w / 2, DINH.z + DINH.w / 2, 1.9);
rect(SCHOOL.x - SCHOOL.d / 2, SCHOOL.x + SCHOOL.d / 2, SCHOOL.z - SCHOOL.w / 2, SCHOOL.z + SCHOOL.w / 2, 2.9);
rect(GATE.x - 0.06, GATE.x + 0.06, -10, GATE.z - 0.75, 0.5);
rect(GATE.x - 0.06, GATE.x + 0.06, GATE.z + 0.75, -2.4, 0.5);
disc(BANYAN.x, BANYAN.z, 0.4, 2);
rect(18, 20.8, 1.6, 11.6, 0); // kênh nước

/* Đẩy một người có bán kính r ra khỏi vật cản */
export function collide(p, r = 0.15) {
  for (let k = 0; k < 3; k++) {
    let hit = shore(p, r);
    const pier = p.x > PIER.x0 && p.x < PIER.x1 + 0.1 && p.z > PIER.z0 - 0.05 && p.z < PIER.z1 + 0.05;
    for (const o of walls.at(p.x, p.z)) {
      if (!lit(o) || (o.pond && pier)) continue;
      if (o.r) {
        const dx = p.x - o.x,
          dz = p.z - o.z,
          d = Math.hypot(dx, dz) || 1e-4,
          m = o.r + r;
        if (d < m) {
          p.x = o.x + (dx / d) * m;
          p.z = o.z + (dz / d) * m;
          hit = true;
        }
      } else {
        const cx = Math.max(o.x0, Math.min(p.x, o.x1)),
          cz = Math.max(o.z0, Math.min(p.z, o.z1)),
          dx = p.x - cx,
          dz = p.z - cz,
          d = Math.hypot(dx, dz);
        if (d >= r) continue;
        hit = true;
        if (d > 1e-5) {
          p.x = cx + (dx / d) * r;
          p.z = cz + (dz / d) * r;
        } else {
          const e = [p.x - o.x0, o.x1 - p.x, p.z - o.z0, o.z1 - p.z],
            m = e.indexOf(Math.min(...e));
          if (m === 0) p.x = o.x0 - r;
          else if (m === 1) p.x = o.x1 + r;
          else if (m === 2) p.z = o.z0 - r;
          else p.z = o.z1 + r;
        }
      }
    }
    if (!hit) break;
  }
  const E = WORLD - 0.6;
  p.x = Math.max(-E, Math.min(E, p.x));
  p.z = Math.max(-E, Math.min(E, p.z));
  return p;
}

export const blocked = (x, z, r = 0.15) => {
  const p = collide({ x, z }, r);
  return Math.hypot(p.x - x, p.z - z) > 0.02;
};

/* Từ điểm o đi theo hướng d (đã chuẩn hóa) thì bao xa sẽ chạm tường. Dùng cho máy quay.
   Quán để trống mặt tiền, nên khi o ở trong quán thì bỏ qua chính căn đó */
export function clear(o, d, max) {
  let best = max;
  for (const s of boxes.along(o.x, o.z, o.x + d.x * max, o.z + d.z * max)) {
    if (!lit(s)) continue;
    const gap = Math.max(s.x0 - o.x, o.x - s.x1, s.z0 - o.z, o.z - s.z1);
    if (gap < 0) continue; // đang ở trong
    const m = Math.min(0.12, gap * 0.9), // tường dày thêm một chút, trừ khi đang đứng sát tường
      lo = [s.x0 - m, 0, s.z0 - m],
      hi = [s.x1 + m, s.h, s.z1 + m],
      p = [o.x, o.y, o.z],
      v = [d.x, d.y, d.z];
    let a = 0,
      b = best,
      ok = true;
    for (let k = 0; k < 3 && ok; k++) {
      if (Math.abs(v[k]) < 1e-6) {
        if (p[k] < lo[k] || p[k] > hi[k]) ok = false;
      } else {
        let t0 = (lo[k] - p[k]) / v[k],
          t1 = (hi[k] - p[k]) / v[k];
        if (t0 > t1) [t0, t1] = [t1, t0];
        a = Math.max(a, t0);
        b = Math.min(b, t1);
        if (a > b) ok = false;
      }
    }
    if (ok && a < best) best = a;
  }
  return best;
}

/* Giữa hai điểm có cột điện, cột đèn hay thân cây nào đứng chắn không */
export function fenced(a, b) {
  const dx = b.x - a.x,
    dz = b.z - a.z,
    L = dx * dx + dz * dz || 1;
  return poles.along(a.x, a.z, a.x + dx * 1.05, a.z + dz * 1.05).some(s => {
    if (!lit(s)) return false;
    const u = ((s.x - a.x) * dx + (s.z - a.z) * dz) / L;
    return u > 0.06 && u < 1.05 && Math.hypot(a.x + dx * u - s.x, a.z + dz * u - s.z) < s.r + 0.1;
  });
}

/*
 * Từ điểm a nhìn ra điểm b trên cao thì bị che nhiều hay ít: mái che, bảng tin, tán cây, cột điện.
 * Trả về một con số, 0 là thoáng hoàn toàn. Mái và tán cây che nhiều hơn cột.
 */
export function hidden(a, b) {
  const met = new Map(),
    N = 30;
  for (let n = 1; n <= N; n++) {
    const u = n / N,
      x = a.x + (b.x - a.x) * u,
      y = a.y + (b.y - a.y) * u,
      z = a.z + (b.z - a.z) * u;
    for (const r of roofs.at(x, z)) if (lit(r) && under(r, x, z, 0.12) && y > r.lo - 0.28 && y < r.hi + 0.2) met.set(r, 3);
    if (y > 0.3 && y < 1.5 && Math.abs(x - BOARD.x) < 0.7 && Math.abs(z - BOARD.z) < 0.7) met.set(BOARD, 3);
    const tree = leafy(x, y, z);
    if (tree) met.set(tree, 2.5);
    const leaf = among(fronds, x, y, z);
    if (leaf) met.set(leaf, 1.5);
    for (const s of poles.at(x, z)) {
      if (s.h <= 1 || !lit(s)) continue; // thân cây nhỏ thì bỏ qua
      if (y < s.h && Math.hypot(x - s.x, z - s.z) < s.r + 0.14) met.set(s, 1);
    }
  }
  return [...met.values()].reduce((sum, v) => sum + v, 0);
}

/* Điểm này có nằm dưới mái hiên trước nhà nào không */
const EAVES = 1; // mái hiên cao bao nhiêu

export function shaded(x, z) {
  for (const h of eaves.at(x, z)) {
    if (!lit(h)) continue;
    const dx = x - h.x,
      dz = z - h.z,
      c = Math.cos(h.ry),
      s = Math.sin(h.ry),
      out = dx * s + dz * c;
    if (Math.abs(dx * c - dz * s) < h.w / 2 + 0.06 && out > -0.05 && out < 0.72) return true;
  }
  return false;
}

/*
 * Từ mắt bạn (a) nhìn lên máy quay (b) có vướng mái che, mái hiên hay tán cây không.
 * Có thì trả về độ cao mà máy quay phải chui xuống dưới, không thì 0.
 */
export function lid(a, b) {
  let low = 0;
  const N = 16,
    dx = b.x - a.x,
    dy = b.y - a.y,
    dz = b.z - a.z,
    meet = h => {
      low = low ? Math.min(low, h) : h;
    };
  const lids = roofs.along(a.x, a.z, b.x, b.z).filter(r => b.y > r.lo && lit(r));
  for (const r of lids) {
    const u = (r.lo - a.y) / dy; // chỗ đường nhìn xuyên qua mặt dưới của mái
    if (u > 0 && under(r, a.x + dx * u, a.z + dz * u)) meet(r.lo);
  }
  for (let n = 1; n <= N; n++) {
    const x = a.x + (dx * n) / N,
      y = a.y + (dy * n) / N,
      z = a.z + (dz * n) / N;
    for (const r of lids) if (y > r.lo && y < r.hi && under(r, x, z)) meet(r.lo);
    const tree = leafy(x, y, z);
    if (tree) meet(tree.lo);
    if (y > EAVES - 0.04 && shaded(x, z)) meet(EAVES);
  }
  return low;
}
