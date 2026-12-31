// Biến dữ liệu mô phỏng thành câu chữ. Câu nằm ở data/words.js và data/talk.js, ở đây chỉ có cách ghép.
import { R } from './rng.js';
import { CAST } from '../../data/residents.js';
import { REGION } from '../../data/regions.js';
import { KINDS, JOBS } from '../../data/shops.js';
import { isOut, slotOf } from './outing.js';
import { bizOf, rel, traits } from './sim.js';
import * as W from '../../data/words.js';
import * as D from '../../data/talk.js';

const at = (a, r) => a[Math.floor(r * a.length) % a.length];
export const cap = s => s[0].toUpperCase() + s.slice(1);
export const low = s => s[0].toLowerCase() + s.slice(1);
export const P = i => `⟦${i}⟧`;
const TITLE = /^(Bà|Ông|Cô|Chú|Thím|Dì|Dượng|Bác|Thầy|Sư|Ngoại|Bé|Anh|Chị) /;
const nameAt = (s, k, i) => {
  const n = CAST[i].short,
    b = s.slice(0, k).replace(/⟦\d+⟧/g, 'x').trimEnd();
  return b === '' || /[.!?:]$/.test(b) || !TITLE.test(n) ? n : n[0].toLowerCase() + n.slice(1);
};
export const plain = s => s.replace(/⟦(\d+)⟧/g, (_, i, k) => nameAt(s, k, i));
export const rich = s =>
  s.replace(/⟦(\d+)⟧/g, (_, i, k) => `<button class="link" data-person="${i}">${nameAt(s, k, i)}</button>`);
export const fill = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? `{${k}}`);
const vn = (n, f = 0) => n.toLocaleString('vi-VN', { maximumFractionDigits: f });
export const dong = k => vn(Math.round(k) * 1000) + 'đ';
export const tien = k => (k >= 1000 ? vn(k / 1000, 1) + ' triệu' : vn(Math.round(k)) + ' nghìn');

const PRE = {
  pho: 'quán ',
  com: 'quán ',
  caphe: 'quán ',
  trasua: 'quán ',
  che: 'quán ',
  banhmi: 'tiệm ',
  toc: 'tiệm ',
  net: 'tiệm ',
  taphoa: 'tiệm ',
  suaxe: 'tiệm ',
  vatlieu: 'cửa hàng ',
};
export const bizName = b => (PRE[b.k] || '') + b.name;
export function placeName(tl, pl) {
  if (!pl) return 'thị trấn';
  const n = {
    cho: 'chợ',
    sap: 'chợ',
    ao: 'ao sen',
    dinh: 'sân đình',
    hoi: 'lễ hội',
    rap: 'rạp cưới',
    truong: 'trường làng',
    ruong: 'ngoài ruộng',
    ben: 'bến xe ôm',
  }[pl];
  if (n) return n;
  if (isOut(pl)) return REGION[slotOf(pl).k].ten;
  if (pl.startsWith('s|')) return REGION[pl.split('|')[1]].ten;
  if (pl[0] === 'v') return REGION[CAST[pl.split('|')[1]].vung].ten;
  if (pl[0] === 'l') {
    const b = tl
      .biz()
      .filter(b => b.lot === +pl.slice(1))
      .pop();
    if (b) return bizName(b);
  }
  return 'đầu hẻm';
}
const shopOf = (tl, i, id) =>
  tl
    .biz()
    .filter(b => b.owner === i && b.oe <= id)
    .pop();
const altKey = e => {
  const t = e.x?.of || e.t;
  return t === 'to' ? (e.x.ok ? 'to.ok' : 'to.no') : t;
};

/* Gom các chỗ trống cho một sự kiện */
function vars(tl, e) {
  const x = e.x || {},
    t = x.of && x.of !== '+' ? x.of : e.t,
    [a, b, c] = e.who,
    about = t === 'ke' ? b : a,
    biz = x.b !== undefined && !(x.of && /^mo/.test(x.of)) ? tl.biz()[x.b] : about !== undefined ? shopOf(tl, about, e.id) : null;
  const q = biz ? bizName(biz) : 'cửa nhà',
    guilty = x.topic === 'thoi' ? a : b;
  return {
    txt: x.txt || '',
    a: P(a),
    b: P(b),
    c: P(c),
    q,
    qn: biz?.name || q,
    Q: cap(q),
    m: x.m ? tien(x.m) : '',
    n: x.n ?? 0,
    do: at(W.DO, R(3, e.key || '', 'do')),
    tp: W.TOPIC[x.topic] || '',
    pl: placeName(tl, e.pl),
    k: x.k ? KINDS[x.k].n : '',
    f: P(guilty),
    g: P(guilty === a ? b : a),
  };
}
const lineKey = e => {
  const x = e.x || {};
  if (e.t === 'cai' || e.t === 'giup') return e.t + '.' + x.topic;
  if (e.t === 'ke' || e.t === 'ram') return e.t + '.' + x.r;
  if (e.t === 'vay' || e.t === 'tuchoi') return e.t + '.' + x.why;
  if (e.t === 'hoa') return e.who.length > 2 ? 'hoa.med' : 'hoa';
  if (e.t === 'to') return x.ok ? 'to.ok' : 'to.no';
  return e.t === 'hoan' && x.n > 1 ? 'hoan.lai' : e.t;
};
export function line(tl, e) {
  if (e.t === 'ban' || e.t === 'xay') return e.x.txt;
  const v = vars(tl, e);
  if (e.t === 'doi') return fill(W.ALT[altKey(e)][e.x.alt][2], v);
  return fill(at(W.LINE[lineKey(e)], R(5, e.key)), v);
}
export function news(tl, e) {
  if (e.t === 'xay') return { h: e.x.h, p: e.x.txt };
  if (e.t === 'ban') return { h: e.x.h || 'Khách trọ nhà bà Sáu lại có mặt', p: e.x.txt };
  const v = vars(tl, e),
    k = e.t === 'ram' ? 'ram.x' : e.t === 'to' ? lineKey(e) : e.t,
    n = at(W.NEWS[k], R(7, e.key));
  v.line = line(tl, e);
  if (e.t === 'cai' && n[1].includes('{n}') && e.x.n < 3) return { h: fill(W.NEWS.cai[2][0], v), p: fill(W.NEWS.cai[2][1], v) };
  return { h: cap(fill(n[0], v)), p: fill(n[1], v) };
}
export const ask = (tl, e) => (W.WHYQ[e.t] ? fill(W.WHYQ[e.t], vars(tl, e)) : '');
export const whys = (tl, e) =>
  (e.why || [])
    .map(([k, w, p]) => {
      let s;
      if (k === 'chuyen') s = cap(W.TOPIC[p]);
      else if (k === 'khuyen') s = `Có ${plain('x ' + P(p)).slice(2)} nói giúp`;
      else if (k === 'lo' && p) s = `Lỗ ${p} ngày liền`;
      else if (k === 'than' && (e.t === 'tuchoi') === w > 0) s = W.WHY.thu;
      else s = W.WHY[e.t + '.' + k] || (w < 0 && W.WHY[k + '-']) || (w > 0 && W.WHY[k + '+']) || W.WHY[k];
      return [s, w];
    })
    .sort((a, b) => b[1] - a[1]);
export const alts = (tl, e) =>
  e.t === 'doi' || !W.ALT[altKey(e)]
    ? []
    : Object.entries(W.ALT[altKey(e)]).map(([alt, [h, n]]) => ({ alt, h: fill(h, vars(tl, e)), n: fill(n, vars(tl, e)) }));
export const altTitle = (tl, e) =>
  e.x.of === '+'
    ? fill(
        { tien: '{a} nhặt được một túi tiền', mat: '{a} đánh rơi ví', om: '{a} bị ốm ba ngày', gap: '{a} ngồi cạnh {b}' }[
          e.x.alt
        ],
        vars(tl, e),
      )
    : fill(W.ALT[altKey(e)][e.x.alt][0], vars(tl, e));
export const rumorText = (tl, e) => fill(W.RUMOR[e.x.r], vars(tl, e.t === 'ke' ? { ...e, t: 'ram', who: e.who.slice(1) } : e));

/* Người i xưng gì, gọi bạn là gì, và bạn xưng gì, gọi người đó là gì. Bạn 22 tuổi. */
export function pron(i, me) {
  if (CAST[i].job === 'su') return { self: 'thầy', you: 'con', me: 'con', they: 'thầy' };
  if (CAST[i].job === 'tieu')
    return { self: 'em', you: me?.g === 'm' ? 'anh' : 'chị', me: me?.g === 'm' ? 'anh' : 'chị', they: 'chú' };
  const c = CAST[i],
    m = /^(Ông|Bà|Bác|Chú|Cô|Dì|Dượng|Thím|Thầy|Ngoại) /.exec(c.short),
    ac = me?.g === 'm' ? 'anh' : 'chị';
  if (m) {
    const t = m[1].toLowerCase(),
      y = t === 'thầy' ? 'em' : 'con';
    return { self: t, you: y, me: y, they: t };
  }
  if (c.age >= 46) {
    const t = c.g === 'm' ? 'chú' : 'cô';
    return { self: t, you: 'con', me: 'con', they: t };
  }
  if (c.age >= 25) {
    const t = c.g === 'm' ? 'anh' : 'chị';
    return { self: t, you: 'em', me: 'em', they: t };
  }
  if (c.age >= 20) return { self: 'tui', you: 'bạn', me: 'tui', they: 'bạn' };
  return { self: 'em', you: ac, me: ac, they: 'em' };
}
/* Câu người i nói với bạn: {as} là họ tự xưng, {ay} là họ gọi bạn, viết hoa chữ đầu thì ra chữ hoa */
export function said(i, me, text) {
  const { self, you } = pron(i, me);
  return fill(text, { as: self, ay: you, As: cap(self), Ay: cap(you) });
}
/* Đề tài của một chuyện, để ghép vào lời thoại */
export const topicOf = (tl, e) => {
  const v = vars(tl, e);
  return { q: v.q, tp: v.tp, dd: v.do, m: v.m, k: v.k, r: e.x?.r ? low(plain(rumorText(tl, e))) : '' };
};
/* Xưng hô theo tuổi và quan hệ */
export function xung(S, i, j) {
  const a = CAST[i],
    b = CAST[j],
    d = b.age - a.age;
  if (S.p[i].love === j)
    return a.g === b.g
      ? d > 0
        ? ['em', b.g === 'm' ? 'anh' : 'chị']
        : [a.g === 'm' ? 'anh' : 'chị', 'em']
      : a.g === 'm'
        ? ['anh', 'em']
        : ['em', 'anh'];
  if (a.age < 18 && b.age < 18) return ['mình', 'bạn'];
  if (d >= 34) return ['con', b.g === 'm' ? 'ông' : 'bà'];
  if (d >= 14) return ['con', b.g === 'm' ? 'chú' : 'cô'];
  if (d >= 3) return ['em', b.g === 'm' ? 'anh' : 'chị'];
  if (d <= -34) return [a.g === 'm' ? 'ông' : 'bà', 'con'];
  if (d <= -14) return [a.g === 'm' ? 'chú' : 'cô', 'con'];
  if (d <= -3) return [a.g === 'm' ? 'anh' : 'chị', 'em'];
  return a.age > 45 ? ['tui', b.g === 'm' ? 'ông' : 'bà'] : ['tui', 'bạn'];
}
/* Một câu kể lại tin đồn u. v: { x, y, X, Y } là cách xưng hô, r từ 0 tới 1 để chọn câu */
export function gossipLine(tl, u, v, r) {
  const [a, b] = u.about,
    T = D.TALK['tin.' + u.kind],
    name = k => plain('x ' + P(k)).slice(2);
  if (a === undefined) return fill(at(T, r), { ...v, txt: u.x?.txt || 'nhà bà Sáu có khách trọ mới' });
  const shop = shopOf(tl, a, 1e9),
    q = shop ? bizName(shop) : 'quán đó';
  return fill(at(T, r), {
    ...v,
    a: name(a),
    A: CAST[a].short,
    b: b === undefined ? '' : name(b),
    B: b === undefined ? '' : CAST[b].short,
    q,
    Q: cap(q),
  });
}
export function bubble(S, tl, t) {
  const { a: i, b: j } = t,
    T = D.TALK,
    r = k => R(S.seed, S.day, S.hour, i, j, k),
    [x, y] = xung(S, i, j),
    v = { x, y, X: cap(x), Y: cap(y) },
    kin = ['gd', 'vc'].includes(rel(S, i, j).t);
  let list;
  if (t.k === 'tin') return gossipLine(tl, S.ru[t.r], v, r('cau'));
  if (t.k === 'cai') list = T['cai.' + t.x];
  else if (
    t.k === 'yeu' ||
    t.k === 'vc' ||
    t.k === 'anui' ||
    t.k === 'lanh' ||
    t.k === 'lac' ||
    t.k === 'hoa' ||
    t.k === 'camon' ||
    t.k === 'thuong'
  )
    list = T[t.k];
  else if (kin) list = T.nha;
  else if (t.k === 'tre') list = CAST[i].age < 18 && CAST[j].age < 18 ? T.tre : T.kid;
  else {
    const pl = S.p[i].pl,
      b = pl[0] === 'l' ? S.b.filter(b => b.open && b.lot === +pl.slice(1)).pop() : null,
      tr = Object.keys(CAST[i].t).filter(k => CAST[i].t[k] > 0.5),
      u = r('loai');
    list =
      u < 0.22
        ? T['w_' + S.w]
        : u < 0.55
          ? b
            ? T['s_' + b.k]
            : T['p_' + (pl === 'sap' ? 'cho' : isOut(pl) ? slotOf(pl).k : CAST[i].vung || pl)]
          : u < 0.8 && tr.length
            ? T['t_' + at(tr, r('tinh'))]
            : T.gen;
    list ??= T.gen;
  }
  return fill(at(list, r('cau')), v);
}

/* Hồ sơ một người */
export const jobName = (S, i) => {
  const p = S.p[i];
  if (p.job === 'chu') return 'Chủ ' + KINDS[S.b[p.boss].k].n;
  if (p.job === 'lam') return 'Làm ở ' + bizName(S.b[p.boss]);
  return JOBS[p.job][0];
};
export function doing(S, i, h) {
  const p = S.p[i],
    pl = p.pl,
    r = R(S.seed, S.day, h, i, 'lam'),
    d = D.DOING;
  if (p.sick) return 'Đang nằm nhà vì ốm';
  if (isOut(pl)) return slotOf(pl).lam;
  if (pl[0] === 'v') {
    const plan = CAST[i].lich[pl.split('|')[2]];
    if (plan) return plan.lam;
    return at(h >= 21 || h < 5 ? d.ngu : h < 7 ? d.som : h === 11 || h === 12 ? d.trua : h >= 18 ? d.toi : d.nha, r);
  }
  if (pl === 'ngoai') return D.OUT[p.job] || D.OUT.def;
  if (pl === 'truong') return p.job === 'gv' ? 'Đang đứng lớp' : 'Đang học ở trường';
  if (p.job === 'moc' && pl[0] === 'f') return 'Đang bào gỗ trước nhà';
  if (p.job === 'veso' && h < 17 && pl[0] !== 'h') return 'Đang đi bán vé số';
  if (p.job === 'buudien' && h < 17 && pl[0] !== 'h') return 'Đang đi giao hàng';
  if (pl === 'dinh' && ['to', 'phuong', 'canh', 'dinh'].includes(p.job) && h < 16)
    return p.job === 'dinh' ? 'Đang quét lá ở sân đình' : 'Đang trực ở nhà văn hóa cạnh đình';
  const b = p.boss >= 0 ? S.b[p.boss] : null;
  if (b?.open && (pl === 'l' + b.lot || pl === 'sap')) {
    const [o, e] = KINDS[b.k].hrs;
    if (h >= o && h < e) return (b.owner === i ? D.OWN : D.STAFF)[b.k];
  }
  if (pl[0] === 'l') {
    const s = S.b.filter(b => b.open && b.lot === +pl.slice(1)).pop();
    if (s && pl !== p.home) return D.GUEST[s.k];
  }
  if (pl === p.home)
    return at(h >= 22 || h < 5 ? d.ngu : h < 7 ? d.som : h === 11 || h === 12 ? d.trua : h >= 18 ? d.toi : d.nha, r);
  return at(d[pl[0] === 'f' ? 'f' : pl] || d.nha, r);
}
export const moodWord = p =>
  p.sick
    ? 'Mệt'
    : p.mood < -55
      ? 'Rất buồn'
      : p.mood < -28
        ? 'Buồn bực'
        : p.mood < -8
          ? 'Hơi buồn'
          : p.mood < 14
            ? 'Bình thản'
            : p.mood < 34
              ? 'Vui'
              : 'Rất vui';
export function mind(S, i) {
  // điều đang nghĩ tới nhiều nhất
  const p = S.p[i],
    b = bizOf(S, i),
    w = S.wed.find(w => w.a === i || w.b === i),
    owe = S.debts.find(d => d.t === i),
    foe = Object.entries(p.rel)
      .filter(([, o]) => o.a < -25 && o.q !== undefined)
      .sort((a, b) => a[1].a - b[1].a)[0];
  if (p.sick) return 'Mong mau khỏe.';
  if (b && b.lose >= 3) return `Lo vì ${bizName(b)} lỗ ${b.lose} ngày liền.`;
  if (p.shutD) return 'Chưa nguôi chuyện đóng quán.';
  if (w)
    return `Lo đám cưới với ${P(w.a === i ? w.b : w.a)}, ${w.day > S.day ? `còn ${w.day - S.day} ngày nữa` : 'ngay hôm nay'}.`;
  if (foe) return `Còn giận ${P(+foe[0])}.`;
  if (owe) return `Còn nợ ${P(owe.f)} ${tien(owe.m)}.`;
  if (p.job === 'that') return 'Đang tìm một chỗ làm.';
  const c =
    p.love < 0 && CAST[i].age >= 20
      ? Object.entries(p.rel)
          .filter(([, o]) => o.r > 30)
          .sort((a, b) => b[1].r - a[1].r)[0]
      : null;
  if (c) return `Dạo này hay nghĩ tới ${P(+c[0])}.`;
  return p.mood > 20 ? 'Thấy mọi chuyện đang ổn.' : p.mood < -20 ? 'Không muốn nói chuyện nhiều.' : '';
}
const TR = {
  n: ['Nóng tính', 'Hiền'],
  s: ['Siêng năng', 'Thong thả'],
  r: ['Rộng rãi', 'Giữ tiền kỹ'],
  h: ['Hay hóng chuyện', 'Kín miệng'],
  t: ['Tham vọng', 'Dễ bằng lòng'],
  d: ['Sĩ diện', 'Xuề xòa'],
  m: ['Lãng mạn', 'Thực tế'],
  c: ['Cẩn thận', 'Liều'],
  x: ['Hòa đồng', 'Ít nói'],
};
export const traitWords = i => Object.entries(CAST[i].t).map(([k, v]) => TR[k][v > 0.5 ? 0 : 1]);
export function relWord(S, i, j) {
  const o = rel(S, i, j),
    p = S.p[i];
  if (o.t === 'vc') return 'vợ chồng';
  if (p.love === j) return p.lt === 'dh' ? 'sắp cưới' : 'người yêu';
  if (o.t === 'gd') return o.a < -10 ? 'người nhà, đang giận' : 'người nhà';
  if (o.a < -40) return 'không nhìn mặt';
  if (o.a < -12) return 'đang giận';
  if (o.r > 32 && p.love < 0) return 'thương thầm';
  if (o.a > 62) return 'bạn thân';
  if (o.a > 34) return 'bạn';
  if (o.a > 12) return 'quen thân';
  return 'quen biết';
}
export const topRels = (S, i, n = 6) =>
  Object.entries(S.p[i].rel)
    .map(([j, o]) => [+j, o])
    .filter(([, o]) => Math.abs(o.a) > 11 || o.r > 25)
    .sort((x, y) => Math.abs(y[1].a) + y[1].r * 0.6 + (y[1].t ? 30 : 0) - Math.abs(x[1].a) - x[1].r * 0.6 - (x[1].t ? 30 : 0))
    .slice(0, n);
