// Bên hồ nước nóng ở Rừng Tre: nhà tắm suối khoáng, vườn thuốc nam, hoặc để yên.
import { curvedRoof } from '../kit/shapes.js';

const U = -15,
  V = 3.9;

const trong = K => K.lot(U, V, 5, 1.8);

function suoiKhoang(K) {
  const { S, L } = K;
  K.at(U, 4.3);
  S.box(5, 0.16, 1.5, '#a5815c', 0, 0, 0);
  for (const a of [-2.3, -0.8, 0.8, 2.3])
    for (const b of [-0.6, 0.6]) {
      S.cyl(0.05, 0.06, 1.5, '#8c2f1d', a, 0.85, b, 7);
      K.post(U + a, 4.3 + b, 0.06);
    }
  S.add(curvedRoof(6, 2.2, 0.6, 0.28), '#a8402b', 0, 1.56, 0);
  S.box(4.6, 0.8, 0.05, '#c9a95c', 0, 0.16, -0.6);
  K.block(U - 2.3, U + 2.3, 3.65, 3.75, 0.9);
  K.floor(U - 2.5, U + 2.5, 3.55, 5.05, 0.26, 'go');
  K.cover(U - 2.9, U + 2.9, 3.2, 5.4, 1.6, 2.2);
  K.sign('SUỐI KHOÁNG', U, 1.36, 5.03, 0, 2.4, 0.42, '#0f5a55', '#fff4d0', 768, 136);
  for (const a of [-1.6, 0, 1.6]) {
    K.light(U + a, 5);
    L.ball(0.1, '#ffb35c', 0, 1.05, 0, 1, 1.2, 1);
  }
}

/* Vườn thuốc: các ô cây có bảng tên, chòi phơi lá */
function vuonThuoc(K) {
  const { S, rnd, pick } = K,
    kinds = [
      ['#6aa35c', '#b9a0d8'],
      ['#4c8c5a', '#fbfdfc'],
      ['#8fbf4d', '#f2c14e'],
      ['#5d9c55', '#d8377a'],
      ['#7dbb5b', '#e8743b'],
      ['#3f7a55', '#f5efe2'],
    ];
  K.patch(
    [
      [U - 3.1, V - 1.6],
      [U + 3.1, V - 1.6],
      [U + 3.1, V + 1.1],
      [U - 3.1, V + 1.1],
    ],
    '#cdb98d',
  );
  kinds.forEach(([leaf, bloom], k) => {
    const u = U - 2.3 + (k % 3) * 1.65,
      v = V - 0.9 + Math.floor(k / 3) * 1.3;
    K.at(u, v);
    S.box(1.35, 0.12, 0.85, '#8a6a48', 0, 0, 0);
    for (let q = 0; q < 14; q++) {
      const x = -0.55 + (q % 5) * 0.27 + rnd() * 0.06,
        z = -0.26 + Math.floor(q / 5) * 0.26;
      S.ball(0.1 + rnd() * 0.05, leaf, x, 0.2, z, 1, 1.1, 1, 0);
      if (q % 2) S.ball(0.032, bloom, x + 0.04, 0.32, z, 1, 1, 1, 0);
    }
    S.box(0.02, 0.4, 0.02, '#8a6a48', 0.6, 0, 0.5);
    S.box(0.26, 0.14, 0.02, '#fbfdfc', 0.6, 0.36, 0.5);
    K.block(u - 0.68, u + 0.68, v - 0.43, v + 0.43, 0.3);
  });
  K.at(U + 3.1, V - 0.2);
  for (const a of [-0.45, 0.45]) for (const b of [-0.6, 0.6]) S.cyl(0.035, 0.04, 1.3, '#8a6a48', a, 0.65, b, 6);
  S.gable(1.3, 0.45, 1.6, '#c9a95c', 0, 1.3, 0);
  for (let k = 0; k < 3; k++) {
    S.cyl(0.36, 0.36, 0.04, '#c9a26e', 0, 0.4 + k * 0.32, 0, 12);
    S.cyl(0.31, 0.31, 0.02, pick(['#6f8f4a', '#b9a24a', '#7f9c55']), 0, 0.43 + k * 0.32, 0, 12);
  }
  K.block(U + 2.65, U + 3.55, V - 0.8, V + 0.4, 0.9);
}

/* Để yên: đá, dương xỉ, cái gáo dừa cho ai ghé rửa mặt */
function yen(K) {
  const { S, rnd, pick } = K;
  for (let k = 0; k < 26; k++) {
    const u = U - 3.2 + rnd() * 6.4,
      v = V - 1.6 + rnd() * 2.4;
    if (Math.abs(u - U) < 0.7) continue;
    K.at(u, v, rnd() * 6);
    for (let q = 0; q < 7; q++)
      S.box(0.05, 0.02, 0.42, pick(['#4f8d49', '#6fae5a', '#5f9c4f']), 0, 0.12, 0, -0.5, (q / 7) * 6.28, 0);
  }
  for (const [u, v, s] of [
    [U - 2.4, V + 0.4, 0.5],
    [U + 2.6, V, 0.6],
    [U + 1.6, V - 1.2, 0.4],
  ]) {
    K.at(u, v, rnd() * 6);
    S.ball(s, pick(['#a39c8a', '#b5ae9c']), 0, 0.12, 0, 1.2, 0.6, 1, 1);
    K.post(u, v, s, 0.4);
  }
  K.bench(U, V + 0.3, 0);
}

export const treLots = { trong, suoiKhoang, vuonThuoc, yen };
