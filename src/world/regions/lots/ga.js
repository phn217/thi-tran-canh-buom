// Kho hàng bỏ không ở Ga Cũ: chợ đêm, sân khấu của Việt, hoặc để yên.
const U = -15.8,
  V = -9.6;

/* Cái kho cũ mái ngói sập xệ */
function shed(K, wall = '#b9a184', tiles = '#9a6a4c') {
  const { S } = K;
  K.at(U, V);
  S.box(5.2, 1.7, 6.4, wall, 0, 0, 0);
  S.box(5.22, 0.3, 6.42, '#8c7a64', 0, 0, 0);
  S.gable(5.9, 1.05, 7, tiles, 0, 1.7, 0);
  for (let k = 0; k < 18; k++)
    for (const s of [-1, 1])
      S.box(3.1, 0.03, 0.05, k % 4 ? '#8a5a40' : '#b98a68', s * 1.46, 2.22, -3.4 + k * 0.4, 0, 0, -s * 0.345);
  S.box(0.06, 1.3, 1.7, '#5b4a3c', 2.62, 0, 0);
  for (const z of [-2.2, 2.2]) S.box(0.05, 0.5, 0.8, '#3a4644', 2.62, 0.8, z);
  K.block(U - 2.6, U + 2.6, V - 3.2, V + 3.2, 2.4);
}

function trong(K) {
  K.lot(U, V + 1.2, 7.6, 10.4);
  shed(K);
}

function choDem(K) {
  const { S, L, pick } = K,
    cloth = ['#c2452d', '#e6b63c', '#2f6fa8', '#3f9a78', '#d8377a', '#d9663a'];
  K.pave(-19.8, -11.6, -14.2, -3.2, 0.13);
  K.at(U, -9);
  for (const a of [-3.9, 3.9])
    for (const b of [-5, 0, 5]) {
      S.cyl(0.05, 0.06, 2.6, '#2f4a48', a, 1.3, b, 7);
      K.post(U + a, -9 + b, 0.06);
    }
  for (let r = 0; r < 3; r++)
    for (let k = 0; k < 6; k++) {
      const u = -18.6 + r * 2.8,
        v = -13.1 + k * 1.72,
        c = cloth[(r * 2 + k) % 6];
      K.at(u, v, 0, 0.13);
      S.box(1.1, 0.42, 0.62, '#a5815c', 0, 0, 0);
      for (const a of [-0.62, 0.62]) S.box(0.04, 1.4, 0.04, '#6f7875', a, 0, 0.3);
      for (let q = 0; q < 8; q++) S.box(0.18, 0.025, 1.16, q % 2 ? c : '#f5efe2', -0.63 + q * 0.18, 1.42, 0, 0.14);
      for (let q = 0; q < 5; q++)
        S.ball(0.075, pick(['#d94f3a', '#f0a830', '#5fa650', '#e9d070']), -0.42 + q * 0.2, 0.48, 0, 1, 1, 1, 0);
      K.light(u, v, 0, 0.13);
      L.ball(0.08, '#ffe3a3', 0, 1.24, 0.45);
      K.block(u - 0.56, u + 0.56, v - 0.32, v + 0.32, 0.5);
      K.cover(u - 0.72, u + 0.72, v - 0.6, v + 0.6, 1.45, 1.7);
    }
  for (let k = 0; k < 60; k++) {
    const t = Math.floor(k / 3) / 19;
    K.light(-19.7 + t * 7.8, -14 + (k % 3) * 5, 0, 2.62 - Math.sin(t * Math.PI) * 0.4);
    L.ball(0.055, ['#ffd98a', '#ff9f6e', '#fff0c8'][k % 3], 0, 0, 0, 1, 1, 1, 0);
  }
  for (const u of [-17.2, -14.4]) for (const v of [-12.2, -8.8, -5.3]) K.glow(u, v);
  K.at(-11.7, -8.6);
  for (const o of [-1.5, 1.5]) {
    S.box(0.16, 2.5, 0.16, '#8c2f1d', 0, 0, o);
    K.post(-11.7, -8.6 + o, 0.1);
  }
  K.board('CHỢ ĐÊM', -11.7, 2.3, -8.6, Math.PI / 2, 2.9, 0.66, '#b02560');
}

/* Sân khấu ngoài trời dựng trước cái kho sơn lại, khán giả ngồi ghế nhựa */
function sanKhau(K) {
  const { S, L } = K;
  K.pave(-19.8, -11.6, -14.2, -3.2, 0.13);
  K.at(-18.2, V, Math.PI / 2, 0.13);
  S.box(7.4, 0.42, 2.8, '#8a5a40', 0, 0, 0);
  for (let k = 0; k < 18; k++) S.box(0.38, 0.02, 2.8, k % 2 ? '#a5674a' : '#b57352', -3.5 + k * 0.412, 0.42, 0);
  S.box(7.6, 2.6, 0.12, '#0b4541', 0, 0.4, -1.35);
  for (const s of [-1, 1]) {
    S.box(0.14, 3, 0.14, '#24302f', s * 3.7, 0, 1.2);
    S.box(0.14, 3, 0.14, '#24302f', s * 3.7, 0, -1.3);
    S.box(0.14, 0.14, 2.6, '#24302f', s * 3.7, 2.95, 0);
    for (let k = 0; k < 6; k++) S.box(0.22, 2.4, 0.1, k % 2 ? '#b02560' : '#d8377a', s * (3.5 - k * 0.2), 0.45, -1.15 + k * 0.03);
    S.box(0.5, 0.8, 0.4, '#24302f', s * 3.05, 0.44, 0.9);
    S.cyl(0.15, 0.15, 0.03, '#6f7875', s * 3.05, 0.95, 1.12, 12, Math.PI / 2);
    S.cyl(0.11, 0.11, 0.03, '#6f7875', s * 3.05, 0.62, 1.12, 12, Math.PI / 2);
  }
  S.box(7.6, 0.14, 0.14, '#24302f', 0, 2.95, 1.2);
  S.cyl(0.02, 0.02, 0.62, '#aab6b8', 0, 0.75, 0.6, 6);
  S.ball(0.05, '#24302f', 0, 1.08, 0.6);
  K.light(-18.2, V, Math.PI / 2, 0.13);
  for (let k = 0; k < 9; k++) L.ball(0.08, ['#ffd98a', '#ff9fc4', '#9fe0d6'][k % 3], -3.2 + k * 0.8, 2.86, 1.24, 1, 1, 1, 1);
  K.sign('SÂN KHẤU CÁNH BƯỚM', -16.9, 3.35, V, Math.PI / 2, 5.4, 0.62, '#d8377a', '#fff4d0', 1024, 118);
  for (const v of [-2.4, 0, 2.4]) K.glow(-17.4, V + v);
  K.block(-19.7, -16.8, V - 3.8, V + 3.8, 0.6);
  for (let r = 0; r < 4; r++)
    for (let k = 0; k < 8; k++) {
      if (k === 4) continue;
      const u = -15.6 + r * 0.95,
        v = V - 3 + k * 0.78;
      K.at(u, v, 0, 0.13);
      S.box(0.24, 0.03, 0.24, ['#c2452d', '#2f6fa8'][(r + k) % 2], 0, 0.2, 0);
      for (const a of [-0.09, 0.09]) for (const b of [-0.09, 0.09]) S.box(0.03, 0.2, 0.03, '#8a9896', a, 0, b);
      S.box(0.03, 0.24, 0.24, ['#c2452d', '#2f6fa8'][(r + k) % 2], 0.12, 0.2, 0);
      K.post(u, v, 0.12, 0.4);
    }
}

/* Để yên: kho được quét vôi lại, dây leo phủ kín tường, mèo hoang có chỗ ngủ */
function yen(K) {
  const { S, T, rnd, pick } = K;
  shed(K, '#d9c9a8', '#a8533a');
  for (let k = 0; k < 90; k++) {
    const s = k % 2 ? 1 : -1,
      z = V - 3.1 + rnd() * 6.2,
      y = 0.2 + rnd() * 1.4;
    K.at(U + s * 2.64, z, 0, 0.1, false);
    S.ball(0.1 + rnd() * 0.09, pick(['#4c8c5a', '#5d9c55', '#6aa35c', '#3f7a55']), 0, y, 0, 0.4, 1, 1.2, 0);
    if (k % 5 === 0) S.ball(0.05, '#d8377a', s * 0.05, y + 0.06, 0.05, 1, 1, 1, 0);
  }
  T.round(-19.4, -4.6, 1.2);
  T.round(-12.4, -13.4, 1.1);
  K.bench(-12.2, -8.4, Math.PI / 2);
  K.bench(-12.2, -10.8, Math.PI / 2);
}

export const gaLots = { trong, choDem, sanKhau, yen };
