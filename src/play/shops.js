// Nhìn vào thị trấn lúc này rồi cho biết quán nào mở, có rạp cưới, lễ hội hay cúp điện không.
import { KINDS, LOTS } from '../../data/shops.js';

const STALLS = ['rau', 'ca', 'thit', 'traicay', 'trau'];
/* wide: coi như quán nào còn hoạt động cũng đang mở cửa, dùng khi so hai thị trấn */
export function lookOf(S, tl, day, h, wide = false) {
  const lots = Array.from({ length: LOTS }, (_, l) => {
    const b = S.b.filter(b => b.lot === l).pop();
    if (!b) return { st: 'rent' };
    const sign = b.name.toLocaleUpperCase('vi');
    if (!b.open) return { st: day - (tl.ev(b.ce)?.d ?? 0) < 4 ? 'closed' : 'rent', k: b.k, sign };
    const [from, to] = KINDS[b.k].hrs,
      staffed = S.p.some(p => p.boss === b.id && p.pl === 'l' + l);
    return { st: wide || (h >= from && h < to && staffed) ? 'open' : 'shut', k: b.k, sign };
  });
  return {
    lots,
    w: S.w,
    tent: !!S.tent && h > 5 && h < 22,
    fest: S.fest && h > 15 && h < 23,
    dark: S.b.some(b => b.dim === day),
    stalls: STALLS.map(k => S.b.some(b => b.k === k && b.open) && h > 4 && h < 17),
  };
}
