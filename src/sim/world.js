// Dựng thị trấn: tính cách từng người, thời tiết, lịch chung, và tình trạng của mọi người lúc bắt đầu.
import { clamp, N } from './base.js';
import { R } from './rng.js';
import { CAST, byName, LINKS } from '../../data/residents.js';
import { BIZ0, KINDS, JOBS } from '../../data/shops.js';

const VERSION = 1;

/* Tính cách lệch nhẹ theo hạt giống, nên mỗi thị trấn một khác */
const tcache = new Map();

export function traits(seed) {
  let t = tcache.get(seed);
  if (t) return t;
  t = CAST.map(c => {
    const o = {};
    for (const k of 'nsrhtdmcx')
      o[k] = clamp((c.t[k] ?? 0.3 + 0.4 * R(seed, c.id, k)) + (R(seed, c.id, k, 'lech') - 0.5) * 0.2, 0, 1);
    return o;
  });
  tcache.set(seed, t);
  return t;
}

/* Hợp tính: từ -1 đến 1, cố định cho mỗi cặp */
export function fit(S, i, j) {
  const a = Math.min(i, j),
    b = Math.max(i, j),
    T = traits(S.seed),
    x = T[a],
    y = T[b];
  return clamp(
    (0.32 - Math.abs(x.x - y.x) * 0.5 - Math.abs(x.c - y.c) * 0.4 - Math.abs(x.m - y.m) * 0.3 - x.n * y.n * 0.5) * 1.1 +
      (R(S.seed, a, b, 'hop') - 0.42) * 1.5,
    -1,
    1,
  );
}

export const spark = (S, i, j) => R(S.seed, Math.min(i, j), Math.max(i, j), 'duyen');

/* Thời tiết và lịch chung, giống nhau ở mọi nhánh trừ khi chính nó bị đổi */
export function calendar(seed, day) {
  const m = Math.floor((day - 1) / 30),
    d = ((day - 1) % 30) + 1,
    r = k => R(seed, m, k);
  const c = {
    phi: 4 + Math.floor(r('phi') * 4),
    bao: 10 + Math.floor(r('bao') * 5),
    le: 16 + Math.floor(r('le') * 5),
    dien: 8 + Math.floor(r('dien') * 14),
    gat: 23 + Math.floor(r('gat') * 5),
    bong: 12 + Math.floor(r('bong') * 12),
  };
  return Object.keys(c).filter(k => c[k] === d);
}

export function weather(seed, day, over = {}) {
  if (calendar(seed, day).includes('bao')) return over[`bao|${day}||`] ? 'am' : 'bao';
  if (day === 1 || calendar(seed, day).includes('le')) return 'nang';
  const r = R(seed, day, 'troi');
  return r < 0.5 ? 'nang' : r < 0.72 ? 'am' : r < 0.86 ? 'oi' : 'mua';
}

/* Thị trấn lúc bắt đầu: quán xá, tiền bạc, và ai quen ai */
export function newWorld(seed) {
  const S = {
    v: VERSION,
    seed,
    day: 1,
    hour: 0,
    eid: 1,
    w: 'nang',
    p: [],
    b: [],
    ru: [],
    debts: [],
    wed: [],
    tent: null,
    fest: false,
    fee: 0,
    talk: [],
  };
  BIZ0.forEach(([k, name, lot], id) => {
    const owner = CAST.findIndex(c => c.job === k + '!');
    S.b.push({
      id,
      k,
      name,
      lot: lot ?? -1,
      owner,
      open: true,
      rep: 56 + Math.round(R(seed, id, 'rep') * 14),
      cash: Math.round(KINDS[k].cap * 0.16),
      hist: [],
      lose: 0,
      today: 0,
      cust: 0,
      c: [],
      oe: 0,
      ce: 0,
    });
  });
  for (const c of CAST.slice(0, N)) {
    const own = S.b.find(b => b.owner === c.id),
      at = own || S.b.find(b => b.k === c.job),
      shop = S.b.find(b => b.k === c.home);
    const j = JOBS[c.job],
      base = c.job === 'hs' ? 40 : 1400 + R(seed, c.id, 'tien') * 4200 + (own ? 1800 : 0) + (j ? j[1] * 6 : 0);
    S.p.push({
      job: own ? 'chu' : at ? 'lam' : c.job,
      boss: at ? at.id : -1,
      home: shop ? 'l' + shop.lot : 'h' + c.home,
      $: Math.round(base),
      mood: 10,
      sick: 0,
      pl: '',
      rel: {},
      mem: [],
      know: {},
      love: -1,
      lt: '',
      ls: 0,
      mc: 0,
      dc: 0,
    });
  }
  S.p[byName.Vinh].$ = 23000;
  S.p[byName['Hạnh']].$ = 3100;
  S.p[byName['Tuấn']].$ = 3400;
  S.p[byName.Minh].$ = 6800;
  S.p[byName.Lan].$ = 2600;
  const set = (i, j, a, k, r, t) => {
    for (const [x, y] of [
      [i, j],
      [j, i],
    ]) {
      const o = (S.p[x].rel[y] ??= { a: 0, k: 0, r: 0, c: 0, t: '' });
      o.a = Math.round(a + (R(seed, x, y, 'a0') - 0.5) * 8);
      o.k = k;
      if (t) o.t = t;
    }
    if (r) S.p[i].rel[j].r = r;
  };
  for (let i = 0; i < N; i++)
    for (let j = i + 1; j < N; j++) {
      const a = CAST[i],
        b = CAST[j],
        r = k => R(seed, i, j, k);
      if (a.home === b.home) {
        set(i, j, 58 + r('nha') * 26, 95, 0, a.mark && a.mark === b.mark ? 'vc' : 'gd');
        if (a.mark && a.mark === b.mark) {
          S.p[i].love = j;
          S.p[j].love = i;
          S.p[i].lt = S.p[j].lt = 'vc';
        }
      } else if (S.p[i].boss >= 0 && S.p[i].boss === S.p[j].boss) set(i, j, 12 + r('viec') * 30, 65);
      else if (+a.home && +b.home && Math.abs(a.home - b.home) === 1) set(i, j, r('xom') * 34 - 4, 45);
      else if (a.job === b.job && a.job !== 'chu') set(i, j, r('nghe') * 34, 45);
      else if (r('quen') < 0.1) set(i, j, r('q2') * 32 - 8, 22);
    }
  for (const [x, y, a, k, r] of LINKS) set(byName[x], byName[y], a, k, r);
  const h = byName['Hạnh'],
    t = byName['Tuấn'];
  set(h, t, 88, 95, 90);
  S.p[t].rel[h].r = 92;
  for (const [x, y] of [
    [h, t],
    [t, h],
  ]) {
    S.p[x].love = y;
    S.p[x].lt = 'dh';
    S.p[x].ls = -200;
  }
  S.wed.push({ a: h, b: t, day: 8 + Math.floor(R(seed, 'cuoi') * 4), late: 0, c: 0 });
  return S;
}
