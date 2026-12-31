// Dọc đường gạch ở Làng Gốm: phiên chợ gốm, lớp dạy nghề, hoặc để yên.
import { JAR } from '../kit/shapes.js';

const U = 10.2,
  V = 1.95;
const GLAZE = ['#2f6fa8', '#e8ecea', '#8c4a2c', '#5f9c8a'];

const trong = K => K.lot(U, V, 15, 1.5);

/* Sáu sạp bạt sọc bày gốm men */
function phienCho(K) {
  const { S, pick } = K,
    out = [];
  for (let k = 0; k < 6; k++) {
    const u = 3.6 + k * 2.6;
    K.at(u, V, Math.PI);
    S.box(1.7, 0.4, 0.7, '#a5815c', 0, 0, 0);
    for (const a of [-0.9, 0.9]) S.box(0.05, 1.5, 0.05, '#8a6a48', a, 0, 0.3);
    for (let q = 0; q < 10; q++)
      S.box(0.2, 0.025, 1.2, q % 2 ? ['#c2452d', '#2f8a7f', '#e0a93a'][k % 3] : '#f5efe2', -0.9 + q * 0.2, 1.5, 0.05, 0.14);
    for (let q = 0; q < 6; q++)
      out.push({ u: u - 0.62 + (q % 3) * 0.6, v: V - 0.13 + (q > 2 ? 0.24 : 0), y: 0.52, s: 0.6, c: pick(GLAZE) });
    K.block(u - 0.86, u + 0.86, V - 0.36, V + 0.36, 0.5);
    K.cover(u - 1, u + 1, V - 0.7, V + 0.6, 1.55, 1.75);
  }
  K.many(JAR, out);
}

/* Lớp dạy nghề: mái tranh dài, sáu bàn xoay, kệ gốm học trò */
function lopNghe(K) {
  const { S, pick } = K,
    out = [];
  K.at(U, V + 0.1);
  S.box(11, 0.08, 1.9, '#cfc8b6', 0, 0, 0);
  K.floor(U - 5.5, U + 5.5, V - 0.85, V + 1.05, 0.18);
  for (let k = 0; k < 6; k++)
    for (const b of [-0.85, 0.85]) {
      S.cyl(0.05, 0.06, 1.6, '#8a6a48', -5.2 + k * 2.08, 0.85, b, 7);
      K.post(U - 5.2 + k * 2.08, V + 0.1 + b, 0.06);
    }
  S.gable(2.6, 0.8, 11.6, '#c9a95c', 0, 1.6, 0, Math.PI / 2);
  S.gable(1.8, 0.6, 11.7, '#b8964c', 0, 1.9, 0, Math.PI / 2);
  K.cover(U - 5.8, U + 5.8, V - 1.2, V + 1.4, 1.62, 2.5);
  for (let k = 0; k < 6; k++) {
    const u = U - 4.3 + k * 1.72;
    K.at(u, V - 0.1, 0, 0.18);
    S.cyl(0.2, 0.24, 0.34, '#8a6a48', 0, 0.17, 0, 10);
    S.cyl(0.3, 0.3, 0.05, '#cfc9b8', 0, 0.36, 0, 16);
    S.box(0.22, 0.2, 0.22, '#2f6f68', 0, 0, 0.5);
    out.push({ u, v: V - 0.1, y: 0.56, s: 0.55 + (k % 3) * 0.14, c: '#a0785a' });
    K.post(u, V - 0.1, 0.3, 0.4);
  }
  K.at(U, V + 0.95, 0, 0.18);
  for (const y of [0.3, 0.7]) S.box(9.8, 0.04, 0.26, '#a5815c', 0, y, 0);
  for (let k = 0; k < 40; k++)
    out.push({ u: U - 4.7 + (k % 20) * 0.49, v: V + 0.95, y: k < 20 ? 0.52 : 0.92, s: 0.42 + (k % 4) * 0.06, c: pick(GLAZE) });
  K.block(U - 4.9, U + 4.9, V + 0.8, V + 1.1, 1);
  K.many(JAR, out);
  K.sign('LỚP DẠY LÀM GỐM', U, 1.4, V - 1.14, Math.PI, 3.4, 0.42, '#8c3b26', '#fff4d0', 1024, 126);
}

/* Để yên: hàng cau, chum nước mưa, ghế gỗ cho người đi đường */
function yen(K) {
  const { S, rnd } = K,
    out = [];
  for (let k = 0; k < 6; k++) {
    const u = 3.4 + k * 2.7;
    K.at(u, V + 0.2, 0);
    const h = 2.7 + rnd() * 0.5;
    S.cyl(0.05, 0.065, h, '#a39c8a', 0, h / 2, 0, 7);
    for (let q = 0; q < 8; q++) {
      const a = (q / 8) * 6.283;
      S.box(0.06, 0.02, 0.8, q % 2 ? '#4f9358' : '#5da562', Math.sin(a) * 0.36, h - 0.04, Math.cos(a) * 0.36, 0.45, a, 0);
    }
    K.post(u, V + 0.2, 0.08);
    if (k < 5) out.push({ u: u + 1.35, v: V + 0.35, s: 1.9, c: ['#8c4a2c', '#a5583a'][k % 2] });
  }
  K.many(JAR, out);
  for (const o of out) K.post(o.u, o.v, 0.32, 0.6);
  K.bench(6.1, V - 0.25, Math.PI);
  K.bench(14.2, V - 0.25, Math.PI);
}

export const gomLots = { trong, phienCho, lopNghe, yen };
