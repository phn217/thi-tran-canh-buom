// So hai thị trấn vào cùng một lúc: A không có bạn, B có bạn. Trả về những chỗ khác nhau, đáng kể nhất đứng trước.
import { BUILDINGS } from '../../data/buildings.js';
import { PROPERTY, USES } from '../../data/property.js';
import { REGION } from '../../data/regions.js';
import { byName } from '../../data/residents.js';
import { N } from './base.js';
import { finished } from './growth.js';
import { owned, stateOf } from './property.js';
import { rel } from './sim.js';
import { P, cap, low, tien, bizName, jobName } from './text.js';

const LOVE = ['cuoi', 'hoan', 'chia', 'to', 'dinh'],
  BOND = ['cai', 'hoa', 'mach', 'vay', 'tuchoi', 'giup'];

/*
 * Mỗi chỗ khác nhau là một mục:
 *   loai  'xay' công trình bạn chọn xây, 'dat' nhà đất bạn mua, 'quan' quán xá, 'doi' yêu và cưới, 'ban' tình làng nghĩa xóm, 'viec' việc làm, 'tien' tiền bạc
 *   ten   nói về ai hoặc quán nào
 *   a, b  ra sao khi không có bạn, và khi có bạn
 *   va,vb vui hay buồn ở mỗi bên, từ -1 tới 1
 *   ia,ib sự kiện gần nhất làm nên chuyện đó ở mỗi bên, 0 nếu không có
 *   who   những người trong chuyện
 *   lot,k số nhà và loại hàng nếu là quán. cho: như vậy nhưng ở bên không có bạn, khi hai bên khác nhau
 *   vung  mã vùng nếu là công trình. nha: đang kể chuyện nhà mới ở vùng đó. dat: mã chỗ nếu là nhà đất
 *   w     đáng kể tới đâu
 */
export function compare(A, B, SA, SB, near = new Set()) {
  const grown = built(SB);
  [SA, SB] = [SA, SB].map(S => ({ ...S, p: S.p.slice(0, N) })); // chỉ so người Phố Cũ, người vùng khác không đổi đời vì bạn
  const L = [
    ...grown,
    ...lands(SB),
    ...shops(SA, SB),
    ...couples(A, B, SA, SB),
    ...pairs(A, B, SA, SB, near),
    ...jobs(SA, SB),
    ...money(SA, SB),
  ];
  for (const f of L) if (f.who.every(i => near.has(i))) f.w += 12; // người bạn đã gặp thì đáng kể hơn
  return L.sort((x, y) => y.w - x.w);
}
/* Đời của người này có rẽ sang hướng khác không */
export const changed = (SA, SB, i) => {
  if (i >= N) return false;
  const p = SA.p[i],
    q = SB.p[i];
  return (
    p.job !== q.job || p.boss !== q.boss || p.love !== q.love || p.lt !== q.lt || p.home !== q.home || Math.abs(p.$ - q.$) > 1500
  );
};

/* Sự kiện mới nhất thuộc các loại này giữa hai người, tính tới lúc đang so */
function latest(tl, S, kinds, i, j) {
  for (let k = tl.log.length - 1; k >= 0; k--) {
    const e = tl.log[k];
    if (e.d > S.day || (e.d === S.day && e.h >= S.hour)) continue;
    if ((kinds.includes(e.t) || (e.t === 'doi' && kinds.includes(e.x.of))) && e.who.includes(i) && e.who.includes(j)) return e;
  }
  return null;
}
const id = e => e?.id || 0;

/* Đất trống đã thành cái gì, và bao nhiêu người vì vậy mà dọn tới Xóm Mới */
function built(S) {
  const done = finished(S),
    came = S.p.filter((p, i) => i >= N && !p.xa && p.home.includes('|nha|')).length,
    out = done.map(([k, b]) => {
      const o = BUILDINGS[k][b.c];
      return {
        loai: 'xay',
        ten: REGION[k].dat.ten,
        vung: k,
        who: [byName[o.y[0][0]]],
        w: b.c === 'yen' ? 58 : 76 + o.gia,
        a: 'còn là lô đất trống',
        b: b.c === 'yen' ? low(o.gon) : `có ${low(o.ten)}`,
        va: 0,
        vb: 1,
        ia: 0,
        ib: b.e,
      };
    });
  if (came)
    out.push({
      loai: 'xay',
      ten: REGION.moi.ten,
      vung: 'moi',
      nha: true,
      who: [S.p.findIndex((p, i) => i >= N && !p.xa && p.home.includes('|nha|'))],
      w: 81,
      a: 'chỉ có mấy cái nền nhà',
      b: `có ${came} người dọn tới ở`,
      va: 0,
      vb: 1,
      ia: 0,
      ib: done[0][1].e,
    });
  return out;
}
/* Nhà đất của bạn: không có bạn thì nhà vẫn treo bảng bán, đất vẫn bỏ trống */
const lands = S =>
  Object.entries(owned(S)).map(([dat, o]) => {
    const { ten, chu, nha } = PROPERTY[dat],
      k = stateOf(S, dat);
    return {
      loai: 'dat',
      ten,
      dat,
      who: [byName[chu]],
      w: nha || k === 'nha' ? 84 : USES[k] ? 79 : 45,
      a: nha ? 'còn treo bảng bán' : 'còn bỏ trống',
      b: nha
        ? 'là nhà của bạn'
        : k === 'nha'
          ? 'có nhà của bạn'
          : USES[k]
            ? `có ${low(USES[k].ten)} của bạn`
            : 'là đất của bạn, chưa làm gì',
      va: 0,
      vb: 1,
      ia: 0,
      ib: o.e,
    };
  });
function shops(SA, SB) {
  const out = [],
    index = S => Object.fromEntries(S.b.map(b => [b.owner + b.k, b])),
    a = index(SA),
    b = index(SB);
  const say = z => (!z ? 'chưa mở' : !z.open ? 'đã đóng cửa' : z.seen ? `đang mở, ${z.seen} khách hôm qua` : 'đang mở');
  const only = (S, T) => S.b.filter(b => b.open && !T.b.some(c => c.open && c.owner === b.owner && c.k === b.k)),
    swapped = new Set();
  for (const x of only(SA, SB)) {
    // cùng một chủ mà mỗi bên mở một loại quán
    const y = only(SB, SA).find(y => y.owner === x.owner);
    if (!y || swapped.has(x.owner)) continue;
    swapped.add(x.owner);
    const tell = z => `mở ${bizName(z)}${z.seen ? `, ${z.seen} khách hôm qua` : ''}`;
    out.push({
      loai: 'quan',
      ten: P(x.owner),
      who: [x.owner],
      lot: y.lot,
      k: y.k,
      cho: { lot: x.lot, k: x.k },
      w: 78,
      a: tell(x),
      b: tell(y),
      va: 1,
      vb: 1,
      ia: x.oe || 0,
      ib: y.oe || 0,
    });
  }
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[k],
      y = b[k],
      s = x || y;
    if (!!x?.open === !!y?.open || swapped.has(s.owner)) continue;
    out.push({
      loai: 'quan',
      ten: cap(bizName(s)),
      who: [s.owner],
      lot: s.lot,
      k: s.k,
      w: s.lot >= 0 ? 80 : 70,
      a: say(x),
      b: say(y),
      va: x?.open ? 1 : x ? -1 : 0,
      vb: y?.open ? 1 : y ? -1 : 0,
      ia: x ? (x.open ? x.oe || 0 : x.ce) : 0,
      ib: y ? (y.open ? y.oe || 0 : y.ce) : 0,
    });
  }
  return out;
}

function couples(A, B, SA, SB) {
  const out = [],
    done = new Set(),
    stage = (S, i, j) => (S.p[i].love === j ? S.p[i].lt : '');
  const say = (S, tl, i, j) => {
    const s = stage(S, i, j),
      w = S.wed.find(w => (w.a === i && w.b === j) || (w.a === j && w.b === i));
    if (s === 'vc') return ['đã cưới', 1];
    if (s === 'dh') return w?.late ? [`còn chờ, đã lùi ngày cưới ${w.late} lần`, -0.2] : ['đang chờ ngày cưới', 0.6];
    if (s === 'ny') return ['đang quen nhau', 0.8];
    return latest(tl, S, ['chia'], i, j) ? ['đã chia tay', -1] : ['chỉ là người quen', 0];
  };
  for (const S of [SA, SB])
    S.p.forEach((p, i) => {
      const j = p.love,
        key = Math.min(i, j) + ',' + Math.max(i, j);
      if (j < 0 || done.has(key)) return;
      done.add(key);
      const [a, va] = say(SA, A, i, j),
        [b, vb] = say(SB, B, i, j);
      if (a === b) return;
      const wed = stage(SA, i, j) === 'vc' || stage(SB, i, j) === 'vc';
      out.push({
        loai: 'doi',
        ten: `${P(i)} và ${P(j)}`,
        who: [i, j],
        w: wed ? 88 : 62,
        a,
        b,
        va,
        vb,
        ia: id(latest(A, SA, LOVE, i, j)),
        ib: id(latest(B, SB, LOVE, i, j)),
      });
    });
  return out;
}

const WORDS = [
  [-35, 'không nhìn mặt nhau'],
  [-8, 'đang giận nhau'],
  [14, 'gặp thì chào qua loa'],
  [38, 'nói chuyện được với nhau'],
  [64, 'là bạn'],
  [999, 'là bạn thân'],
];
function pairs(A, B, SA, SB, near) {
  const out = [],
    mean = (S, i, j) => (rel(S, i, j).a + rel(S, j, i).a) / 2,
    word = v => WORDS.find(([max]) => v < max)[1];
  for (let i = 0; i < N; i++)
    for (let j = i + 1; j < N; j++) {
      if (SA.p[i].love === j || SB.p[i].love === j) continue;
      const x = mean(SA, i, j),
        y = mean(SB, i, j),
        known = near.has(i) && near.has(j);
      if (Math.abs(x - y) < (known ? 24 : 34) || word(x) === word(y)) continue;
      const ea = latest(A, SA, BOND, i, j),
        eb = latest(B, SB, BOND, i, j);
      if (!ea && !eb) continue; // không có chuyện gì cụ thể thì khó kể cho người ta hiểu
      out.push({
        loai: 'ban',
        ten: `${P(i)} và ${P(j)}`,
        who: [i, j],
        w: 30 + Math.abs(x - y) * 0.3,
        a: word(x),
        b: word(y),
        va: Math.max(-1, Math.min(1, x / 45)),
        vb: Math.max(-1, Math.min(1, y / 45)),
        ia: id(ea),
        ib: id(eb),
      });
    }
  return out;
}

const jobs = (SA, SB) =>
  SA.p
    .map((p, i) => [i, p, SB.p[i]])
    .filter(([, p, q]) => (p.job !== q.job || p.boss !== q.boss) && p.job !== 'chu' && q.job !== 'chu')
    .map(([i, p, q]) => ({
      loai: 'viec',
      ten: P(i),
      who: [i],
      w: 46,
      a: low(jobName(SA, i)),
      b: low(jobName(SB, i)),
      va: p.job === 'that' ? -0.7 : 0.5,
      vb: q.job === 'that' ? -0.7 : 0.5,
      ia: p.jc || 0,
      ib: q.jc || 0,
    }));

const money = (SA, SB) =>
  SA.p
    .map((p, i) => [i, p, SB.p[i]])
    .filter(([, p, q]) => Math.abs(p.$ - q.$) > 3500)
    .map(([i, p, q]) => ({
      loai: 'tien',
      ten: P(i),
      who: [i],
      w: 16 + Math.min(20, Math.abs(p.$ - q.$) / 800),
      a: 'có ' + tien(p.$),
      b: 'có ' + tien(q.$),
      va: p.$ < q.$ ? -0.3 : 0.5,
      vb: q.$ < p.$ ? -0.3 : 0.5,
      ia: p.dc || 0,
      ib: q.dc || 0,
    }));
