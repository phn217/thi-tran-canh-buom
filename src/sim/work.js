// Việc làm và quán xá: đi xin việc, nghỉ việc, mở quán, đóng quán.
import { rep, sum, happen, mood, rel, like, kin, N, adult, NOREL } from './base.js';
import { placeOf } from './going.js';
import { borrow } from './money.js';
import { R } from './rng.js';
import { rumor } from './rumor.js';
import { traits } from './world.js';
import { CAST } from '../../data/residents.js';
import { KINDS, LOTS } from '../../data/shops.js';

/* Quán lỗ lâu ngày: đi vay, giảm giá, hoặc đóng cửa */
export function shut(S, io, b) {
  const o = b.owner,
    T = traits(S.seed)[o],
    lose = b.lose,
    need = Math.ceil((-b.cash + KINDS[b.k].cap * 0.2) / 500) * 500,
    bad = b.c.filter(c => c);
  if (b.lent === undefined || S.day - b.lent > 6) {
    b.lent = S.day;
    const id = borrow(S, io, o, need, 'quan', bad);
    if (id) {
      b.cash += need;
      S.p[o].$ -= need;
      b.lose = 0;
      rep(b, 6, id);
      return;
    }
  }
  const heard = S.ru.filter(r => r.about.includes(o) && r.neg < 0 && S.day - r.day < 9).reduce((s, r) => s + r.n, 0);
  const why = [
    ['lo', 14 + lose * 5, 0, lose],
    ['hetvon', Math.min(34, (-b.cash / KINDS[b.k].cap) * 160)],
    ['tindon', Math.min(30, heard * 0.5), bad[bad.length - 1]],
    ['chan', Math.max(0, -S.p[o].mood) * 0.22, S.p[o].mc],
    ['rang', -T.s * 38],
  ];
  if (sum(why) < 5) return;
  happen(
    S,
    io,
    'dong',
    [o],
    { w: 84 - (b.lot < 0 ? 16 : 0), k: b.k, x: { b: b.id, n: lose }, pl: placeOf(b), why, c: bad.slice(-4) },
    id => {
      close(S, b, id);
    },
    {
      vay: id => {
        b.cash = KINDS[b.k].cap * 0.3;
        b.lose = 0;
        rep(b, 8, id);
        mood(S, o, 14, id);
      },
      giam: id => {
        b.cash = Math.max(b.cash, 300);
        b.lose = 0;
        rep(b, 16, id);
      },
    },
  );
}

/* Đóng hẳn một quán; người làm ở đó mất việc */
function close(S, b, id) {
  b.open = false;
  b.ce = id;
  const o = b.owner;
  S.p.forEach((p, i) => {
    if (p.boss === b.id) {
      p.boss = -1;
      p.job = 'that';
      mood(S, i, i === o ? -30 : -16, id);
      p.jc = id;
      if (i !== o) p.laid = S.day;
    }
  });
  if (b.cash > 0) S.p[o].$ += b.cash;
  b.cash = 0;
  S.p[o].shutD = S.day;
  rumor(S, [o], 'dong', -0.25, id, [], { b: b.id });
}

/* Những căn mặt đường đang bỏ trống */
export function lots(S) {
  const u = new Set(S.b.filter(b => b.open && b.lot >= 0).map(b => b.lot)),
    f = [];
  for (let l = 0; l < LOTS; l++) if (!u.has(l)) f.push(l);
  return f;
}

/* Mỗi tối: ai nghỉ việc, ai tìm được việc, ai mở quán */
export function work(S, io) {
  const T = traits(S.seed);
  S.p.forEach((p, i) => {
    // nghỉ việc
    if (p.job !== 'lam') return;
    const b = S.b[p.boss],
      o = rel(S, i, b.owner);
    if (o.t === 'gd' || o.t === 'vc') return;
    const why = [
      ['khonghop', -(o.a - 8) * 0.8, o.c],
      ['moodxau', Math.max(0, -p.mood) * 0.4, p.mc],
      ['thamvong', (T[i].t - 0.5) * 26],
      ['cantien', -20 + Math.min(14, p.$ / 700)],
    ];
    if (sum(why) < 5 || R(S.seed, S.day, i, 'nghi') > 0.3) return;
    happen(
      S,
      io,
      'nghi',
      [i, b.owner],
      { w: 33, x: { b: b.id }, pl: placeOf(b), why, c: [o.c] },
      id => {
        p.job = 'that';
        p.boss = -1;
        p.jc = id;
        like(S, b.owner, i, -6, id);
        mood(S, i, 9, id);
      },
      {
        olai: id => {
          like(S, i, b.owner, 10, id);
        },
      },
    );
  });
  for (const b of S.b)
    if (b.open && b.hist.length >= 4) {
      // cho nghỉ hoặc nhận thêm người
      const staff = S.p.map((_, i) => i).filter(i => S.p[i].boss === b.id && i !== b.owner),
        avg = b.hist.reduce((a, c) => a + c, 0) / b.hist.length,
        out = staff.filter(i => !kin(S, i, b.owner));
      if (b.lose >= 4 && out.length && b.cash < KINDS[b.k].cap * 0.05) {
        const i = out.sort((x, y) => rel(S, b.owner, x).a - rel(S, b.owner, y).a)[0];
        happen(
          S,
          io,
          'chonghi',
          [b.owner, i],
          {
            w: 31,
            x: { b: b.id },
            pl: placeOf(b),
            c: b.c.slice(-3),
            why: [
              ['lo', 20 + b.lose * 4, b.c[b.c.length - 1], b.lose],
              ['quy', -Math.max(0, rel(S, b.owner, i).a) * 0.3],
            ],
          },
          id => {
            S.p[i].job = 'that';
            S.p[i].boss = -1;
            S.p[i].jc = id;
            S.p[i].laid = S.day;
            mood(S, i, -20, id);
            like(S, i, b.owner, -14, id);
          },
          {
            giu: id => {
              like(S, i, b.owner, 18, id);
              mood(S, i, 10, id);
            },
          },
        );
      } else if (b.lot >= 0 && staff.length < 2 && avg > 260 && b.rep > 60 && R(S.seed, S.day, b.owner, b.k, 'tuyen') < 0.16) {
        let j = -1,
          bs = -8;
        for (let i = 0; i < N; i++)
          if (S.p[i].job === 'that' && adult(i) && !S.p[i].shutD && S.p[i].$ < 9000 && (S.p[i].laid ?? 0) < S.day) {
            const s = rel(S, b.owner, i).a + T[i].s * 20 + R(S.seed, S.day, i, b.id, 'tn') * 10;
            if (s > bs) {
              bs = s;
              j = i;
            }
          }
        if (j >= 0)
          happen(
            S,
            io,
            'nhan',
            [b.owner, j],
            {
              w: 24,
              x: { b: b.id },
              pl: placeOf(b),
              c: [S.p[j].jc, rel(S, b.owner, j).c],
              why: [
                ['dongkhach', avg * 0.06],
                ['than', Math.max(0, rel(S, b.owner, j).a) * 0.3, rel(S, b.owner, j).c],
                ['sieng', T[j].s * 16],
              ],
            },
            id => {
              S.p[j].job = 'lam';
              S.p[j].boss = b.id;
              S.p[j].jc = id;
              mood(S, j, 22, id);
              like(S, j, b.owner, 14, id);
            },
            {
              khong: id => {
                mood(S, j, -8, id);
              },
            },
          );
      }
    }
  let opened = 0;
  for (let i = 0; i < N && !opened; i++) {
    // mở quán
    const c0 = CAST[i].short === 'Vinh',
      p = S.p[i];
    if (
      !adult(i) ||
      CAST[i].age > 64 ||
      p.sick ||
      p.job === 'chu' ||
      ['gv', 'yta', 'to', 'phuong', 'canh', 'huu'].includes(p.job)
    )
      continue;
    const free = lots(S);
    if (!free.length) break;
    const again = S.b.find(b => b.owner === i && !b.open),
      k = again ? again.k : wish(S, i);
    if (!k || (KINDS[k].stall && again === undefined)) continue;
    if (again && S.day - (p.shutD ?? 0) < 4) continue;
    const cap = Math.round(KINDS[k].cap * (again ? 0.5 : 1)),
      short = Math.max(0, cap + 700 - p.$);
    if (short > cap * 0.4) continue;
    const same = S.b.filter(b => b.open && b.k === k).length,
      bossRel = p.boss >= 0 ? rel(S, i, S.b[p.boss].owner) : NOREL;
    const why = [
      ['thamvong', (T[i].t - 0.35) * 52],
      ['uocmo', CAST[i].short === 'Minh' || CAST[i].short === 'Thím Loan' ? 16 : 0],
      ['covon', short ? -6 : 14, p.dc],
      ['thatnghiep', p.job === 'that' ? 13 : 0, p.jc],
      ['khonghop', Math.max(0, 10 - bossRel.a) * (p.boss >= 0 ? 0.5 : 0), bossRel.c],
      ['themnghe', again ? 24 : 0, p.jc],
      ['lieu', (0.5 - T[i].c) * 22],
      ['canhtranh', -same * 13],
    ];
    if (sum(why) < 29 || (S.day < 4 && !c0) || R(S.seed, S.day, i, 'mo') > 0.2) continue;
    let lc = 0;
    if (short && !(lc = borrow(S, io, i, Math.ceil(short / 500) * 500, 'moquan', [p.jc, p.dc]))) continue;
    if (KINDS[k].stall && !again) continue;
    const lot = KINDS[k].stall
      ? -1
      : again && free.includes(again.lot)
        ? again.lot
        : free[Math.floor(R(S.seed, S.day, i, 'lot') * free.length)];
    happen(
      S,
      io,
      again ? 'molai' : 'mo2',
      [i],
      { w: 78, k, x: { b: S.b.length, k }, pl: lot < 0 ? 'cho' : 'l' + lot, why, c: [lc, p.jc] },
      id => {
        p.$ -= cap;
        if (p.boss >= 0) like(S, S.b[p.boss].owner, i, -8, id);
        start(S, i, k, lot, cap, id, again?.name);
        opened = 1;
      },
      {
        khong: id => {
          mood(S, i, -12, id);
        },
      },
    );
  }
}

/* Dựng một quán mới cho người i */
export function start(S, i, k, lot, cap, id, name) {
  const p = S.p[i],
    b = {
      id: S.b.length,
      k,
      name: name || nameBiz(k, i),
      lot,
      owner: i,
      open: true,
      rep: 58 + Math.round(R(S.seed, i, k, 'r2') * 12),
      cash: Math.round(cap * 0.34),
      hist: [],
      lose: 0,
      today: 0,
      cust: 0,
      c: [id],
      oe: id,
      ce: 0,
    };
  S.b.push(b);
  p.job = 'chu';
  p.boss = b.id;
  delete p.shutD;
  mood(S, i, 32, id);
  rumor(S, [i], 'mo', 0.5, id, [], { b: b.id });
  return b;
}

/* Tên quán mới: loại quán ghép với tên chủ */
const nameBiz = (k, i) =>
  (({
    pho: 'Phở',
    com: 'Cơm',
    banhmi: 'Bánh Mì',
    caphe: 'Cà Phê',
    trasua: 'Trà Sữa',
    che: 'Chè',
    taphoa: 'Tạp Hóa',
    toc: 'Tóc',
    may: 'Tiệm May',
    suaxe: 'Sửa Xe',
    net: 'Internet',
    thuoc: 'Nhà Thuốc',
    vatlieu: 'Vật Liệu',
  })[k] || KINDS[k].n) +
  ' ' +
  CAST[i].short;

/* Người i mơ mở quán gì */
function wish(S, i) {
  const c = CAST[i],
    fixed = {
      Minh: 'suaxe',
      'Thím Loan': 'che',
      Vy: 'banhmi',
      Nhi: 'trasua',
      Khánh: 'toc',
      Thư: 'may',
      Trúc: 'caphe',
      Lộc: 'banhmi',
      Lài: 'taphoa',
      'Dì Mận': 'pho',
    }[c.short];
  if (fixed) return fixed;
  const L = ['pho', 'com', 'caphe', 'trasua', 'che', 'banhmi', 'taphoa'];
  let b = null,
    bs = -9;
  for (const k of L) {
    const s = -S.b.filter(x => x.open && x.k === k).length * 0.55 + R(S.seed, i, k, 'uoc');
    if (s > bs) {
      bs = s;
      b = k;
    }
  }
  return b;
}
