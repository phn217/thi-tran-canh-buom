// Tình cảm: để ý, tỏ tình, quen nhau, chia tay, và đám cưới.
import { WED, N, adult, rel, mood, mrel, bizOf, like, happen, free, match, sum } from './base.js';
import { borrow } from './money.js';
import { R } from './rng.js';
import { rumor } from './rumor.js';
import { traits, spark } from './world.js';

/* Ngày cưới của cặp w */
export function wedding(S, io, w) {
  const { a, b } = w;
  if (S.p[a].love !== b) {
    w.done = 1;
    return;
  }
  if (S.p[a].sick || S.p[b].sick || S.w === 'bao') {
    w.day += 2;
    return;
  }
  let has = S.p[a].$ + S.p[b].$,
    lc = [];
  const got = [a, b]
    .map(i => S.p[i].gc)
    .filter(g => g && S.day - g[1] < 21)
    .map(g => g[0]);
  if (has < WED + 600) {
    for (const x of S.p[a].$ > S.p[b].$ ? [a, b] : [b, a]) {
      if (has >= WED + 600) break;
      const id = borrow(S, io, x, Math.ceil((WED + 600 - has) / 500) * 500, 'cuoi', [w.c]);
      if (id) {
        lc.push(id);
        has = S.p[a].$ + S.p[b].$;
      }
    }
  }
  const go = id => {
    let m = WED;
    for (const x of [a, b]) {
      const t = Math.min(m, Math.round(x === a ? (WED * S.p[a].$) / Math.max(1, has) : m));
      S.p[x].$ = Math.max(0, S.p[x].$ - t);
      m -= t;
    }
    S.tent = { a, b };
    for (let i = 0; i < N; i++)
      if (i !== a && i !== b && adult(i) && rel(S, i, a).a + rel(S, i, b).a > 40 && S.p[i].$ > 600) {
        S.p[i].$ -= 100;
        S.p[a].$ += 50;
        S.p[b].$ += 50;
        mood(S, i, 6);
      }
    for (const [x, y] of [
      [a, b],
      [b, a],
    ]) {
      const m = mrel(S, x, y);
      m.a = 95;
      m.r = 95;
      m.c = id;
      m.t = 'vc';
      S.p[x].lt = 'vc';
      S.p[x].ls = S.day;
      mood(S, x, 45, id);
    }
    const [mv, to] =
      bizOf(S, a) ||
      (!bizOf(S, b) && S.p.filter(p => p.home === S.p[a].home).length < S.p.filter(p => p.home === S.p[b].home).length)
        ? [b, a]
        : [a, b];
    S.p[mv].home = S.p[to].home;
    for (let i = 0; i < N; i++)
      if (i !== mv && S.p[i].home === S.p[to].home && i !== to) {
        mrel(S, i, mv).t = mrel(S, mv, i).t = 'gd';
        like(S, i, mv, 18, id);
        like(S, mv, i, 18, id);
      }
    w.done = 1;
  };
  const wait = id => {
    w.day += 4;
    w.late++;
    w.c = id;
    for (const [x, y] of [
      [a, b],
      [b, a],
    ]) {
      mood(S, x, -20, id);
      like(S, x, y, -4 - w.late * 4, id);
    }
  };
  if (has >= WED + 600)
    happen(
      S,
      io,
      'cuoi',
      [a, b],
      {
        w: 96,
        pl: 'rap',
        c: [w.c, ...lc, ...got, rel(S, a, b).c],
        why: [
          ['thuongnhau', 60],
          ['dutien', 30, lc[0] || got[0] || 0],
        ],
      },
      go,
      { hoan: wait },
    );
  else
    happen(
      S,
      io,
      'hoan',
      [a, b],
      {
        w: 64,
        x: { m: Math.round(WED - has), n: w.late + 1 },
        c: [w.c],
        why: [
          ['thieutien', 52, Math.max(S.p[a].dc, S.p[b].dc)],
          ['khongvay', 24, S.p[a].rf || S.p[b].rf],
          ['muoncuoi', -28],
        ],
      },
      wait,
      {
        cuoi: id => {
          S.p[a].$ += WED - has + 600;
          has = WED + 600;
          go(id);
        },
      },
    );
}

/* Mỗi tối: ai tỏ tình, ai chia tay, ai tính chuyện cưới */
export function love(S, io) {
  const T = traits(S.seed);
  for (let i = 0; i < N; i++) {
    const p = S.p[i];
    if (free(S, i)) {
      // tỏ tình
      let j = -1,
        br = 44;
      for (const k in p.rel)
        if (p.rel[k].r > br && free(S, +k) && match(S, i, +k) && p.rel[k].a > 12) {
          br = p.rel[k].r;
          j = +k;
        }
      if (j < 0 || (p.no?.[j] ?? -99) > S.day - 9) continue;
      const o = rel(S, i, j),
        q = rel(S, j, i);
      const why = [
        ['tham', (o.r - 30) * 0.8],
        ['mong', (T[i].m - 0.4) * 26],
        ['hoi', S.fest ? 16 : 0],
        ['ngai', -(1 - T[i].x) * 18],
        ['somat', -T[i].d * 16],
      ];
      if (sum(why) + (R(S.seed, S.day, i, j, 'to') - 0.5) * 30 < 14) continue;
      const yes = q.a * 0.55 + q.r * 0.9 + (spark(S, i, j) - 0.4) * 34 + (R(S.seed, i, j, 'gat') - 0.5) * 18 > 32,
        x = { ok: yes };
      const win = id => {
          for (const [a, b] of [
            [i, j],
            [j, i],
          ]) {
            S.p[a].love = b;
            S.p[a].lt = 'ny';
            S.p[a].ls = S.day;
            const m = mrel(S, a, b);
            m.r = Math.max(m.r, 58);
            m.a = Math.max(m.a, 48) + 6;
            m.c = id;
            mood(S, a, 28, id);
          }
          rumor(S, [i, j], 'yeu', 0.2, id, [], {});
        },
        lose = id => {
          (p.no ??= {})[j] = S.day;
          mrel(S, i, j).r *= 0.5;
          like(S, i, j, -6, id);
          mood(S, i, -24, id);
          rumor(S, [i, j], 'to', -0.15, id, [], {});
        };
      happen(S, io, 'to', [i, j], { w: yes ? 48 : 30, x, pl: S.fest ? 'dinh' : 'ao', why, c: [o.c, q.c] }, yes ? win : lose, {
        im: () => {
          (p.no ??= {})[j] = S.day - 5;
        },
        nguoc: yes ? lose : win,
      });
    } else if (p.lt !== 'vc' && i < p.love) {
      const j = p.love,
        o = rel(S, i, j),
        q = rel(S, j, i),
        low = Math.min(o.a, q.a),
        t = S.day - p.ls;
      if (low < 24) {
        const why = [
          ['nguoilanh', 42 - low, o.c],
          ['nong', (T[i].n - 0.3) * 20],
          ['conthuong', -Math.max(0, Math.min(o.r, q.r) - 40) * 0.35],
        ];
        if (sum(why) < 8) continue;
        happen(
          S,
          io,
          'chia',
          [i, j],
          { w: 54, why, c: [o.c, q.c] },
          id => {
            S.wed = S.wed.filter(w => w.a !== i && w.b !== i);
            for (const [a, b] of [
              [i, j],
              [j, i],
            ]) {
              S.p[a].love = -1;
              S.p[a].lt = '';
              const m = mrel(S, a, b);
              m.r = 8;
              m.c = id;
              mood(S, a, -34, id);
              (S.p[a].no ??= {})[b] = S.day;
            }
            rumor(S, [i, j], 'chia', -0.2, id, [], {});
          },
          {
            khoan: id => {
              for (const [a, b] of [
                [i, j],
                [j, i],
              ]) {
                mrel(S, a, b).a = 42;
                mrel(S, a, b).c = id;
              }
            },
          },
        );
      } else if (
        p.lt === 'ny' &&
        t >= 7 &&
        Math.min(o.r, q.r) > 62 &&
        low > 52 &&
        S.p[i].$ + S.p[j].$ > WED * 0.55 &&
        R(S.seed, S.day, i, j, 'cau') < 0.22
      ) {
        happen(
          S,
          io,
          'dinh',
          [i, j],
          {
            w: 58,
            pl: 'ao',
            c: [o.c, q.c],
            why: [
              ['thuongnhau', low * 0.5, o.c],
              ['mong', T[i].m * 20],
              ['loTien', -14],
            ],
          },
          id => {
            S.p[i].lt = S.p[j].lt = 'dh';
            S.wed.push({ a: i, b: j, day: S.day + 5, late: 0, c: id });
            mood(S, i, 24, id);
            mood(S, j, 24, id);
          },
          {
            khoan: id => {
              like(S, i, j, -8, id);
            },
          },
        );
      }
    }
  }
}
