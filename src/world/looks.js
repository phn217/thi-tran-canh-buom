// Mỗi người mặc gì, tóc kiểu nào, cao bao nhiêu. Muốn chỉnh riêng từng người thì sửa data/looks.js.
import { LOOKS, SHIRTS, PANTS, SKINS, HAIRS } from '../../data/looks.js';
import { CAST } from '../../data/residents.js';
import { R } from '../sim/rng.js';

const pick = (a, i, k) => a[Math.floor(R(11, i, k) * a.length)];

export const looks = CAST.map((c, i) => {
  const L = LOOKS[c.short] || {},
    w = c.g === 'f',
    kid = c.age < 17,
    old = c.age > 58;
  return {
    ao: c.job === 'hs' && c.age < 15 && !L.vay ? '#ffffff' : L.ao || pick(SHIRTS, i, 'ao'),
    quan: L.quan || (c.job === 'hs' ? '#27406a' : pick(PANTS, i, 'quan')),
    da: pick(SKINS, i, 'da'),
    toc:
      L.toc ||
      (w
        ? kid
          ? 'bim'
          : old
            ? 'bui'
            : pick(['dai', 'duoi', 'bob'], i, 'kieu')
        : old
          ? 'hoi'
          : pick(['ngan', 'dinh'], i, 'kieu')),
    mautoc: L.mautoc || (c.age > 64 ? '#dcdcd8' : c.age > 55 ? '#9a9a98' : pick(HAIRS, i, 'toc')),
    non: L.non || (['ruong', 'veso'].includes(c.job) ? 'la' : ''),
    vay: L.vay,
    dai: L.dai,
    tap: L.tap,
    kinh: L.kinh,
    rau: L.rau,
    khan: c.job === 'hs' && c.age < 15,
    cao: c.age < 17 ? 0.56 + c.age * 0.026 : old ? 0.95 : w ? 0.965 : 1.02 + R(11, i, 'cao') * 0.04,
    map: L.map || 1,
    gia: c.age > 62 ? Math.min(1, (c.age - 60) / 14) : 0,
  };
});
