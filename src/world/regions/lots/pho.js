// Vườn cây sau trường ở Phố Cũ: thư viện, trạm xá, hoặc để yên.
import { clinic } from './shared.js';

const U = 17.4,
  V = -16.5;

function trong(K) {
  K.lot(U, V, 6.6, 3.6);
}

/* Thư viện: nhà vàng cửa xanh, hiên rộng, bên trong thấy kệ sách, trước sân có tủ sách cho mượn */
function thuVien(K) {
  const { S, G, L, rnd, pick } = K,
    wall = '#f0c65a',
    trim = '#f5efe2',
    shutter = '#2f8a7f';
  K.pave(U - 3.5, U + 3.5, V - 2, V + 2.4, 0.13);
  K.at(U, V - 0.5, 0, 0.13);
  K.glass(U, V - 0.5, 0, 0.13);
  S.box(5.8, 0.16, 3, '#cfc8b6', 0, 0, 0.25);
  S.box(5.4, 2.5, 1.9, wall, 0, 0.16, -0.2);
  S.box(5.5, 0.1, 2, trim, 0, 1.34, -0.2);
  S.box(5.5, 0.12, 2, trim, 0, 2.6, -0.2);
  S.gable(2.6, 0.85, 6, '#b4452e', 0, 2.7, -0.2, Math.PI / 2);
  S.box(5.8, 0.08, 1, trim, 0, 1.4, 1.2);
  for (let k = 0; k < 6; k++) S.cyl(0.06, 0.07, 1.24, trim, -2.7 + k * 1.08, 0.78, 1.58, 9);
  for (const y of [0.42, 1.62])
    for (const x of [-2, -1.05, 1.05, 2]) {
      G.box(0.52, 0.72, 0.04, '#cfe0da', x, y, 0.755);
      for (let q = 0; q < 6; q++)
        S.box(
          0.07,
          0.24 + (q % 3) * 0.05,
          0.03,
          pick(['#c2452d', '#2f6fa8', '#f2c14e', '#8c5a3c', '#4c8c5a']),
          x - 0.2 + q * 0.08,
          y + 0.04,
          0.775,
        );
      for (const s of [-1, 1]) S.box(0.2, 0.76, 0.05, shutter, x + s * 0.38, y - 0.02, 0.785);
      S.box(0.62, 0.05, 0.1, trim, x, y - 0.05, 0.79);
    }
  for (const s of [-0.24, 0.24]) S.box(0.44, 1.04, 0.05, '#7a4a2b', s, 0.16, 0.775);
  G.box(0.9, 0.6, 0.04, '#cfe0da', 0, 1.7, 0.755);
  K.block(U - 2.7, U + 2.7, V - 1.65, V + 0.25, 3);
  for (let k = 0; k < 6; k++) K.post(U - 2.7 + k * 1.08, V + 1.08, 0.08);
  K.floor(U - 2.9, U + 2.9, V - 1.75, V + 1.25, 0.29);
  K.cover(U - 2.9, U + 2.9, V - 0.2, V + 1.2, 1.5, 1.6);
  K.sign('THƯ VIỆN', U, 1.82, V + 1.21, 0, 1.9, 0.4, '#0f5a55', '#fff4d0', 768, 162);
  /* Tủ sách nhỏ cho mượn, không cần ghi tên */
  K.at(U + 2.8, V + 1.9, -0.4, 0.13);
  S.box(0.08, 0.62, 0.08, '#8a6a48', 0, 0, 0);
  S.box(0.5, 0.46, 0.3, '#c2452d', 0, 0.6, 0);
  S.gable(0.62, 0.18, 0.42, '#0f5a55', 0, 1.06, 0);
  for (let q = 0; q < 6; q++)
    S.box(0.055, 0.24 + rnd() * 0.08, 0.04, pick(['#f2c14e', '#2f6fa8', '#fbfdfc', '#4c8c5a']), -0.17 + q * 0.068, 0.66, 0.15);
  K.post(U + 2.8, V + 1.9, 0.18, 1);
  K.bench(U - 2.4, V + 2, 0);
  K.T.round(U - 3.9, V + 1.6, 1.1);
  K.light(U, V - 0.5, 0, 0.13);
  for (const x of [-2.16, 0, 2.16]) L.ball(0.07, '#fff0c8', x, 1.28, 1.2);
}

const tramXa = K => clinic(K, U, V, 0);

/* Để yên: vườn cây có võng, ghế đá và cái xích đu bằng vỏ xe */
function yen(K) {
  const { S, rnd, pick } = K;
  K.bench(U - 0.4, V + 1.4, 0);
  K.bench(U + 2.2, V + 0.4, -Math.PI / 2);
  for (let k = 0; k < 60; k++) {
    const u = U - 3.2 + rnd() * 6.4,
      v = V - 1.8 + rnd() * 3.2;
    K.at(u, v, rnd() * 6, 0.1, false);
    S.box(0.012, 0.14, 0.012, '#7dbb5b', 0, 0, 0, 0.1, 0, 0.1);
    if (k % 2) S.ball(0.036, pick(['#f2c14e', '#f0a9c4', '#fbfdfc', '#b9a0d8']), 0.01, 0.16, 0.01, 1, 0.8, 1, 0);
  }
  /* Xích đu vỏ xe treo trên cành ngang */
  K.at(U - 1.9, V - 0.4);
  for (const x of [-0.62, 0.62]) S.cyl(0.05, 0.06, 1.7, '#8a6a48', x, 0.85, 0, 7);
  S.cyl(0.04, 0.04, 1.4, '#8a6a48', 0, 1.66, 0, 7, 0, Math.PI / 2);
  for (const x of [-0.1, 0.1]) S.box(0.015, 1, 0.015, '#d9c8a0', x, 0.66, 0);
  S.cyl(0.24, 0.24, 0.12, '#24302f', 0, 0.44, 0, 14);
  S.cyl(0.12, 0.12, 0.13, '#8a6a48', 0, 0.44, 0, 12);
  for (const x of [-0.62, 0.62]) K.post(U - 1.9 + x, V - 0.4, 0.07);
}

export const phoLots = { trong, thuVien, tramXa, yen };
