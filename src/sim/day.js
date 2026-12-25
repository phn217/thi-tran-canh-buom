// Đầu ngày và cuối ngày: thức dậy, đau bệnh, lễ lạt, tính sổ quán xá.
import { record, happen, mood, bizOf, mrel, match, rep, adult, like } from './base.js';
import { wet, choose } from './going.js';
import { wedding, love } from './love.js';
import { pay, purse } from './money.js';
import { mediate } from './quarrel.js';
import { R, pow17 } from './rng.js';
import { shut, work } from './work.js';
import { weather, calendar, traits } from './world.js';
import { byName, CAST } from '../../data/residents.js';
import { KINDS, JOBS } from '../../data/shops.js';

/* Năm giờ sáng: thời tiết, đau bệnh, lễ lạt, lương tháng, đám cưới */
export function dawn(S, io) {
  S.w = weather(S.seed, S.day, io.over);
  S.tent = null;
  S.fest = false;
  S.newf = 0;
  const cal = calendar(S.seed, S.day),
    T = traits(S.seed);
  if (S.day === 1) record(S, io, 'mo', [], { w: 50 });
  if (cal.includes('bao'))
    happen(
      S,
      io,
      'bao',
      [],
      { w: 82 },
      id => {
        S.st = { d: S.day, c: id };
        S.b.forEach(b => {
          if (b.open) {
            const m = b.lot < 0 ? 350 : 220 + R(S.seed, S.day, b.id, 'hu') * 700;
            b.cash -= m;
            b.c.push(id);
            if (b.c.length > 5) b.c.shift();
          }
        });
        S.p.forEach((p, i) => {
          if (p.job === 'ruong') p.$ -= 500;
          mood(S, i, -5, id);
        });
      },
      { khong: () => {} },
    );
  if (cal.includes('phi'))
    happen(
      S,
      io,
      'phi',
      [],
      { w: 52, pl: 'cho' },
      id => {
        S.fee = 30;
        S.b.forEach(b => {
          if (b.lot < 0) {
            b.c.push(id);
            mood(S, b.owner, -10, id);
          }
        });
      },
      {
        khong: id =>
          S.b.forEach(b => {
            if (b.lot < 0) mood(S, b.owner, 6, id);
          }),
      },
    );
  if (cal.includes('le'))
    happen(
      S,
      io,
      'le',
      [],
      { w: 88, pl: 'dinh' },
      () => {
        S.fest = true;
      },
      { khong: () => {} },
    );
  if (cal.includes('dien'))
    happen(
      S,
      io,
      'dien',
      [],
      { w: 42 },
      id => {
        S.b.forEach(b => {
          if (b.open && ['net', 'trasua', 'toc', 'caphe'].includes(b.k)) {
            b.cash -= 200;
            b.dim = S.day;
          }
        });
      },
      { khong: () => {} },
    );
  if (cal.includes('gat'))
    happen(
      S,
      io,
      'gat',
      [],
      { w: 55, pl: 'ruong' },
      id =>
        S.p.forEach((p, i) => {
          if (p.job === 'ruong') {
            p.$ += 2600;
            mood(S, i, 25, id);
          }
        }),
      {
        matmua: id =>
          S.p.forEach((p, i) => {
            if (p.job === 'ruong') {
              p.$ += 300;
              mood(S, i, -25, id);
            }
          }),
      },
    );
  if (cal.includes('bong'))
    happen(
      S,
      io,
      'bong',
      [byName.Bin],
      { w: 32, pl: 'truong' },
      id => {
        S.p.forEach((p, i) => {
          if (p.job === 'hs') mood(S, i, 14, id);
        });
      },
      {
        thua: id => {
          S.p.forEach((p, i) => {
            if (p.job === 'hs') mood(S, i, -14, id);
          });
        },
      },
    );
  S.p.forEach((p, i) => {
    if (p.sick && --p.sick === 0) mood(S, i, 8);
    const old = CAST[i].age > 60 ? 1.8 : 1;
    if (!p.sick && R(S.seed, S.day, i, 'om') < 0.0045 * old * (wet(S) ? 1.8 : 1))
      happen(
        S,
        io,
        'om',
        [i],
        { w: 13 + (bizOf(S, i) ? 8 : 0), pl: p.home },
        id => {
          p.sick = 2 + Math.floor(R(S.seed, S.day, i, 'om2') * 2);
          mood(S, i, -10, id);
          const b = bizOf(S, i);
          if (b) {
            b.c.push(id);
            b.ill = p.sick;
          }
          const t = choose(S, i, 'thuoc');
          if (t && pay(S, i, 90)) t.today += 90;
        },
        { khoe: () => {} },
      );
    p.mood += ((T[i].x - 0.5) * 24 + 6 - p.mood) * 0.13;
  });
  for (const k of Object.keys(io.over))
    if (k[0] === '+') {
      // những chuyện nhỏ do người chơi thêm vào
      const [, d, t, who] = k.split('|');
      if (+d !== S.day) continue;
      const w = who.split(',').map(Number),
        i = w[0],
        j = w[1];
      const e = record(S, io, 'doi', w, { w: 60, x: { of: '+', alt: t } }).id;
      if (t === 'tien') {
        S.p[i].$ += 6000;
        mood(S, i, 25, e);
        S.p[i].dc = e;
        S.p[i].gc = [e, S.day];
      } else if (t === 'mat') {
        S.p[i].$ = Math.max(0, S.p[i].$ - 4000);
        mood(S, i, -28, e);
        S.p[i].dc = e;
        S.p[i].gc = 0;
      } else if (t === 'om') {
        S.p[i].sick = 3;
        const b = bizOf(S, i);
        if (b) {
          b.ill = 3;
          b.c.push(e);
        }
      } else if (t === 'gap') {
        for (const [x, y] of [
          [i, j],
          [j, i],
        ]) {
          const m = mrel(S, x, y);
          m.a = Math.max(m.a, 20) + 24;
          m.c = e;
          m.k = Math.min(100, m.k + 20);
          delete m.q;
          if (match(S, x, y)) m.r += 18;
        }
      }
    }
  for (const w of S.wed) if (w.day === S.day) wedding(S, io, w);
  S.wed = S.wed.filter(w => !w.done);
}

/* Chín giờ tối: tính sổ quán xá, chuyện tình cảm, việc làm, tâm trạng */
export function dusk(S, io) {
  const T = traits(S.seed),
    W = { nang: 1, am: 1, oi: 0.95, mua: 0.72, bao: 0.3 }[S.w];
  for (const b of S.b) {
    // sổ sách từng quán
    if (!b.open) continue;
    const k = KINDS[b.k],
      staff = S.p.filter((p, i) => p.boss === b.id && b.owner !== i).length,
      ill = b.ill > 0;
    if (ill) b.ill--;
    if (ill && !staff) b.today *= 0.2;
    const ext =
      k.ext *
      pow17(b.rep / 60) *
      W *
      (S.fest ? 1.5 : 1) *
      (ill ? (staff ? 0.6 : 0) : 1) *
      (0.82 + 0.36 * R(S.seed, S.day, b.owner, b.k, 'khach'));
    const rev = b.today + ext,
      cost = rev * k.cogs + k.rent + (b.lot < 0 ? S.fee : 0) + k.ext * 0.1 + staff * 150,
      pr = Math.round(rev - cost);
    b.rev = Math.round(rev);
    b.cust += Math.round(ext / Math.max(20, k.price || 200));
    b.hist.push(pr);
    if (b.hist.length > 7) b.hist.shift();
    b.lose = pr < 0 ? b.lose + 1 : 0;
    b.cash += pr;
    b.seen = b.cust;
    b.cust = 0;
    b.today = 0;
    const o = S.p[b.owner],
      keep = k.cap * 0.14;
    if (b.cash > keep) {
      const d = Math.round(Math.min(420, b.cash - keep));
      b.cash -= d;
      o.$ += d;
    }
    if (b.cash < 0 && o.$ > 900) {
      const d = Math.round(Math.min(-b.cash + 200, o.$ * 0.35));
      b.cash += d;
      o.$ -= d;
    }
    S.p.forEach((p, i) => {
      if (p.boss === b.id && b.owner !== i) p.$ += 150;
    });
    const q = 47 + T[b.owner].s * 20 + S.p[b.owner].mood * 0.08;
    rep(b, (q - b.rep) * 0.045);
    if (b.lose >= 2) mood(S, b.owner, -4 - b.lose, b.c[b.c.length - 1]);
    if (b.lose >= 3 && b.cash < 0) shut(S, io, b);
  }
  S.p.forEach((p, i) => {
    if (p.boss < 0 && JOBS[p.job])
      p.$ += Math.round(
        JOBS[p.job][1] * (p.sick ? 0.3 : 1) * (['ho', 'om', 'veso', 'ruong'].includes(p.job) ? Math.min(1, W + 0.1) : 1),
      );
    if (!adult(i)) {
      p.$ = 40;
      return;
    }
    p.$ = Math.max(0, p.$ - 58 - T[i].x * 30);
    if (p.$ < 300) {
      const w = purse(S, i);
      if (w !== i && S.p[w].$ > 1500) {
        S.p[w].$ -= 500;
        p.$ += 500;
      }
    }
    if (p.$ < 250) mood(S, i, -5, p.dc);
  });
  for (const d of S.debts) {
    // trả nợ, đòi nợ
    const o = S.p[d.t],
      age = S.day - d.day;
    if (o.$ > d.m * 1.5 + 400 && age >= 3) {
      d.done = 1;
      happen(
        S,
        io,
        'tra',
        [d.t, d.f],
        { w: 12, x: { m: d.m }, c: [d.c], k: String(d.m) },
        id => {
          o.$ -= d.m;
          S.p[d.f].$ += d.m;
          like(S, d.f, d.t, 9, id);
          mood(S, d.t, 6, id);
        },
        {
          quyt: id => {
            d.done = 0;
            d.day -= 5;
            like(S, d.f, d.t, -30, id);
            mrel(S, d.f, d.t).q = S.day;
          },
        },
      );
    } else if (age > 8 && age % 3 === 0) like(S, d.f, d.t, -5, d.c);
  }
  S.debts = S.debts.filter(d => !d.done);
  love(S, io);
  work(S, io);
  mediate(S, io);
}
