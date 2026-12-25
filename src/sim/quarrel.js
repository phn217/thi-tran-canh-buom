// Cãi nhau, làm hòa, người đứng ra hòa giải, và chuyện lặt vặt giữa hàng xóm.
import { rel, sum, kin, like, mood, bizOf, rep, mrel, happen, N, adult, match, free } from './base.js';
import { placeOf, wet } from './going.js';
import { R, pickR, drawR } from './rng.js';
import { rumor } from './rumor.js';
import { traits } from './world.js';
import { byName, CAST } from '../../data/residents.js';

/* Hai người cãi nhau, nếu cộng hết lý do lại là đủ */
export function quarrel(S, io, a, b, topic, pl, extra = 0, causes = []) {
  if (a === b || S.p[a].sick || S.p[b].sick) return null;
  const T = traits(S.seed),
    o = rel(S, a, b),
    q = rel(S, b, a);
  if (S.p[a].qd === S.day || S.p[b].qd === S.day) return null;
  const why = [
    ['nong', (T[a].n - 0.3) * 44],
    ['nongkia', (T[b].n - 0.4) * 24],
    ['chuyen', 14 + extra, 0, topic],
    ['mood', -Math.min(0, S.p[a].mood) * 0.32, S.p[a].mood < -15 ? S.p[a].mc : 0],
    ['cu', Math.max(0, -o.a) * 0.34, o.c],
    ['quy', -Math.max(0, (o.a + q.a) / 2) * 0.42],
    ['nhin', -T[a].c * 18],
  ];
  if (sum(why) < 25) return null;
  const wit = S.p
    .map((p, i) => i)
    .filter(i => i !== a && i !== b && S.p[i].pl === pl)
    .slice(0, 14);
  const hit = (k, id) => {
    const soft = kin(S, a, b) ? 0.55 : 1;
    S.p[a].qd = S.p[b].qd = S.day;
    like(S, a, b, -(17 + 15 * T[a].n) * k * soft, id);
    like(S, b, a, -(17 + 15 * T[b].n) * k * soft, id);
    mood(S, a, -13 * k, id);
    mood(S, b, -13 * k, id);
    for (const x of [a, b]) {
      const z = bizOf(S, x);
      if (z && pl === placeOf(z)) rep(z, -4 * k, id);
      const m = mrel(S, x, x === a ? b : a);
      m.q = S.day;
    }
    if (wit.length || k > 1)
      rumor(S, [a, b], 'cai', -0.8 * k, id, k > 1 ? S.p.map((_, i) => i).filter(i => R(S.seed, id, i, 'nghe') < 0.22) : wit, {
        topic,
      });
  };
  return happen(
    S,
    io,
    'cai',
    [a, b],
    {
      w: 24 + Math.min(20, wit.length * 1.6) + (bizOf(S, a) || bizOf(S, b) ? 6 : 0),
      k: topic,
      x: { topic, n: wit.length },
      pl,
      why,
      c: causes,
    },
    id => {
      hit(1, id);
      S.talk.push({ a, b, k: 'cai', x: topic, big: 1 });
    },
    {
      xinloi: id => {
        S.p[a].qd = S.p[b].qd = S.day;
        like(S, b, a, 16, id);
        like(S, a, b, 9, id);
        mood(S, a, 5, id);
        mood(S, b, 7, id);
      },
      tranh: id => {
        S.p[a].qd = S.p[b].qd = S.day;
        mrel(S, a, b).c = id;
        mrel(S, b, a).c = id;
      },
      lon: id => hit(1.8, id),
    },
  );
}

/* Hai người làm hòa; med là người đứng ra hòa giải, nếu có */
export function makeup(S, io, a, b, med = -1) {
  const T = traits(S.seed),
    o = rel(S, a, b),
    days = S.day - (o.q ?? S.day);
  if (days < 1 || S.p[a].md === S.day) return false;
  S.p[a].md = S.day;
  const why = [
    ['nguoi', Math.min(30, days * 7)],
    ['denhan', (0.5 - T[a].d) * 34],
    ['than', o.k * 0.22],
    ['khuyen', med >= 0 ? 16 + Math.max(0, rel(S, a, med).a) * 0.2 : 0, 0, med],
    ['gian', o.a * 0.36, o.c],
    ['siDien', -T[a].d * 22],
  ];
  if (sum(why) + (R(S.seed, S.day, a, b, 'hoa') - 0.5) * 26 < 9) return false;
  happen(
    S,
    io,
    'hoa',
    med >= 0 ? [a, b, med] : [a, b],
    { w: 28 + (med >= 0 ? 6 : 0), pl: S.p[a].pl, why, c: [o.c], x: { med } },
    id => {
      for (const [x, y] of [
        [a, b],
        [b, a],
      ]) {
        const m = mrel(S, x, y);
        m.a = Math.max(m.a, 6) + 12;
        m.c = id;
        delete m.q;
        mood(S, x, 14, id);
      }
      if (med >= 0) {
        like(S, a, med, 8, id);
        like(S, b, med, 8, id);
      }
      S.talk.push({ a, b, k: 'hoa', big: 1 });
    },
    {
      khong: id => {
        like(S, b, a, -8, id);
      },
    },
  );
  return true;
}

/* Những cớ để cãi nhau, và những cớ để giúp nhau */
const BAD = ['xe', 'karaoke', 'ga', 'rac', 'nuoc', 'khoi', 'muon', 'cho', 'thoi'],
  GOOD = ['vi', 'mai', 'mua', 'che', 'gio', 'day', 'dat'];

/* Hai nhà sát vách */
function near(S, i, j) {
  const a = S.p[i].home,
    b = S.p[j].home;
  return a !== b && a[0] === b[0] && Math.abs(a.slice(1) - b.slice(1)) <= 1;
}

/* Mỗi ngày có năm dịp: ba dịp dễ va chạm, hai dịp dễ giúp nhau */
export function incidents(S, io) {
  const T = traits(S.seed);
  for (let n = 0; n < 5; n++) {
    const r = k => R(S.seed, S.day, n, k);
    if (8 + Math.floor(r('gio') * 11) !== S.hour) continue;
    if (n < 3) {
      // ba dịp va chạm, không phải dịp nào cũng nổ ra
      const tp = pickR(BAD, r('loai'));
      let a = Math.floor(r('a') * N),
        b = -1,
        bs = -1e9;
      if (tp === 'xe' || tp === 'thoi') {
        const l = S.b.filter(x => x.open && x.lot >= 0);
        a = l[Math.floor(r('q') * l.length)].owner;
      }
      if (n === 0 && S.day <= 9 && S.day === 5 + Math.floor(R(S.seed, 'lanminh') * 4)) {
        a = byName.Lan;
        b = byName.Minh;
        if (S.p[a].boss >= 0) {
          quarrel(S, io, a, b, 'xe', placeOf(S.b[S.p[a].boss]), 26);
          continue;
        }
      }
      if (!adult(a) || S.p[a].sick) continue;
      for (let j = 0; j < N; j++)
        if (j !== a && adult(j) && !kin(S, a, j) && !S.p[j].sick) {
          const o = rel(S, a, j),
            w = (near(S, a, j) ? 5 : 0) + o.k / 25 + Math.max(0, -o.a) / 12 + T[j].n;
          const s = drawR(R(S.seed, S.day, n, j, 'b'), w + 0.05);
          if (s > bs) {
            bs = s;
            b = j;
          }
        }
      if (b >= 0) quarrel(S, io, a, b, tp, S.p[a].pl === 'ngoai' ? S.p[a].home : S.p[a].pl, r('to') * 19);
    } else {
      const tp = pickR(GOOD, r('loai'));
      if (tp === 'mua' && !wet(S)) continue;
      let a = Math.floor(r('a') * N),
        b = -1,
        bs = -1e9;
      if (!adult(a) || S.p[a].sick || T[a].r < 0.3) continue;
      for (let j = 0; j < N; j++)
        if (j !== a && !kin(S, a, j) && CAST[j].age > 12) {
          const s = drawR(R(S.seed, S.day, n, j, 'b'), (near(S, a, j) ? 3 : 0.4) + rel(S, a, j).k / 40);
          if (s > bs) {
            bs = s;
            b = j;
          }
        }
      happen(
        S,
        io,
        'giup',
        [a, b],
        {
          w: 22,
          k: tp,
          x: { topic: tp },
          pl: S.p[b].pl === 'ngoai' ? S.p[b].home : S.p[b].pl,
          why: [
            ['rong', T[a].r * 40],
            ['than', Math.max(0, rel(S, a, b).a) * 0.3],
            ['ngai', -8],
          ],
        },
        id => {
          like(S, b, a, 22, id);
          like(S, a, b, 9, id);
          mood(S, b, 14, id);
          mood(S, a, 7, id);
          if (rel(S, b, a).q !== undefined && rel(S, b, a).a > -20) {
            delete mrel(S, b, a).q;
            delete mrel(S, a, b).q;
          }
          if (match(S, b, a) && free(S, a) && free(S, b)) mrel(S, b, a).r += 10;
          rumor(S, [a], 'tot', 0.6, id, [b], { topic: tp, o: b });
          S.talk.push({ a: b, b: a, k: 'camon', big: 1 });
        },
        {
          lo: id => {
            mood(S, b, -6, id);
          },
        },
      );
    }
  }
}

/* Cuối ngày có người lớn tuổi đứng ra giảng hòa cho đôi giận nhau dữ nhất */
export function mediate(S, io) {
  const M = ['Ông Khôi', 'Tâm', 'Ông Tơ', 'Bà Phước', 'Ngoại Tư'].map(x => byName[x]);
  if (R(S.seed, S.day, 'giai') > 0.5) return;
  let best = null,
    bs = 0;
  for (let i = 0; i < N; i++)
    for (const k in S.p[i].rel) {
      const o = S.p[i].rel[k],
        j = +k;
      if (o.q !== undefined && S.day - o.q >= 2 && o.a < -12 && S.p[i].md !== S.day) {
        const s = -o.a + o.k * 0.4 + R(S.seed, S.day, i, j, 'gg') * 20;
        if (s > bs) {
          bs = s;
          best = [i, j];
        }
      }
    }
  if (!best) return;
  const [i, j] = best,
    m = M.filter(x => x !== i && x !== j && !S.p[x].sick).sort(
      (x, y) => rel(S, i, y).a + rel(S, j, y).a - rel(S, i, x).a - rel(S, j, x).a,
    )[0];
  if (m !== undefined) makeup(S, io, i, j, m);
}
