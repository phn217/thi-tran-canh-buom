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
/* Những lần tiền ra vào, mới nhất đứng trước: { day, hour, n, txt, m } */
export function ledger(over) {
  return Object.entries(over)
    .filter(([key, o]) => key[0] === '@' && moneyOf(o.fx))
    .map(([key, o]) => {
      const [, day, hour, n] = key.split('|').map(Number);
      return { day, hour, n, txt: o.txt, m: moneyOf(o.fx) };
    })
    .sort((a, b) => b.day - a.day || b.hour - a.hour || b.n - a.n);
}
/* Cả ngày hôm đó kiếm được bao nhiêu, tiêu hết bao nhiêu */
export function dayTotal(over, day) {
  const L = ledger(over)
    .filter(o => o.day === day)
    .map(o => o.m);
  return {
    vao: L.filter(m => m > 0).reduce((s, m) => s + m, 0),
    ra: -L.filter(m => m < 0 && m > -1e9).reduce((s, m) => s + m, 0),
  };
}
