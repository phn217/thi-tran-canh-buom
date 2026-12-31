// Sổ thu chi: từng việc bạn làm khiến tiền trong ví ra vào bao nhiêu, nghìn đồng.
import { BUILDINGS } from '../../data/buildings.js';
import { YOU } from './acts.js';

/* Một việc làm ví dày lên (dương) hay mỏng đi (âm) bao nhiêu. Đưa hết ví cho người ta thì trả về âm vô cùng */
export function moneyOf(fx = []) {
  let m = 0;
  for (const [k, a, b, c] of fx) {
    if (k === 'tien' && a === YOU) m += b;
    if (k === 'tra') m += a === YOU ? -c : b === YOU ? c : 0;
    if (k === 'xay') m -= BUILDINGS[a][b].gia * 1000;
    if (k === 'dochet') m = -Infinity;
  }
  return m;
}
/* Những lần tiền ra vào, mới nhất đứng trước: { day, hour, n, txt, m }. rents: tiền nhà đất về mỗi sáng, [ngày, bao nhiêu] */
export function ledger(over, rents = []) {
  const acts = Object.entries(over)
    .filter(([key, o]) => key[0] === '@' && moneyOf(o.fx))
    .map(([key, o]) => {
      const [, day, hour, n] = key.split('|').map(Number);
      return { day, hour, n, txt: o.txt, m: moneyOf(o.fx) };
    });
  return [...acts, ...rents.map(([day, m]) => ({ day, hour: 5, n: -1, txt: 'Tiền lời từ nhà đất của bạn.', m }))].sort(
    (a, b) => b.day - a.day || b.hour - a.hour || b.n - a.n,
  );
}
