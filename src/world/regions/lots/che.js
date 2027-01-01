// Đỉnh đồi lớn ở Đồi Chè: đài ngắm cảnh, trồng thêm chè, hoặc để yên.
import { BUSH, lift } from '../che.js';

const U = 0.5,
  V = -11.7,
  TOP = lift(U, V);

function trong(K) {
  K.lot(U, V, 2.4, 2.4, 0, TOP + 0.17);
  K.S.cyl(2, 2.7, 0.42, '#b9cf8a', 0, -0.215, 0, 18);
  K.plate(U, V, 1.9, TOP + 0.17, false, 'co');
}

/* Lầu tám cạnh hai tầng mái, đứng đây thấy cả thung lũng */
function dai(K) {
  const { S } = K,
    y = TOP - 0.17;
  K.at(U, V - 0.5, 0, y, false);
  S.cyl(1.9, 2.1, 0.42, '#cfc8b6', 0, 0.2, 0, 8);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * 6.283 + 0.39,
      c = Math.cos(a),
      s = Math.sin(a);
    S.cyl(0.07, 0.08, 3.1, '#8c2f1d', c * 1.35, 1.9, s * 1.35, 8);
    K.post(U + c * 1.35, V - 0.5 + s * 1.35, 0.09);
    const b = (k / 8) * 6.283;
    S.box(1.1, 0.05, 0.05, '#8c2f1d', Math.cos(b) * 1.5, 2.4, Math.sin(b) * 1.5, 0, Math.PI / 2 - b);
  }
  S.cyl(1.65, 1.65, 0.12, '#a5674a', 0, 1.95, 0, 8);
  S.cyl(1, 2.15, 0.42, '#a8402b', 0, 1.67, 0, 8);
  S.cyl(0.12, 2.1, 0.95, '#a8402b', 0, 3.85, 0, 8);
  S.ball(0.14, '#f2c14e', 0, 4.45, 0);
  K.plate(U, V - 0.5, 1.95, y + 0.41);
  K.cover(U - 2, U + 2, V - 2.5, V + 1.5, y + 1.46, y + 4.4);
  K.light(U, V - 0.5, 0, y);
  for (const [a, b] of [
    [1.2, 1.2],
    [-1.2, 1.2],
    [1.2, -1.2],
    [-1.2, -1.2],
  ])
    K.L.ball(0.09, '#ffb35c', a, 1.3, b, 1, 1.2, 1);
}

/* Đỉnh đồi phủ kín chè non, có chòi canh */
function che(K) {
  const { S, rnd, pick } = K,
    out = [];
  for (let r = 0.55; r < 3.6; r += 0.62) {
    const n = Math.round((6.283 * r * 1.6) / 0.72);
    for (let i = 0; i < n; i++) {
      const t = (i / n) * 6.283,
        u = U + Math.cos(t) * r * 1.9,
        v = V + Math.sin(t) * r;
      if (Math.abs(u - U) < 0.9 && v > V) continue;
      out.push({
        u,
        v,
        y: lift(u, v) + 0.19,
        a: -t + Math.PI / 2,
        s: 0.86 + rnd() * 0.14,
        c: pick(['#8fcf5a', '#9ed86a', '#7fc250']),
      });
    }
  }
  K.many(BUSH[0], out, BUSH[1]);
  K.at(U + 1.7, V - 0.2, 0.2, lift(U + 1.7, V - 0.2) + 0.1, false);
  for (const a of [-0.5, 0.5]) for (const b of [-0.4, 0.4]) S.cyl(0.035, 0.04, 1.3, '#8a6a48', a, 0.5, b, 6);
  S.box(1.2, 0.05, 1, '#a5815c', 0, 0.42, 0);
  S.gable(1.4, 0.5, 1.5, '#c9a95c', 0, 1.1, 0);
  K.post(U + 1.7, V - 0.2, 0.55, 0.6);
}

/* Để yên: hoa dại, cây thông già và một tảng đá để ngồi */
function yen(K) {
  const { S, rnd, pick } = K;
  K.pine(U - 1.7, V - 1.1, 1.7, 0.05 + lift(U - 1.7, V - 1.1));
  K.pine(U + 2.2, V - 1.5, 1.4, 0.05 + lift(U + 2.2, V - 1.5));
  for (let k = 0; k < 70; k++) {
    const a = rnd() * 6.283,
      r = 0.5 + rnd() * 2.7,
      u = U + Math.cos(a) * r * 1.4,
      v = V + Math.sin(a) * r;
    if (Math.abs(u - U) < 0.7 && v > V) continue;
    K.at(u, v, rnd() * 6, lift(u, v) + 0.1, false);
    S.box(0.012, 0.16, 0.012, '#7dbb5b', 0, 0, 0);
    S.ball(0.035 + rnd() * 0.02, pick(['#f2c14e', '#f0a9c4', '#fbfdfc', '#b9a0d8']), 0, 0.18, 0, 1, 0.8, 1, 0);
  }
  K.at(U + 0.9, V - 0.5, 0.4, lift(U + 0.9, V - 0.5) + 0.04, false);
  S.ball(0.45, '#a39c8a', 0, 0.12, 0, 1.3, 0.55, 0.9, 1);
}

export const cheLots = { trong, dai, che, yen };
