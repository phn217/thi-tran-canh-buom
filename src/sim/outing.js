// Ai đang rảnh ở nhà thì ghé những công trình bạn chọn xây, ghé nhà đất của bạn, hoặc tới phụ lúc còn đang xây.
// Giống người các vùng khác, việc này chỉ ghép vào sau mỗi giờ và gỡ ra trước giờ kế tiếp, nên không làm lệch phần mô phỏng.
import { GUESTS, PROPERTY } from '../../data/property.js';
import { CAST } from '../../data/residents.js';
import { VISITORS } from '../../data/visitors.js';
import { useOf } from './growth.js';
import { guestsOf, owned, stateOf, yardAt } from './property.js';
import { R } from './rng.js';

const CHILD = 13,
  FOND = 10; // ai quý bạn từ mức này thì chịu tới phụ

export const helpful = S =>
  Object.entries(S.me?.rel || {})
    .filter(([, m]) => m.a >= FOND)
    .map(([i]) => +i);

/* pl của khách: 'd|vùng|cách|chỗ thứ mấy', thêm '|thay' nếu đang đứng thay người chính. Ghé nhà đất của bạn thì thay vùng bằng mã nhà */
export const isOut = pl => pl[0] === 'd' && pl[1] === '|';
export function slotOf(pl) {
  const [, k, c, n, sub] = pl.split('|'),
    own = PROPERTY[k],
    V = own ? GUESTS[c] : VISITORS[k][c],
    [x, z, a, act, more = {}] = V.cho[n],
    [u, v] = own ? yardAt(own, x, z) : [x, z];
  return {
    k: own ? own.vung : k,
    u,
    v,
    a: own ? a + own.q : a,
    act,
    lam: (sub ? more.thay : more.lam) || V.lam,
    sit: more.ngoi,
    y: more.cao,
  };
}

/* Người hợp nhất cho một chỗ. Mỗi ngày mỗi chỗ có thứ tự riêng, nên có ai về thì những người còn lại vẫn đứng yên */
function choose(S, k, vung, n, more, free, fond) {
  if (more.ai) return more.ai.map(name => CAST.findIndex(c => c.short === name)).find(i => free.has(i)) ?? -1;
  let best = -1,
    top = 0;
  for (const i of free) {
    if (fond && !fond.includes(i)) continue;
    if (!!more.tre !== CAST[i].age < CHILD) continue;
    const near = (CAST[i].vung || 'pho') === vung ? 1.4 : 1,
      r = R(S.seed, S.day, i, k, n, 'ghe') * near;
    if (r > top) {
      top = r;
      best = i;
    }
  }
  return best;
}

/* h: giờ vừa chạy xong */
export function outing(S, h) {
  if (S.w === 'bao' || !(S.me?.xay || S.me?.dat)) return;
  const sites = [], // [mã chỗ, đã thành cái gì, khách thế nào, thuộc vùng nào]
    now = V => V.gio.some(([a, z]) => h >= a && h < z);
  for (const k in S.me.xay) {
    let c = useOf(S, k);
    if (c === 'dang' && S.me.xay[k].c === 'yen') continue; // để yên thì không có gì mà phụ
    const V = VISITORS[k][c];
    if (now(V)) sites.push([k, c, V, k]);
  }
  for (const id in owned(S)) {
    const V = guestsOf(S, id);
    if (V && now(V)) sites.push([id, stateOf(S, id), V, PROPERTY[id].vung]);
  }
  if (!sites.length) return;
  const fond = helpful(S),
    free = new Set();
  S.p.forEach((p, i) => {
    if (!p.sick && !p.xa && (p.pl === p.home || p.pl === 'ngoai')) free.add(i);
  });
  const inside = [...free].filter(i => S.p[i].pl !== 'ngoai'),
    away = new Set(free); // cả người đi làm ngoài thị trấn: chỉ về khi có chỗ dành riêng cho họ
  const idle = new Set(inside);
  for (let n = 0; n < 12; n++)
    for (const [k, c, V, vung] of sites) {
      const spot = V.cho[n];
      if (!spot) continue;
      const more = spot[4] || {};
      let i = choose(S, k, vung, n, more, more.ai ? away : idle, V.phu ? fond : null),
        sub = '';
      if (i < 0 && more.thay) {
        i = choose(S, k, vung, n, {}, idle);
        sub = '|thay';
      }
      if (i < 0) continue;
      idle.delete(i);
      away.delete(i);
      S.p[i].cu = S.p[i].pl;
      S.p[i].pl = `d|${k}|${c}|${n}${sub}`;
    }
}
/* Trả mọi người về đúng chỗ của phần mô phỏng */
export function home(S) {
  for (const p of S.p)
    if (p.cu) {
      p.pl = p.cu;
      delete p.cu;
    }
}
