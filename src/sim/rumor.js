// Tin đồn: ai nghe được gì, kể lại cho ai, và càng kể càng sai.
import { clamp, rel, like, bizOf, rep, record, happen } from './base.js';
import { R, pickR } from './rng.js';
import { traits } from './world.js';
import { CAST } from '../../data/residents.js';
import { KINDS } from '../../data/shops.js';

/* Sinh ra một tin mới. neg: tin xấu tới mức nào, knowers: ai biết ngay từ đầu */
export function rumor(S, about, kind, neg, c, knowers, x) {
  const r = { id: S.ru.length, about, kind, neg, c, day: S.day, src: -1, n: 0, x, told: 0 };
  S.ru.push(r);
  for (const i of about) S.p[i].know[r.id] = S.day;
  for (const i of knowers)
    if (!about.includes(i) && CAST[i].age > 9) {
      S.p[i].know[r.id] = S.day;
      r.n++;
    }
  return r;
}

/* Người i nghe được tin r từ người from, và nghĩ khác đi về người trong tin */
export function hear(S, io, i, r, from) {
  if (S.p[i].know[r.id]) return;
  S.p[i].know[r.id] = S.day;
  r.n++;
  if (r.kind === 'ban' && S.me) {
    const m = (S.me.rel[i] ??= { a: 0, k: 0, n: 0 });
    m.a = clamp(m.a + r.neg * 7, -100, 100);
    m.k = Math.min(100, m.k + 3);
  }
  for (const a of r.about)
    if (a !== i) {
      const o = rel(S, i, a);
      like(S, i, a, r.neg * 5 * (r.neg < 0 ? 1 - Math.max(0, o.a) / 110 : 1), Math.abs(r.neg) > 0.6 && o.k > 30 ? r.c : 0);
      const b = bizOf(S, a);
      if (b) rep(b, r.neg * (r.kind === 'quan' ? 1.15 : 0.62), r.c);
    }
  if (r.n === 42 && Math.abs(r.neg) > 0.5) {
    const e = record(S, io, 'ram', r.about, { w: 34 + Math.abs(r.neg) * 8, c: [r.c], x: { r: r.kind, ...r.x }, pl: 'cho' });
    r.c = e.id;
  }
}

/* Người i kể cho người j một tin đang giữ trong bụng */
export function gossip(S, io, i, j) {
  // i kể cho j nghe
  const hot = r => (r.kind === 'ban' ? 0.9 : Math.abs(r.neg)) + r.day * 0.1; // chuyện về người khách lạ lúc nào cũng đáng kể
  let best = null;
  for (const r of S.ru)
    if (
      !r.dead &&
      S.day - r.day <= 5 &&
      S.p[i].know[r.id] &&
      !S.p[j].know[r.id] &&
      !r.about.includes(i) &&
      !r.about.includes(j) &&
      (!best || hot(r) > hot(best))
    )
      best = r;
  if (!best) return false;
  const r = best;
  if (rel(S, i, r.about[0]).a > 45 && r.neg < 0) return false; // không nói xấu bạn thân
  const T = traits(S.seed)[i];
  if (!r.told) {
    r.told = 1;
    let ok = false;
    happen(
      S,
      io,
      'ke',
      [i, ...r.about],
      {
        w: 14 + T.h * 8,
        k: r.kind + r.id,
        c: [r.c],
        x: { r: r.kind, ...r.x },
        pl: S.p[i].pl,
        why: [
          ['thichke', T.h * 40],
          ['chuyenmoi', 18],
          ['ngai', -T.c * 20],
          ['thuongho', -Math.max(0, rel(S, i, r.about[0]).a) * 0.3],
        ],
      },
      id => {
        r.src = i;
        r.c = id;
        ok = true;
      },
      {
        im: id => {
          r.dead = 1;
          if (r.about.length) like(S, i, r.about[0], 6, id);
        },
        them: id => {
          r.src = i;
          r.c = id;
          r.neg = clamp(r.neg * 1.6, -1.6, 1.6);
          ok = true;
        },
      },
    );
    if (!ok) return false;
    const a = r.about[0],
      b = bizOf(S, a); // tam sao thất bản
    if (a !== undefined && r.neg < 0 && r.kind !== 'quan' && R(S.seed, S.day, i, r.id, 'bia') < T.h * 0.42 - T.c * 0.1) {
      const f = rumor(
        S,
        [a],
        b && KINDS[b.k].sec.length ? 'quan' : pickR(['dondi', 'nonan', 'trungso', 'bimat'], R(S.seed, S.day, i, 'b2')),
        -0.85,
        r.c,
        [i],
      );
      f.src = i;
      f.told = 1;
      f.fake = 1;
    }
  }
  hear(S, io, j, r, i);
  S.talk.push({ a: i, b: j, k: 'tin', r: r.id });
  return true;
}
