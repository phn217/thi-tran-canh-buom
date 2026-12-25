// Tiền bạc: mượn, trả, tiêu xài, và mua bán trong giờ.
import { N, adult, rel, happen, like, mood } from './base.js';
import { R } from './rng.js';
import { traits } from './world.js';
import { KINDS } from '../../data/shops.js';

/* Người i cần tiền thì hỏi mượn ai, và người đó có cho mượn không */
export function borrow(S, io, i, need, reason, causes) {
  const T = traits(S.seed);
  let best = -1,
    bs = -99,
    near = -1,
    na = 25;
  for (let j = 0; j < N; j++) {
    if (j === i || !adult(j) || S.p[j].love === i) continue;
    const o = rel(S, j, i),
      a = rel(S, i, j).a;
    if (a < 22 && o.t !== 'gd') continue;
    if (a > na) {
      na = a;
      near = j;
    }
    if (S.p[j].$ < need * 1.35) continue;
    const s = o.a * 0.55 + T[j].r * 34 + (o.t === 'gd' ? 22 : 0) - 34 - S.debts.filter(d => d.t === i).length * 16;
    if (s > bs) {
      bs = s;
      best = j;
    }
  }
  if (best >= 0 && bs > 0) {
    let ok = false;
    const j = best,
      o = rel(S, j, i);
    happen(
      S,
      io,
      'vay',
      [i, j],
      {
        w: 20,
        k: reason,
        x: { m: need, why: reason },
        pl: S.p[j].pl,
        c: [...causes, o.c],
        why: [
          ['than', o.a * 0.5, o.c],
          ['rong', T[j].r * 34],
          ['nha', o.t === 'gd' ? 22 : 0],
          ['lomat', -20],
        ],
      },
      id => {
        lend(id);
        ok = id;
      },
      {
        tuchoi: id => {
          like(S, i, j, -12, id);
          mood(S, i, -10, id);
        },
      },
    );
    function lend(id) {
      S.p[j].$ -= need;
      S.p[i].$ += need;
      S.debts.push({ f: j, t: i, m: need, day: S.day, c: id });
      like(S, i, j, 12, id);
      mood(S, i, 10, id);
      S.p[i].dc = id;
      if (reason === 'cuoi') S.p[i].gc = [id, S.day];
      if (need > S.p[j].$ * 0.15) S.p[j].dc = id;
    }
    return ok;
  }
  if (near >= 0) {
    const j = near,
      o = rel(S, j, i);
    let ok = false;
    happen(
      S,
      io,
      'tuchoi',
      [i, j],
      {
        w: 17,
        k: reason,
        x: { m: need, why: reason },
        c: [...causes, S.p[j].dc],
        why: [
          ['hettien', S.p[j].$ < need * 1.35 ? 40 : 0],
          ['kytien', (1 - T[j].r) * 26],
          ['than', -o.a * 0.3],
        ],
      },
      id => {
        like(S, i, j, -7, id);
        mood(S, i, -9, id);
        S.p[i].rf = id;
      },
      {
        chovay: id => {
          S.p[i].$ += need;
          S.debts.push({ f: j, t: i, m: need, day: S.day, c: id });
          S.p[j].$ -= Math.min(need, S.p[j].$);
          like(S, i, j, 14, id);
          ok = id;
        },
      },
    );
    return ok;
  }
  return false;
}

/* Ai đang giữ tiền trong nhà của người i */
export const purse = (S, i) => {
  let b = i;
  for (let j = 0; j < N; j++) if (S.p[j].home === S.p[i].home && adult(j) && S.p[j].$ > S.p[b].$) b = j;
  return b;
};

/* Trả tiền; con nít thì người lớn trong nhà trả giùm */
export function pay(S, i, m) {
  const w = adult(i) ? i : purse(S, i);
  if (S.p[w].$ < m) return false;
  S.p[w].$ -= m;
  return true;
}

/* Giờ này ai đã ghé quán thì trả tiền cho quán đó */
export function trade(S) {
  for (let i = 0; i < N; i++) {
    const p = S.p[i];
    if (p.buy === undefined) continue;
    const q = p.buy;
    delete p.buy;
    if (q === -2) {
      const n = S.p.filter(x => x.home === p.home).length,
        st = S.b.filter(b => b.open && b.lot < 0 && rel(S, i, b.owner).a > -28 && b.owner !== i);
      st.map(b => [
        b,
        b.rep / 20 + rel(S, i, b.owner).a / 30 + R(S.seed, S.day, i, b.owner, 'sap') * 3 - (b.k === 'trau' ? 1.6 : 0),
      ])
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .forEach(([b]) => {
          const m = Math.round(KINDS[b.k].price * (0.5 + n * 0.32));
          if (pay(S, purse(S, i), m)) {
            b.today += m;
            b.cust++;
          }
        });
      continue;
    }
    const b = S.b[q];
    if (!b?.open) continue;
    const m = KINDS[b.k].price;
    if (pay(S, i, m)) {
      b.today += m;
      b.cust++;
      mood(S, i, 1.5);
    }
  }
}
