// Đất sát bờ sông ở Xóm Mới: trạm xá, trường mẫu giáo, hoặc để yên.
import { clinic } from './shared.js';

const U = 9.6,
  V = 3.6;

function trong(K) {
  K.lot(U, V, 3.4, 4.4);
}

const tramXa = K => clinic(K, U, V, -Math.PI / 2);

/* Trường mẫu giáo: nhà thấp nhiều màu, sân có thú nhún */
function mauGiao(K) {
  const { S, L } = K;
  K.pave(U - 2.4, U + 1.9, V - 2.9, V + 2.9, 0.13);
  K.at(U + 0.5, V, -Math.PI / 2, 0.13);
  K.glass(U + 0.5, V, -Math.PI / 2, 0.13);
  ['#f2c14e', '#7fc4bc', '#eab8b0'].forEach((c, k) => {
    const x = -1.7 + k * 1.7;
    S.box(1.68, 1.3, 1.9, c, x, 0, 0);
    S.gable(2.3, 0.75, 1.8, ['#d8377a', '#2f6fa8', '#0f5a55'][k], x, 1.3, 0, Math.PI / 2);
    S.box(0.5, 0.9, 0.04, '#fbfdfc', x - 0.35, 0, 0.96);
    S.ball(0.05, '#c2452d', x - 0.2, 0.45, 0.99);
    K.G.box(0.5, 0.45, 0.04, '#9fc0c0', x + 0.36, 0.42, 0.955);
    S.box(0.58, 0.05, 0.08, '#fbfdfc', x + 0.36, 0.38, 0.97);
  });
  K.block(U - 0.45, U + 1.45, V - 2.55, V + 2.55, 2);
  K.sign('MẪU GIÁO', U - 0.52, 1.24, V, -Math.PI / 2, 1.5, 0.29, '#fbfdfc', '#c22a6a', 768, 146);
  for (const [v, c] of [
    [-1.9, '#c2452d'],
    [0.1, '#2f6fa8'],
    [1.9, '#3f9a78'],
  ]) {
    K.at(U - 1.5, V + v, -0.8, 0.13);
    S.cyl(0.04, 0.05, 0.2, '#6f7875', 0, 0.1, 0, 7);
    S.ball(0.2, c, 0, 0.34, 0, 0.7, 0.8, 1.3);
    S.ball(0.13, c, 0, 0.52, 0.2);
    for (const s of [-1, 1]) S.box(0.16, 0.03, 0.03, '#f2c14e', s * 0.12, 0.5, 0.08);
    K.post(U - 1.5, V + v, 0.24, 0.5);
  }
  K.at(U - 2.4, V, 0, 0.1);
  for (let k = 0; k < 19; k++) {
    if (Math.abs(k - 9) < 2) continue;
    S.box(0.05, 0.55, 0.12, ['#f2c14e', '#d8377a', '#2f8a7f', '#2f6fa8'][k % 4], 0, 0, -2.8 + k * 0.31);
  }
  K.block(U - 2.45, U - 2.35, V - 2.9, V - 0.6, 0.6);
  K.block(U - 2.45, U - 2.35, V + 0.6, V + 2.9, 0.6);
  K.light(U - 0.5, V, 0, 0.13);
  for (const v of [-1.7, 1.7]) L.ball(0.07, '#fff0c8', -0.06, 1.15, v);
}

/* Để yên: bãi cỏ sát sông, hoa dại, một chiếc ghế nhìn ra nước */
function yen(K) {
  const { S, T, rnd, pick } = K;
  for (let k = 0; k < 110; k++) {
    const u = U - 1.9 + rnd() * 3.6,
      v = V - 2.6 + rnd() * 5.2;
    K.at(u, v, rnd() * 6, 0.1, false);
    S.box(0.012, 0.18, 0.012, '#7dbb5b', 0, 0, 0, 0.1, 0, 0.1);
    if (k % 2) S.ball(0.04, pick(['#f2c14e', '#f0a9c4', '#fbfdfc', '#b9a0d8']), 0.01, 0.2, 0.01, 1, 0.8, 1, 0);
  }
  T.round(U - 1.2, V - 1.9, 1.3);
  K.flame(U - 0.9, V + 1.9, 0.95);
  K.bench(U + 0.7, V, Math.PI / 2);
}

export const moiLots = { trong, tramXa, mauGiao, yen };
