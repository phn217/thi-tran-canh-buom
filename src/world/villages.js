// Người ở các vùng quanh Phố Cũ đứng ở đâu. Chỗ đứng viết trong data/newcomers.js
import { VILLAGES } from '../../data/newcomers.js';
import { CAST } from '../../data/residents.js';
import { slotOf } from '../sim/outing.js';
import { place } from './area.js';
import { doorOf } from './regions/plots.js';

/* pl: 'v|số người|mục trong lịch', 'v|số người|nha', 'v|số người|nha|số nhà', hoặc 'v|số người|xa' là chưa dọn tới.
   n: người thứ mấy tới đứng ở đó, ai tới sau thì đứng né qua một bên */
export function villageSpot(pl, n = 0) {
  const [, id, k, no] = pl.split('|'),
    c = CAST[id],
    V = VILLAGES[c.vung];
  if (k === 'xa') return { ...place(c.vung, 0, 20), a: 0, hide: true };
  if (k === 'nha') {
    const [u, v, a = 0] = no ? doorOf(+no) : V.nha[c.nha];
    return { ...place(c.vung, u, v), a, hide: true };
  }
  const [u, v, a, act, sit] = V.cho[c.lich[k].cho],
    side = (n % 2 ? 1 : -1) * Math.ceil(n / 2) * (sit ? 0.4 : 0.6);
  return { ...place(c.vung, u + Math.cos(a) * side, v - Math.sin(a) * side), a, sit, act: act || undefined, hide: act === 'an' };
}
/* Khách ghé công trình bạn chọn xây, xem src/sim/outing.js */
export function outingSpot(pl) {
  const { k, u, v, a, act, sit, y } = slotOf(pl);
  return { ...place(k, u, v), a, sit, y, act: act || undefined };
}
/* Hai người có cùng mã này là đang ở cùng một chỗ */
export function villageKey(pl) {
  if (pl[0] !== 'v') return pl;
  const [, id, k] = pl.split('|'),
    c = CAST[id];
  return c.lich[k] ? `v|${c.vung}|${c.lich[k].cho}` : pl;
}
