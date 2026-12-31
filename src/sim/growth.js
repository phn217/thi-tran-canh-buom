// Thị trấn lớn thêm ra sao: lô đất nào đang xây, xây xong cái gì, và ai vì vậy mà dọn tới Xóm Mới.
// Bạn chọn gì thì lưu trong S.me.xay: { mã vùng: { c: cách đã chọn, d: ngày xong, o: chọn thứ mấy } }
import { BUILDINGS } from '../../data/buildings.js';
import { VILLAGES } from '../../data/newcomers.js';
import { CAST } from '../../data/residents.js';

const LOTS = Object.keys(BUILDINGS).length;
/* Mỗi căn nhà ở Xóm Mới có mấy người */
const SIZE = {};
for (const c of CAST) if (c.vung === 'moi') SIZE[c.nha] = (SIZE[c.nha] || 0) + 1;

/* Lô đất của vùng k: 'trong' là chưa làm gì, 'dang' là đang làm, còn lại là cách đã chọn */
export function useOf(S, k, day = S.day) {
  const b = S.me?.xay?.[k];
  return !b ? 'trong' : day >= b.d ? b.c : 'dang';
}
/* Những lô đã làm xong, xong trước đứng trước */
export const finished = (S, day = S.day) =>
  Object.entries(S.me?.xay || {})
    .filter(([, b]) => day >= b.d)
    .sort(([, a], [, b]) => a.d - b.d || a.o - b.o);

/* Mã những căn nhà đã có người dọn tới, theo thứ tự. Xong công trình đầu tiên thì nhà a tới.
   Sau đó mỗi công trình kéo thêm chừng ấy người, dọn thì dọn cả nhà, chưa đủ chỗ thì chờ công trình sau */
export function households(S, day = S.day) {
  const done = finished(S, day),
    { a, ...rest } = SIZE,
    left = Object.keys(rest),
    out = [];
  let room = 0;
  const take = k => {
    out.push(k);
    left.splice(left.indexOf(k), 1);
    room -= SIZE[k];
  };
  for (const [k, b] of done) {
    if (!out.length && a) out.push('a');
    room += BUILDINGS[k][b.c].them;
    const first = VILLAGES.moi.vi[k + '.' + b.c];
    if (left.includes(first) && SIZE[first] <= room) take(first);
    for (let n; (n = left.find(x => SIZE[x] <= room)); ) take(n);
  }
  return done.length === LOTS ? [...out, ...left] : out; // hết đất trống thì ai còn chần chừ cũng dọn tới
}
/* Những người vừa dọn tới trong ngày này */
export function arrivals(S, day = S.day) {
  const before = households(S, day - 1);
  return households(S, day)
    .filter(k => !before.includes(k))
    .flatMap(k => CAST.filter(c => c.vung === 'moi' && c.nha === k).map(c => c.id));
}
