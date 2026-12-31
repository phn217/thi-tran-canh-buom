// Những phép tính và thao tác dùng chung của bộ mô phỏng: quan hệ, tâm trạng, uy tín, và cách ghi một sự kiện.
import { R } from './rng.js';
import { CAST, NATIVES } from '../../data/residents.js';

export const N = NATIVES; // người Phố Cũ sống bằng luật ở đây, người vùng khác sống theo giờ giấc riêng, xem settle.js

export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

/* Từ hai mươi tuổi là người lớn */
export const adult = i => CAST[i].age >= 20;

export const WED = 15000; // chi phí đám cưới, nghìn đồng

/* Quan hệ của hai người. a: thương ghét từ -100 đến 100, k: quen tới đâu, r: rung động, c: chuyện gây ra gần nhất, t: gd là người nhà, vc là vợ chồng */
export const NOREL = { a: 0, k: 0, r: 0, c: 0, t: '' };

export const rel = (S, i, j) => S.p[i].rel[j] || NOREL;

/* Như rel, nhưng tạo ra nếu hai người chưa từng gặp, để ghi vào */
export const mrel = (S, i, j) => (S.p[i].rel[j] ??= { a: 0, k: 0, r: 0, c: 0, t: '' });

/* Người nhà với nhau */
export const kin = (S, i, j) => {
  const t = rel(S, i, j).t;
  return t === 'gd' || t === 'vc';
};

/* Quán của người i, nếu có */
export const bizOf = (S, i) => S.b.find(b => b.open && b.owner === i);

/* Vui lên hoặc buồn đi d điểm; c là chuyện gây ra */
export const mood = (S, i, d, c) => {
  const p = S.p[i];
  p.mood = clamp(p.mood + d, -100, 100);
  if (c && Math.abs(d) >= 6) p.mc = c;
};

/* Người i thương người j thêm d điểm (âm là bớt thương) */
export function like(S, i, j, d, c) {
  if (i === j) return;
  const o = mrel(S, i, j),
    before = o.a;
  o.a = clamp(o.a + d * (d > 0 ? 1 - Math.max(0, o.a) / 105 : 1), -100, 100);
  o.k = Math.min(100, o.k + (Math.abs(d) > 3 ? 4 : 0.6));
  if (c) o.c = c;
  if (before < 45 && o.a >= 45 && !o.t && rel(S, j, i).a >= 40) S.newf = (S.newf || 0) + 1;
}

/* Tiếng tăm của quán lên hoặc xuống */
export const rep = (b, d, c) => {
  b.rep = clamp(b.rep + d, 2, 98);
  if (c && !b.c.includes(c)) {
    b.c.push(c);
    if (b.c.length > 5) b.c.shift();
  }
};

export const sum = why => why.reduce((s, f) => s + f[1], 0);

/* Người lớn chưa có đôi */
export const free = (S, i) => adult(i) && S.p[i].love < 0;

const gx = i => CAST[i].g;

export function match(S, i, j) {
  // đôi này có thể thương nhau không
  if (!adult(i) || !adult(j) || kin(S, i, j) || CAST[i].home === CAST[j].home) return false;
  if (Math.abs(CAST[i].age - CAST[j].age) > 4 + Math.min(CAST[i].age, CAST[j].age) * 0.2) return false;
  const q = x => R(S.seed, x, 'huong') < 0.07;
  return q(i) === q(j) && (q(i) ? gx(i) === gx(j) : gx(i) !== gx(j));
}

/* Ghi một sự kiện. why: [[mã lý do, trọng số, sự kiện gây ra?, tham số?]] */
export function record(S, io, t, who, o) {
  const causes = [...(o.c || []), ...(o.why || []).map(f => f[2])].filter(Boolean);
  const e = {
    id: S.eid++,
    d: S.day,
    h: S.hour,
    t,
    who,
    w: o.w || 10,
    c: [...new Set(causes)].slice(0, 6),
    key: keyOf(S, t, who, o.k),
  };
  if (o.x) e.x = o.x;
  if (o.pl) e.pl = o.pl;
  if (o.why) e.why = o.why.filter(f => Math.abs(f[1]) >= 3).map(f => [f[0], Math.round(f[1]), f[3]]);
  for (const i of who) {
    if (i >= N) continue;
    const m = S.p[i].mem;
    m.push([e.id, e.w]);
    if (m.length > 12) {
      let k = 0;
      for (let q = 1; q < m.length - 4; q++) if (m[q][1] < m[k][1]) k = q;
      m.splice(k, 1);
    }
  }
  io.log.push(e);
  return e;
}

const keyOf = (S, t, who, k) => `${t}|${S.day}|${who.join(',')}|${k || ''}`;

/* Mọi ngã rẽ đi qua đây: nếu người chơi đã đổi chuyện này thì chạy phương án thay thế */
export function happen(S, io, t, who, o, run, alt = {}) {
  const ch = io.over[keyOf(S, t, who, o.k)];
  if (ch) {
    const e = record(S, io, 'doi', who, { w: 60, pl: o.pl, c: o.c, x: { ...o.x, of: t, alt: ch } });
    alt[ch]?.(e.id);
    return null;
  }
  const e = record(S, io, t, who, o);
  run?.(e.id, e);
  return e;
}
