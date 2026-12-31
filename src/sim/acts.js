// Việc bạn làm tác động vào thị trấn ra sao. Mỗi lệnh ở đây là một lệnh dùng được trong data/situations.
import { BUILDINGS } from '../../data/buildings.js';
import { USES } from '../../data/property.js';
import { REGION } from '../../data/regions.js';
import { CAST, byName } from '../../data/residents.js';
import { KINDS } from '../../data/shops.js';
import { N, bizOf, clamp, like, mood, mrel, record, rel, rep } from './base.js';
import { finished } from './growth.js';
import { rent } from './property.js';
import { hear, rumor } from './rumor.js';
import { lots, start } from './work.js';

export const YOU = 'bạn';
export const START_MONEY = 2000; // tiền mang theo, nghìn đồng
export const WEDDING = 15600; // tiền cưới cần có, nghìn đồng
const no = n => (typeof n === 'number' ? n : byName[n]),
  you = n => n === YOU,
  far = n => !you(n) && no(n) >= N; // người ở các vùng quanh Phố Cũ: chỉ nhớ chuyện với bạn, không vay nợ, cãi nhau hay yêu đương ở đây
let io = null; // sổ ghi sự kiện của lượt chạy hiện tại
/* Mỗi tin đồn có một tên ổn định, để chạy lại vẫn tìm đúng tin đó */
export const rumorKey = r => `${r.kind}|${r.about.join(',')}|${r.day}`;
const rumorOf = (S, key) => S.ru.find(r => rumorKey(r) === key);
export const mine = (S, i) => (S.me.rel[i] ??= { a: 0, k: 0, n: 0 });
/* Đám cưới của Hạnh còn thiếu bao nhiêu */
export function missing(S) {
  const h = S.p[byName['Hạnh']],
    t = S.p[byName['Tuấn']];
  return h.lt === 'dh' && h.love === byName['Tuấn'] ? Math.max(0, WEDDING - h.$ - t.$) : 0;
}
/* Còn mấy ngày nữa tới đám cưới, -1 nếu không còn đám nào */
export function daysLeft(S) {
  const h = byName['Hạnh'],
    w = S.wed.find(w => w.a === h || w.b === h);
  return w ? w.day - S.day : -1;
}
const more = (v, d) => clamp(v + d * (d > 0 ? 1 - Math.max(0, v) / 115 : 1), -100, 100);

export const FX = {
  den(S, e, o) {
    S.me = { $: START_MONEY, name: o.ten, g: o.g, rel: {}, f: {}, it: {}, know: {} };
  },
  /* a quý b thêm d. hai: cả hai quý nhau */
  quy(S, e, a, b, d) {
    if (you(a) || (!S.me && you(b))) return;
    if (you(b)) {
      const m = mine(S, no(a));
      m.a = more(m.a, d);
      m.k = Math.min(100, m.k + 8);
    } else if (!far(a) && !far(b)) like(S, no(a), no(b), d, e);
  },
  hai(S, e, a, b, d) {
    FX.quy(S, e, a, b, d);
    FX.quy(S, e, b, a, d);
  },
  vui(S, e, a, d) {
    if (you(a)) return;
    if (far(a)) {
      const [v = 0, day = S.day] = (S.me.tam ??= {})[no(a)] || [];
      S.me.tam[no(a)] = [clamp(v * Math.max(0, 1 - (S.day - day) / 4) + d, -100, 100), S.day];
    } else mood(S, no(a), d, e);
  },
  tien(S, e, a, d) {
    if (you(a)) {
      S.me.$ = Math.max(0, S.me.$ + d);
      return;
    }
    if (far(a)) return;
    const p = S.p[no(a)];
    p.$ = Math.max(0, p.$ + d);
    p.dc = e;
    if (d > 2000) p.gc = [e, S.day];
  },
  tra(S, e, a, b, m) {
    FX.tien(S, e, a, -m);
    FX.tien(S, e, b, m);
  },
  /* Tin đồn: loại, về ai, tốt hay xấu từ -1 tới 1, ai biết trước, lời đồn (nếu là chuyện về bạn) */
  don(S, e, kind, about, neg, nghe, txt) {
    if (about.some(far)) return;
    rumor(S, about.map(no), kind, neg, e, nghe.filter(i => !far(i)).map(no), txt ? { txt } : {});
  },
  hoa(S, e, a, b) {
    if (far(a) || far(b)) {
      for (const x of [a, b]) FX.vui(S, e, x, 14);
      return;
    }
    a = no(a);
    b = no(b);
    for (const [x, y] of [
      [a, b],
      [b, a],
    ]) {
      const m = mrel(S, x, y);
      m.a = Math.max(m.a, 6) + 12;
      m.c = e;
      delete m.q;
      mood(S, x, 14, e);
    }
    S.talk.push({ a, b, k: 'hoa', big: 1 });
  },
  gian(S, e, a, b, d = 26) {
    if (far(a) || far(b)) {
      for (const x of [a, b]) FX.vui(S, e, x, -10);
      return;
    }
    a = no(a);
    b = no(b);
    for (const [x, y] of [
      [a, b],
      [b, a],
    ]) {
      like(S, x, y, -d, e);
      mrel(S, x, y).q = S.day;
      mood(S, x, -10, e);
    }
  },
  thuong(S, e, a, b, d) {
    if (far(a) || far(b)) return;
    const m = mrel(S, no(a), no(b));
    m.r = clamp(m.r + d, 0, 100);
    m.c = e;
  },
  doi(S, e, a, b) {
    a = no(a);
    b = no(b);
    if (S.p[a].love >= 0 || S.p[b].love >= 0) return;
    for (const [x, y] of [
      [a, b],
      [b, a],
    ]) {
      S.p[x].love = y;
      S.p[x].lt = 'ny';
      S.p[x].ls = S.day;
      const m = mrel(S, x, y);
      m.r = Math.max(m.r, 60);
      m.a = Math.max(m.a, 50) + 8;
      m.c = e;
      mood(S, x, 28, e);
    }
    rumor(S, [a, b], 'yeu', 0.2, e, [], {});
  },
  /* Quán của a: tiếng tăm, vốn, thêm khách trong hôm nay */
  tieng(S, e, a, d) {
    const b = bizOf(S, no(a));
    if (b) rep(b, d, e);
  },
  von(S, e, a, d) {
    const b = bizOf(S, no(a));
    if (b) {
      b.cash += d;
      if (d < 0) {
        b.c.push(e);
        if (b.c.length > 5) b.c.shift();
      }
    }
  },
  khach(S, e, a, n) {
    const b = bizOf(S, no(a));
    if (b) {
      b.today += n * (KINDS[b.k].price || 60);
      b.cust += n;
      rep(b, Math.min(6, n / 8), e);
    }
  },
  viec(S, e, a, chu) {
    a = no(a);
    const b = bizOf(S, no(chu)),
      p = S.p[a];
    if (!b || p.job === 'chu') return;
    p.job = 'lam';
    p.boss = b.id;
    p.jc = e;
    mood(S, a, 20, e);
    like(S, a, b.owner, 12, e);
  },
  nghi(S, e, a) {
    const p = S.p[no(a)];
    if (p.job !== 'lam') return;
    p.job = 'that';
    p.boss = -1;
    p.jc = e;
  },
  mo(S, e, a, k) {
    a = no(a);
    const f = lots(S),
      p = S.p[a];
    if (!f.length || p.job === 'chu') return;
    const cap = Math.min(p.$ * 0.7, KINDS[k].cap);
    p.$ -= cap;
    start(S, a, k, f[0], KINDS[k].cap, e);
  },
  om(S, e, a, n) {
    S.p[no(a)].sick = n;
  },
  khoe(S, e, a) {
    S.p[no(a)].sick = 0;
  },
  dam(S, e, a, b, n) {
    a = no(a);
    b = no(b);
    for (const w of S.wed)
      if ([w.a, w.b].includes(a) && [w.a, w.b].includes(b)) {
        w.day = Math.max(S.day + 1, w.day + n);
        w.c = e;
      }
  },
  /* Họp xóm: ai quý bạn thì đứng dậy góp tiền cưới cho Hạnh. k là phần góp, 1 là hết lòng */
  gop(S, e, k = 1) {
    const h = byName['Hạnh'],
      t = byName['Tuấn'],
      L = Object.entries(S.me.rel)
        .map(([i, m]) => [+i, m.a])
        .filter(([i, a]) => a >= 9 && i !== h && i !== t && i < N && CAST[i].age >= 16)
        .sort((x, y) => y[1] - x[1]),
      n = Math.round(L.length * Math.min(1, k + 0.1));
    let sum = 0;
    for (const [i, a] of L.slice(0, n)) {
      const p = S.p[i],
        m = Math.round(Math.min(p.$ * 0.14, (110 + a * 5) * k) / 10) * 10;
      p.$ -= m;
      sum += m;
      like(S, h, i, 8, e);
    }
    S.p[h].$ += sum;
    S.p[h].dc = e;
    const first = L.find(([i]) => i !== byName['Bà Sáu'] && i !== byName['Ông Khôi']);
    S.me.gop = { n, m: sum, first: first ? first[0] : -1 };
  },
  dochet(S, e, a) {
    const m = S.me.$;
    S.me.$ = 0;
    FX.tien(S, e, a, m);
  },
  /* Bạn nghe được một tin, kể lại cho a, hoặc nói cho a biết tin đó không đúng */
  biet(S, e, key) {
    S.me.know[key] ??= S.day;
  },
  ke(S, e, key, a) {
    const r = rumorOf(S, key),
      i = no(a);
    if (!r || far(i) || S.p[i].know[r.id]) return;
    r.told = 1;
    r.c = e;
    hear(S, io, i, r, -1);
  },
  chinh(S, e, key, a) {
    const r = rumorOf(S, key);
    if (!r) return;
    for (const i of r.about) {
      FX.quy(S, e, a, i, 7);
      const m = mine(S, i),
        b = bizOf(S, i);
      m.a = more(m.a, 5);
      if (b) rep(b, 4, e);
    }
    r.neg *= 0.7;
    r.fix = (r.fix || 0) + 1;
    if (r.fix > 2) r.dead = 1; // đính chính ba lần thì tin tự tắt
  },
  /* Khoản nợ của a với b: xin khất thêm n ngày, hoặc xóa vì đã trả */
  khat(S, e, a, b, n = 10) {
    for (const d of S.debts) if (d.t === no(a) && d.f === no(b)) d.day += n;
  },
  xoano(S, e, a, b) {
    S.debts = S.debts.filter(d => !(d.t === no(a) && d.f === no(b)));
  },
  /* Góp tiền làm một công trình trên lô đất trống của vùng k. Chiều ý ai thì người đó quý bạn hơn, trái ý ai thì họ phật lòng */
  xay(S, e, k, c) {
    const o = BUILDINGS[k][c],
      L = (S.me.xay ??= {});
    if (L[k]) return;
    S.me.$ = Math.max(0, S.me.$ - o.gia * 1000);
    L[k] = { c, d: S.day + o.lau, o: Object.keys(L).length, e };
    for (const [who, , v] of o.y) FX.quy(S, e, who, YOU, v * 10);
  },
  /* Nhà đất của bạn, id là mã trong data/property.js. Tiền trả hay nhận thì ghi riêng bằng lệnh tien */
  mua(S, e, id, gia) {
    (S.me.dat ??= {})[id] ??= { d: S.day, g: gia, e };
  },
  /* Sơn lại: what là 't' (tường) hoặc 'm' (mái) */
  son(S, e, id, what, v) {
    S.me.dat[id][what] = v;
  },
  /* Bày một món trang trí ra sân, on = 0 là cất đi */
  bay(S, e, id, item, on = 1) {
    (S.me.dat[id].do ??= {})[item] = on;
  },
  cat(S, e, id, use) {
    const o = S.me.dat[id];
    if (o.x) return;
    o.x = use;
    o.n = S.day + USES[use].lau;
    o.e = e;
  },
  gat(S, e, id) {
    S.me.dat[id].h = S.day;
  },
  /* Bán lại. Đang ở đó thì dọn về nhà bà Sáu */
  bannha(S, e, id) {
    delete S.me.dat[id];
    if (S.me.f.nha === id) delete S.me.f.nha;
  },
  ngan() {}, // việc này do ván chơi lo, xem Game.prevent
  nho(S, e, f, v = 1) {
    S.me.f[f] = v;
  },
  quen(S, e, f) {
    delete S.me.f[f];
  },
  /* Mua một món đồ mặc, món đó vô tủ */
  tu(S, e, id) {
    (S.me.tu ??= {})[id] = S.day;
  },
  do(S, e, it, n = 1) {
    S.me.it[it] = Math.max(0, (S.me.it[it] || 0) + n);
    if (!S.me.it[it]) delete S.me.it[it];
  },
};
/* Công trình tới ngày thì xong lúc tờ mờ sáng, kéo theo những gì ghi trong mục lam của nó */
const DAWN = 5;
function complete(S, log) {
  for (const [k, b] of finished(S)) {
    if (b.d !== S.day) continue;
    const o = BUILDINGS[k][b.c],
      txt = b.c === 'yen' ? `${o.xong}.` : `${o.ten} ở ${REGION[k].ten} đã làm xong.`,
      e = record(S, log, 'xay', [], { w: 46, k, c: [b.e], x: { h: o.xong, txt } });
    for (const [f, ...a] of o.lam || []) FX[f](S, e.id, ...a);
  }
}
/* Chạy mọi việc bạn đã làm trong giờ này. Khóa là @|ngày|giờ|thứ tự */
export const actKey = (day, hour, n) => `@|${day}|${hour}|${n}`;
export function runActs(S, log) {
  io = log;
  if (S.hour === DAWN && S.me?.xay) complete(S, log);
  if (S.hour === DAWN && S.me?.dat) rent(S);
  for (let n = 0, a; (a = io.over[actKey(S.day, S.hour, n)]); n++) {
    if (!S.me && a.fx[0]?.[0] !== 'den') continue;
    const who = (a.who || []).map(no),
      e = record(S, io, 'ban', who, {
        w: a.w ?? 40,
        k: 'n' + n,
        pl: a.pl,
        c: a.c || [],
        x: { txt: a.txt || '', s: a.s, tag: a.tag, ...(a.h ? { h: a.h } : {}) },
      });
    for (const [f, ...o] of a.fx) FX[f](S, e.id, ...o);
  }
}
export { rel };
