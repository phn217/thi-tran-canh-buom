// Hai người gặp nhau ở cùng một chỗ thì nói chuyện gì.
import { rel, mrel, like, bizOf, kin, happen, mood, match, free } from './base.js';
import { makeup, quarrel } from './quarrel.js';
import { R, drawR, pickR } from './rng.js';
import { gossip } from './rumor.js';
import { traits, fit, spark } from './world.js';
import { CAST } from '../../data/residents.js';
import { KINDS } from '../../data/shops.js';

/* Gom người theo từng chỗ, rồi chọn ai bắt chuyện với ai */
export function mingle(S, io) {
  const T = traits(S.seed),
    g = {},
    h = S.hour;
  S.p.forEach((p, i) => {
    if (p.sick || p.pl === 'ngoai') return;
    const k = p.pl === 'sap' ? 'cho' : p.pl[0] === 'f' ? p.pl.slice(1) : p.pl;
    (g[k] ??= []).push(i);
  });
  for (const pl of Object.keys(g).sort()) {
    const L = g[pl];
    if (L.length < 2 || (pl[0] === 'h' && h !== 19 && h !== 12)) continue;
    for (const i of L) {
      if (R(S.seed, S.day, h, i, 'noi') > 0.24 + T[i].x * 0.38) continue;
      let j = -1,
        bs = -1e9;
      for (const c of L)
        if (c !== i) {
          const o = rel(S, i, c),
            w =
              0.35 +
              o.k / 28 +
              Math.max(0, o.a) / 24 +
              (Math.max(0, -o.a) * T[i].n) / 30 +
              (S.p[i].love === c ? 5 : 0) +
              o.r / 22,
            s = drawR(R(S.seed, S.day, h, i, c, 'gap'), w);
          if (s > bs) {
            bs = s;
            j = c;
          }
        }
      talk(S, io, i, j, pl, L);
    }
  }
}

/* Mỗi chỗ có một cớ cãi nhau riêng */
const TOPIC_AT = { cho: ['gia', 'hang'], ao: ['co', 'loi'], truong: ['loi'], dinh: ['co', 'loi'] };

/* Một cuộc nói chuyện: cãi, hóng chuyện, an ủi, để ý nhau, hoặc chỉ hỏi thăm */
function talk(S, io, i, j, pl) {
  const T = traits(S.seed),
    o = mrel(S, i, j),
    h = S.hour,
    u = k => R(S.seed, S.day, h, i, j, k),
    c = fit(S, i, j),
    kid = CAST[i].age < 18 || CAST[j].age < 18;
  if (o.a < -22) {
    // đang giận
    if (o.q !== undefined && makeup(S, io, i, j)) return;
    if (u('cai') < 0.01 + T[i].n * 0.035) {
      if (quarrel(S, io, i, j, S.debts.some(d => d.f === i && d.t === j) ? 'no' : 'cu', pl, 6)) return;
    }
    S.talk.push({ a: i, b: j, k: 'lanh' });
    like(S, i, j, 0.5);
    return;
  }
  const debt = S.debts.find(d => d.f === i && d.t === j && S.day - d.day > 6);
  if (debt && u('doi') < 0.3 && quarrel(S, io, i, j, 'no', pl, 10, [debt.c])) return;
  const base = kid
    ? 0.0008
    : 0.001 +
      T[i].n * 0.005 +
      (S.p[i].mood < -30 ? 0.012 : 0) +
      (c < -0.3 ? 0.005 : 0) +
      (S.p[i].love === j ? (S.p[i].lt === 'vc' ? 0.004 : 0.05 * (0.6 - c)) : 0);
  if (u('gay') < base) {
    const A = bizOf(S, i),
      B = bizOf(S, j),
      tp =
        S.p[i].love === j
          ? T[i].h > 0.5
            ? 'ghen'
            : 'quen'
          : kin(S, i, j)
            ? 'nha'
            : A && B && KINDS[A.k].sec.some(s => KINDS[B.k].sec.includes(s))
              ? 'khach'
              : S.p[i].boss >= 0 && S.p[i].boss === S.p[j].boss
                ? 'viec'
                : pickR(TOPIC_AT[pl] || ['loi', 'muon'], u('de'));
    if (quarrel(S, io, i, j, tp, pl, 4)) return;
  }
  if (T[i].h > 0.3 && u('tin') < T[i].h * 0.62 && gossip(S, io, i, j)) return;
  const tale = S.ru.find(
    r =>
      !r.dead &&
      r.src >= 0 &&
      r.neg < 0 &&
      S.day - r.day <= 5 &&
      r.about.includes(j) &&
      r.src !== j &&
      r.src !== i &&
      S.p[i].know[r.id] &&
      !(r.mach || []).includes(j),
  );
  if (tale && o.a > 42 && u('mach') < 0.05 + T[i].x * 0.06) {
    (tale.mach ??= []).push(j);
    happen(
      S,
      io,
      'mach',
      [i, j, tale.src],
      {
        w: 19,
        k: String(tale.id),
        c: [tale.c],
        x: { r: tale.kind, ...tale.x },
        pl,
        why: [
          ['than', o.a * 0.5, o.c],
          ['ngai', -T[i].c * 14],
        ],
      },
      id => {
        like(S, j, tale.src, -16 - T[j].n * 12, id);
        mrel(S, j, tale.src).q = S.day;
        mood(S, j, -10, id);
        like(S, j, i, 4, id);
      },
      { im: () => {} },
    );
    return;
  }
  if (S.p[j].mood < -28 && o.a > 18 && u('an') < 0.6) {
    mood(S, j, 7 + T[i].r * 6);
    like(S, j, i, 3 + T[i].r * 2);
    S.talk.push({ a: i, b: j, k: 'anui' });
    return;
  }
  if (!kid && match(S, i, j) && free(S, i)) {
    // rung động
    const sp = spark(S, i, j);
    if (sp > 0.5 || o.r > 20) {
      const mai = S.p.some((p, k) => p.pl === pl && (CAST[k].short === 'Ông Tơ' || CAST[k].short === 'Bà Nguyệt'));
      o.r = Math.min(
        100,
        o.r + (1.2 + (sp - 0.5) * 7 + Math.max(0, c) * 2 + T[i].m * 1.5) * (S.fest ? 2.2 : 1) * (mai ? 1.4 : 1),
      );
      if (o.r > 26 && free(S, j)) {
        like(S, i, j, 1.6);
        S.talk.push({ a: i, b: j, k: 'thuong' });
        return;
      }
    }
  }
  if (S.p[i].love === j && S.p[i].lt !== 'vc') {
    o.r = Math.min(100, o.r + 1.3);
    like(S, i, j, 0.8 + c * 1.6);
    S.talk.push({ a: i, b: j, k: 'yeu' });
    return;
  }
  const d = 0.75 + c * 1.5 + (u('vui') - 0.5) * 1.6;
  like(S, i, j, d);
  like(S, j, i, d * 0.8);
  mood(S, i, d > 0 ? 1 : -1.5);
  S.talk.push({ a: i, b: j, k: d < -0.4 ? 'lac' : S.p[i].love === j ? 'vc' : kid ? 'tre' : 'chuyen' });
}
