// Đồ trang trí trước nhà. Mỗi món một hàm, có chỗ riêng nên bày hết một lượt cũng không đụng nhau.
// Khoảng giữa sân (x từ -0,45 tới 0,45) là lối vô cửa, phải để trống. cao: nhà sàn cao bao nhiêu, nhà sàn có bậc thang bên phải cửa.
import { EAVE } from './house.js';
import { SIDE } from './yard.js';

const BLOOM = ['#d8377a', '#f08ab0', '#c22a6a', '#e85a9b'],
  E = SIDE - 0.02;
/* Đồ treo ngoài hiên thì lên cao theo sàn nhà */
const lift = cao => (cao ? cao - 0.05 : 0);

export const DECORATE = {
  /* Hai luống bông sát hiên */
  hoa(Y, cao = 0) {
    const { rnd, pick } = Y.K;
    for (const s of [-1, 1]) {
      const short = s > 0 && cao, // chừa chỗ cho bậc thang
        w = short ? 0.56 : 0.98,
        n = short ? 4 : 7,
        S = Y.solid(short ? 1.36 : s * 1.02, 0.52);
      S.box(w, 0.07, 0.3, '#7a5a40', 0, 0, 0);
      for (const z of [-0.15, 0.15]) S.box(w + 0.04, 0.1, 0.03, '#b4583c', 0, 0, z);
      for (const x of [-w / 2, w / 2]) S.box(0.03, 0.1, 0.3, '#b4583c', x, 0, 0);
      for (let k = 0; k < n * 2; k++) {
        const x = -w / 2 + 0.07 + (k % n) * 0.14 + rnd() * 0.03,
          z = k >= n ? 0.06 : -0.06,
          h = 0.13 + rnd() * 0.07;
        S.ball(0.055, pick(['#5d9c55', '#4c8c5a']), x, 0.1, z, 1, 0.8, 1, 0);
        S.ball(0.045, pick(['#f2c14e', '#d8377a', '#fbfdfc', '#e2573a', '#b9a0d8']), x, 0.06 + h, z, 1, 0.75, 1, 0);
      }
    }
  },
  /* Hàng rào gỗ sơn trắng, chừa cổng ở giữa */
  rao(Y) {
    const S = Y.solid(0, 0),
      run = (x0, z0, x1, z1) => {
        const long = Math.hypot(x1 - x0, z1 - z0),
          flat = z0 === z1,
          n = Math.round(long / 0.19);
        for (const y of [0.13, 0.32])
          S.box(flat ? long : 0.025, 0.04, flat ? 0.025 : long, '#e8ecea', (x0 + x1) / 2, y, (z0 + z1) / 2);
        for (let k = 0; k <= n; k++) {
          const x = x0 + ((x1 - x0) * k) / n,
            z = z0 + ((z1 - z0) * k) / n;
          S.box(flat ? 0.07 : 0.03, 0.42, flat ? 0.03 : 0.07, '#fbfdfc', x, 0, z);
          S.cone(0.045, 0.06, '#fbfdfc', x, 0.45, z, 4, 0, Math.PI / 4);
        }
        Y.block(x0 - 0.03, x1 + 0.03, z0 - 0.03, z1 + 0.03, 0.45);
      };
    for (const s of [-1, 1]) {
      run(s * E, -1.8, s * E, E);
      run(s > 0 ? 0.56 : -E, E, s > 0 ? E : -0.56, E);
    }
  },
  /* Hai chậu kiểng tỉa tròn hai bên lối vô */
  chau(Y) {
    for (const s of [-1, 1]) {
      const S = Y.solid(s * 0.74, 1.74);
      S.cyl(0.15, 0.1, 0.22, '#b4583c', 0, 0.11, 0, 12);
      S.cyl(0.165, 0.165, 0.035, '#9c4630', 0, 0.22, 0, 12);
      S.cyl(0.02, 0.025, 0.34, '#6b4a33', 0, 0.38, 0, 6);
      S.ball(0.17, '#3f7d4e', 0, 0.42, 0, 1, 0.8, 1);
      S.ball(0.115, '#4c8c5a', 0, 0.62, 0, 1, 0.8, 1);
      Y.post(s * 0.74, 1.74, 0.16, 0.5);
    }
  },
  /* Dây đèn lồng dưới mái hiên, tối thì sáng */
  den(Y, cao = 0) {
    const up = lift(cao),
      S = Y.solid(0, EAVE + 0.06, 0, 0.1 + up),
      L = Y.light(0, EAVE + 0.06, 0, 0.1 + up);
    for (let k = 0; k < 7; k++) {
      const x = -1.26 + k * 0.42,
        y = 0.99 - Math.sin((k / 6) * Math.PI) * 0.1,
        c = ['#e2573a', '#f2c14e', '#d8377a', '#4fa39a'][k % 4];
      L.ball(0.085, c, x, y, 0, 1, 0.85, 1);
      for (const s of [-1, 1]) S.cyl(0.035, 0.035, 0.02, '#7a2f20', x, y + s * 0.075, 0, 8);
      S.box(0.012, 0.1, 0.012, '#f2c14e', x, y - 0.19, 0);
      if (k < 6) S.box(0.43, 0.01, 0.01, '#24302f', x + 0.21, 1.09, 0);
    }
    Y.glow(-0.8, 0.5);
    Y.glow(0.8, 0.5);
  },
  /* Võng mắc giữa hai cột hiên */
  vong(Y, cao = 0) {
    const S = Y.solid(0, EAVE, 0, 0.1 + lift(cao)),
      a = 0.44,
      b = 1.4,
      n = 9;
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n,
        x = a + (b - a) * t,
        sag = 4 * t * (1 - t),
        tilt = Math.atan(((1 - 2 * t) * 4 * -0.3) / (b - a));
      S.box((b - a) / n + 0.015, 0.02, 0.1 + sag * 0.22, k % 2 ? '#2f8a7f' : '#f2c14e', x, 0.72 - sag * 0.3, 0, 0, 0, tilt);
    }
  },
  /* Lồng chim treo ngoài hiên */
  chim(Y, cao = 0) {
    const S = Y.solid(-0.95, EAVE + 0.02, 0, 0.1 + lift(cao)),
      y = 0.74;
    S.box(0.01, 0.16, 0.01, '#24302f', 0, y + 0.29, 0);
    S.cyl(0.13, 0.13, 0.02, '#8a6242', 0, y, 0, 14);
    S.cyl(0.13, 0.13, 0.015, '#8a6242', 0, y + 0.2, 0, 14);
    S.cone(0.13, 0.09, '#b98a5c', 0, y + 0.25, 0, 14);
    for (let k = 0; k < 12; k++)
      S.box(0.007, 0.2, 0.007, '#c9a06a', Math.cos(k * 0.5236) * 0.123, y, Math.sin(k * 0.5236) * 0.123);
    S.box(0.2, 0.012, 0.012, '#8a6242', 0, y + 0.07, 0);
    S.ball(0.045, '#f2c14e', 0, y + 0.12, 0, 0.8, 1, 1.1);
    S.ball(0.03, '#f2c14e', 0, y + 0.165, 0.03);
    S.cone(0.01, 0.03, '#e2573a', 0, y + 0.165, 0.065, 5, Math.PI / 2);
  },
  /* Bàn đá với ghế dài, ngồi được */
  ban(Y) {
    const S = Y.solid(1.42, 1.42);
    S.cyl(0.06, 0.1, 0.3, '#b5ae9c', 0, 0.15, 0, 10);
    S.cyl(0.29, 0.27, 0.05, '#d6d0c0', 0, 0.32, 0, 20);
    S.cyl(0.05, 0.04, 0.05, '#fbfdfc', -0.1, 0.37, 0.05, 10);
    S.cyl(0.05, 0.04, 0.05, '#fbfdfc', 0.09, 0.37, -0.06, 10);
    S.ball(0.06, '#8c5a3c', 0.05, 0.4, 0.09, 1, 0.9, 1);
    S.cyl(0.13, 0.11, 0.2, '#c2baa6', 0.06, 0.1, 0.47, 12);
    Y.post(1.42, 1.42, 0.24, 0.4);
    Y.post(1.48, 1.89, 0.12, 0.3);
    Y.bench(1.42, 0.9);
  },
  /* Cây mai vàng */
  mai(Y) {
    const { rnd, pick } = Y.K,
      x = -1.62,
      z = 1.64,
      S = Y.solid(x, z);
    S.cyl(0.035, 0.07, 0.62, '#6b4a33', 0, 0.31, 0, 7);
    for (const [a, b] of [
      [0.5, 0.2],
      [-0.45, 0.35],
      [0.05, -0.55],
    ])
      S.cyl(0.018, 0.035, 0.55, '#6b4a33', a * 0.3, 0.82, b * 0.3, 6, b * 0.75, -a * 0.75);
    for (let k = 0; k < 34; k++) {
      const a = k * 2.4,
        r = Math.sqrt((k + 0.5) / 34) * 0.52,
        y = 1.24 - 0.34 * (r / 0.52) ** 2 + (rnd() - 0.5) * 0.16;
      S.ball(
        0.075 + rnd() * 0.045,
        k % 6 === 5 ? '#8fae5a' : pick(['#f2c14e', '#f7d774', '#eab02e']),
        Math.cos(a) * r,
        y,
        Math.sin(a) * r,
        1,
        0.8,
        1,
        0,
      );
    }
    for (let k = 0; k < 9; k++)
      S.box(0.035, 0.006, 0.03, '#f2c14e', (rnd() - 0.5) * 0.9, 0.012, (rnd() - 0.5) * 0.8, 0, rnd() * 3);
    Y.post(x, z, 0.07, 1.2);
    Y.leaves(x, z, 0.55, 0.95, 1.45);
  },
  /* Cổng bông giấy */
  cong(Y) {
    const { rnd, pick } = Y.K,
      S = Y.solid(0, E);
    for (const s of [-1, 1]) {
      S.box(0.07, 1.3, 0.07, '#8a6a48', s * 0.56, 0, 0);
      Y.post(s * 0.56, E, 0.05, 1.3);
    }
    for (let k = 0; k < 46; k++) {
      const a = (Math.PI * (k + 0.5)) / 46,
        up = 1.16 + Math.sin(a) * 0.34,
        x = -Math.cos(a) * 0.62;
      S.ball(
        0.08 + rnd() * 0.05,
        k % 4 === 3 ? '#4c8c5a' : pick(BLOOM),
        x + (rnd() - 0.5) * 0.1,
        up + (rnd() - 0.5) * 0.12,
        (rnd() - 0.5) * 0.22,
        1,
        0.85,
        1,
        0,
      );
    }
    for (const s of [-1, 1])
      for (let k = 0; k < 9; k++)
        S.ball(
          0.06 + rnd() * 0.035,
          k % 3 ? pick(BLOOM) : '#4c8c5a',
          s * (0.56 + (rnd() - 0.5) * 0.12),
          0.35 + k * 0.1,
          (rnd() - 0.5) * 0.14,
          1,
          0.9,
          1,
          0,
        );
  },
  /* Hồ cá nhỏ viền đá */
  ho(Y) {
    const x = -1.16,
      z = 1.14,
      S = Y.solid(x, z);
    S.cyl(0.36, 0.36, 0.05, '#4f9a96', 0, 0.045, 0, 22);
    for (let k = 0; k < 13; k++) {
      const a = (k / 13) * 6.283;
      S.ball(0.085, ['#b5ae9c', '#a39c8a', '#c9c3b2'][k % 3], Math.cos(a) * 0.38, 0.05, Math.sin(a) * 0.38, 1.15, 0.8, 1, 0);
    }
    for (const [a, b] of [
      [0.16, -0.1],
      [-0.17, 0.12],
      [0.02, 0.21],
    ])
      S.cyl(0.075, 0.075, 0.012, '#4c8c5a', a, 0.078, b, 10);
    S.cone(0.035, 0.06, '#f08ab0', 0.16, 0.11, -0.1, 6, Math.PI);
    for (const [a, b, r, c] of [
      [-0.06, -0.14, 0.7, '#e2573a'],
      [0.1, 0.08, 2.3, '#fbfdfc'],
      [-0.2, -0.03, -1, '#f2a33c'],
    ]) {
      const F = Y.solid(x + a, z + b, r);
      F.ball(0.045, c, 0, 0.07, 0, 0.55, 0.35, 1.5);
      F.box(0.03, 0.006, 0.05, c, 0, 0.068, -0.08);
    }
    Y.post(x, z, 0.4, 0.3);
  },
  /* Sân lót gạch bông */
  gach(Y) {
    const S = Y.solid(0, 0, 0, 0.1, false),
      a = 0.4;
    S.box(4.03, 0.012, 1.63, '#b9b2a0', 0, 0, 1.1);
    for (let i = 0; i < 10; i++)
      for (let k = 0; k < 4; k++) {
        const x = -1.8 + i * a,
          z = 0.5 + k * a;
        S.box(a - 0.012, 0.016, a - 0.012, (i + k) % 2 ? '#e9e2d0' : '#c4d2c9', x, 0, z);
        S.box(0.17, 0.019, 0.17, (i + k) % 2 ? '#c9866a' : '#5f9a92', x, 0, z, 0, Math.PI / 4);
        S.cyl(0.035, 0.035, 0.022, '#f2c14e', x, 0.011, z, 8);
      }
  },
};
