// Giờ này ai đi đâu: việc làm, ăn uống, đi chơi, về nhà.
import { rel, adult, N } from './base.js';
import { R, drawR } from './rng.js';
import { traits } from './world.js';
import { CAST } from '../../data/residents.js';
import { KINDS } from '../../data/shops.js';

/* Mã chỗ của một quán: nhà số mấy ngoài mặt đường, hay một sạp trong chợ */
export const placeOf = b => (b.lot >= 0 ? 'l' + b.lot : 'sap');

/* Trời đang mưa hay bão */
export const wet = S => S.w === 'mua' || S.w === 'bao';

/* Chọn quán để ghé: theo tiếng tăm, tình cảm với chủ quán, khẩu vị và túi tiền */
export function choose(S, i, sec) {
  let best = null,
    bu = 3.45;
  for (const b of S.b) {
    if (!b.open || b.owner === i || !KINDS[b.k].sec.includes(sec)) continue;
    const a = rel(S, i, b.owner).a;
    if (a < -28) continue;
    const u =
      b.rep / 20 +
      a / 32 +
      R(S.seed, i, b.owner, b.k, 'vi') * 1.5 +
      R(S.seed, S.day, S.hour, i, b.owner, 'ghe') * 1.2 -
      (S.p[i].$ < 400 && adult(i) ? KINDS[b.k].price / 60 : 0) -
      (S.w === 'bao' ? 1.5 : 0);
    if (u > bu) {
      bu = u;
      best = b;
    }
  }
  return best;
}

/* Bốc một chỗ trong danh sách [chỗ, sức hút]; sức hút càng lớn càng dễ trúng */
function race(S, i, opts) {
  let b = null,
    bs = -1e9;
  for (const [pl, w] of opts)
    if (w > 0) {
      const s = drawR(R(S.seed, S.day, S.hour, i, pl, 'di'), w);
      if (s > bs) {
        bs = s;
        b = pl;
      }
    }
  return b;
}

/* Có ghé quán loại này không, và ghé quán nào */
function visit(S, i, sec, chance) {
  const p = S.p[i];
  if (R(S.seed, S.day, i, sec, 'an') > chance) return null;
  const b = choose(S, i, sec);
  if (!b) return null;
  p.buy = b.id;
  return placeOf(b) === 'sap' ? 'cho' : placeOf(b);
}

/* Người i đang ở đâu lúc h giờ */
export function whereTo(S, i, h) {
  const p = S.p[i],
    c = CAST[i],
    T = traits(S.seed)[i],
    r = k => R(S.seed, S.day, h, i, k),
    rd = k => R(S.seed, S.day, i, k),
    rain = wet(S),
    we = S.day % 7 === 0;
  if (p.sick || h < 5 || h >= 22 || p.stay === S.day) return p.home;
  if (
    S.tent &&
    [10, 11, 17, 18].includes(h) &&
    (S.tent.a === i || S.tent.b === i || rel(S, i, S.tent.a).a + rel(S, i, S.tent.b).a > 40 || rd('cuoi') < 0.15)
  )
    return 'rap';
  if (S.fest && h >= 17 && h <= 20 && rd('le') < 0.86) return 'hoi';
  if (p.boss >= 0) {
    const b = S.b[p.boss],
      [o, e] = KINDS[b.k].hrs,
      own = b.owner === i;
    if (b.open && h >= (own ? o : o + 1) && h < (own ? e : Math.min(e, o + 10)) && !(S.w === 'bao' && h > 12)) return placeOf(b);
  }
  const job = p.job,
    food = p.boss >= 0 && KINDS[S.b[p.boss].k].sec.includes('sang');
  if (((h === 6 && rd('som') < 0.5) || h === 7) && !food && p.job !== 'huu') {
    const v = p.buyD !== S.day && !(h === 7 && ['hs', 'gv'].includes(job)) && visit(S, i, 'sang', 0.34 + T.x * 0.2);
    if (v) {
      p.buyD = S.day;
      return v;
    }
  }
  if (!we && (job === 'hs' || job === 'gv') && ((h >= 7 && h < 11) || (h >= 13 && h < 16))) return 'truong';
  if (h === 11 || h === 12) {
    if (job !== 'lai' && job !== 'yta' && p.lunch !== S.day) {
      const v = visit(S, i, 'trua', 0.3);
      if (v) {
        p.lunch = S.day;
        return v;
      }
    }
    if (!['lai', 'yta', 'ho'].includes(job)) return p.home;
  }
  if (['yta', 'lai'].includes(job) && h >= 6 && h < 16) return 'ngoai';
  if (job === 'ho' && h >= 7 && h < 16 && !rain) return 'ngoai';
  if (job === 'om' && h >= 6 && h < 18) return r('cuoc') < 0.45 ? 'ngoai' : rain ? p.home : 'ben';
  if (job === 'ruong' && ((h >= 5 && h < 10) || (h >= 14 && h < 17)) && S.w !== 'bao') return 'ruong';
  if (job === 'moc' && h >= 7 && h < 16) return 'f' + p.home;
  if (['to', 'phuong', 'canh', 'dinh'].includes(job) && h >= 8 && h < 16)
    return r('tuan') < 0.3 && job !== 'dinh'
      ? race(S, i, [
          ['cho', 1],
          ['ao', 1],
          ['ben', 0.6],
        ])
      : 'dinh';
  if (['veso', 'buudien'].includes(job) && h >= 7 && h < 17) {
    const b = S.b.filter(b => b.open && b.lot >= 0);
    return r('rao') < 0.4 ? 'cho' : r('rao') < 0.55 && !rain ? 'ben' : placeOf(b[Math.floor(r('nha') * b.length)]);
  }
  if ((h === 8 || h === 16) && head(S, i) && rd('cho') < 0.9 && rd('buoi') < 0.6 === (h === 8)) {
    p.buy = -2;
    return 'cho';
  }
  if (h === 17 && adult(i) && rd('do') < 0.3) {
    const v = visit(S, i, 'do', 1);
    if (v) return v;
  }
  if (h === 10 || h === 17)
    for (const s of ['toc', 'may', 'xe'])
      if (adult(i) && R(S.seed, S.day, i, s, 'can') < (s === 'may' ? 0.025 : 0.05)) {
        const v = visit(S, i, s, 1);
        if (v) return v;
      }
  if (h === 18 && rd('toi') < 0.22) {
    const v = visit(S, i, 'toi', 1);
    if (v) return v;
  }
  if (p.love >= 0 && p.lt !== 'vc' && h >= 18 && h <= 20 && !S.p[p.love].sick) {
    // hẹn hò
    const a = Math.min(i, p.love),
      z = Math.max(i, p.love);
    if (R(S.seed, S.day, a, z, 'hen') < 0.62 && rel(S, a, z).a > 0 && rel(S, z, a).a > 0) {
      if (h === 18) return 'ao';
      const l = S.b.filter(b => b.open && KINDS[b.k].sec.includes('uong'));
      if (h === 19 && l.length) {
        const b = l[Math.floor(R(S.seed, S.day, a, z, 'quan') * l.length)];
        p.buy = b.id;
        return placeOf(b);
      }
    }
  }
  const lazy = (h >= 13 && h < 17) || (h >= 18 && h < 21) || (h >= 8 && h < 11);
  if (lazy) {
    if (job === 'hs' && c.age >= 11 && (h === 16 || h === 18) && rd('net') < 0.3) {
      const v = visit(S, i, 'choi', 1);
      if (v) return v;
    }
    if ((h === 14 || h === 15 || h === 19) && c.age > 11) {
      const v = visit(S, i, 'uong', (h === 19 ? 0.26 : 0.16) + T.x * 0.2);
      if (v) return v;
    }
    return race(S, i, [
      [p.home, 1.5 - T.x * 0.7 + (rain ? 1.6 : 0) + (p.mood < -30 ? 0.8 : 0)],
      ['ao', rain ? 0 : 0.5 + T.m * 0.7 + (c.age < 16 ? 0.6 : 0)],
      ['cho', h < 17 ? 0.3 + T.h * 0.8 : 0],
      ['f' + p.home, rain ? 0 : 0.5 + T.h * 0.4],
      ['dinh', rain ? 0 : c.age > 58 ? 0.8 : 0.15],
    ]);
  }
  if (h === 6 || h === 17)
    return race(S, i, [
      [p.home, 1.4],
      ['ao', rain ? 0 : c.age > 58 && h === 6 ? 2.2 : 0.4 + T.x * 0.4],
      ['f' + p.home, rain ? 0 : 0.5],
    ]);
  return p.home;
}

/* Có phải người lo chợ búa của nhà mình không */
function head(S, i) {
  if (!adult(i)) return false;
  for (let j = 0; j < N; j++)
    if (
      j !== i &&
      S.p[j].home === S.p[i].home &&
      adult(j) &&
      !S.p[j].sick &&
      (['huu', 'noitro', 'that', 'tudo'].includes(S.p[j].job) ? 1 : 0) * 1000 - j >
        (['huu', 'noitro', 'that', 'tudo'].includes(S.p[i].job) ? 1 : 0) * 1000 - i
    )
      return false;
  return true;
}
