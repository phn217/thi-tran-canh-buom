// Cây cối ở các vùng: thông, phượng, dừa nước, lau sậy, lục bình, luống rau.
import { crown, disc } from '../../solid.js';
import { trees } from '../../street.js';
import { CUBE } from './shapes.js';

export function plantKit(K) {
  const { S, rnd, pick, cx, cz } = K;
  /* Bốn dáng cây của Phố Cũ, tính theo tọa độ của vùng */
  K.T = Object.fromEntries(Object.entries(trees(S, rnd)).map(([k, f]) => [k, (u, v, ...o) => f(cx + u, cz + v, ...o)]));

  K.pine = (u, v, s = 1, y = 0.1) => {
    K.at(u, v, rnd() * 6, y);
    S.cyl(0.05 * s, 0.09 * s, 1 * s, '#6b4a33', 0, 0.5 * s, 0, 6);
    const c = pick(['#2f6b4f', '#377657', '#2a5f48']);
    for (let k = 0; k < 4; k++) S.cone((0.72 - k * 0.15) * s, 0.86 * s, c, 0, (1 + k * 0.5) * s, 0, 7);
    disc(cx + u, cz + v, 0.12 * s, 2);
    crown(cx + u, cz + v, 0.6 * s, y + 0.6 * s, y + 2.9 * s);
  };
  /* Phượng: tán dẹt, hoa đỏ phủ trên */
  K.flame = (u, v, s = 1) => {
    K.at(u, v, rnd() * 6);
    S.cyl(0.08 * s, 0.13 * s, 1.1 * s, '#7a5a40', 0, 0.55 * s, 0, 7);
    for (const [a, b] of [
      [0.5, 0.15],
      [-0.45, 0.3],
      [0, -0.5],
    ])
      S.cyl(0.04 * s, 0.07 * s, 0.95 * s, '#7a5a40', a * 0.55 * s, 1.42 * s, b * 0.55 * s, 6, b * 0.7, -a * 0.9);
    const n = 15,
      wide = 1.18 * s;
    for (let k = 0; k < n; k++) {
      const a = k * 2.4,
        r = Math.sqrt((k + 0.4) / n) * wide,
        y = (2.12 - 0.34 * (r / wide) ** 2 + (rnd() - 0.5) * 0.12) * s,
        q = (0.4 + rnd() * 0.1) * s;
      S.ball(q, pick(['#4c8c5a', '#5d9c55', '#3f7d4e']), Math.cos(a) * r, y - 0.12 * s, Math.sin(a) * r, 1, 0.62, 1);
      if (k % 5 !== 3)
        S.ball(
          q * 0.86,
          pick(['#d8452f', '#e2573a', '#cf3d2b', '#ea6a3f']),
          Math.cos(a) * r * 1.03,
          y + 0.05 * s,
          Math.sin(a) * r * 1.03,
          1,
          0.6,
          1,
        );
    }
    disc(cx + u, cz + v, 0.14 * s, 2);
    crown(cx + u, cz + v, 1.3 * s, 0.1 + 1.5 * s, 0.1 + 2.6 * s);
  };
  /* Dừa nước mọc sát mép nước */
  K.nipa = (u, v, s = 1, y = 0) => {
    K.at(u, v, rnd() * 6, y);
    for (let k = 0; k < 9; k++) {
      const a = k * 2.4,
        r = (0.12 + (k % 3) * 0.1) * 1.6 * s;
      S.add(
        CUBE,
        pick(['#5f9c4f', '#6fae5a', '#4f8d49']),
        Math.cos(a) * r,
        0.62 * s,
        Math.sin(a) * r,
        Math.sin(a) * 0.5,
        -a,
        -Math.cos(a) * 0.35 - 0.25,
        0.09 * s,
        1.35 * s,
        0.02,
      );
    }
  };
  /* n cọng lau sậy trong vòng bán kính r */
  K.reed = (u, v, n = 14, y = 0, r = 0.9) => {
    for (let k = 0; k < n; k++) {
      const a = rnd() * 6.283,
        q = Math.sqrt(rnd()) * r,
        h = 0.55 + rnd() * 0.45;
      K.at(u + Math.cos(a) * q, v + Math.sin(a) * q * 0.7, rnd() * 6, y, false);
      S.box(0.025, h, 0.012, pick(['#8fae5a', '#a3b861', '#7d9c4d']), 0, 0, 0, 0.12, 0, 0.1);
      S.box(0.02, h * 0.85, 0.012, pick(['#8fae5a', '#a3b861']), 0.05, 0, 0.02, -0.15, 0, -0.18);
      if (k % 3 === 0) S.cyl(0.025, 0.02, 0.16, '#d9cba0', 0.02, h + 0.06, 0.03, 5);
    }
  };
  /* Lục bình trôi trên sông */
  K.weed = (u, v, n = 9, y = -0.16) => {
    for (let k = 0; k < n; k++) {
      const a = rnd() * 6.283,
        r = Math.sqrt(rnd()) * 0.8;
      K.at(u + Math.cos(a) * r, v + Math.sin(a) * r * 1.5, rnd() * 6, y, false);
      S.ball(0.13 + rnd() * 0.06, pick(['#5d9c55', '#6fae62', '#4c8c5a']), 0, 0.02, 0, 1, 0.45, 1, 0);
      if (k % 4 === 0) S.ball(0.045, '#b9a0d8', 0.03, 0.12, 0, 1, 1.4, 1, 0);
    }
  };
  /* Luống rau: rộng w, sâu d */
  K.beds = (u, v, w, d, cs = ['#5fa650', '#7dbb5b', '#8fcf6a']) => {
    for (let k = 0; k * 0.62 < d; k++) {
      K.at(u, v - d / 2 + k * 0.62);
      S.box(w, 0.05, 0.4, '#8a6a48', 0, 0, 0);
      for (let x = -w / 2 + 0.18; x < w / 2; x += 0.27) S.ball(0.1 + rnd() * 0.03, cs[k % cs.length], x, 0.09, 0, 1, 0.8, 1, 0);
    }
  };
}
