// Bãi đất sau Xóm Chài: xưởng đóng thuyền, bè cá, hoặc để yên.
const U = -14.4,
  V = 8.6;

const trong = K => K.lot(U, V, 6.4, 4);

/* Nhà xưởng mái tôn, chiếc thuyền đang đóng dở */
function xuongThuyen(K) {
  const { S } = K;
  K.at(U, V);
  S.box(6.6, 0.02, 4.4, '#d9c696', 0, 0, 0);
  for (const a of [-3, 0, 3])
    for (const b of [-1.9, 1.9]) {
      S.cyl(0.06, 0.08, 2.5, '#6b4a33', a, 1.25, b, 7);
      K.post(U + a, V + b, 0.09);
    }
  for (const s of [-1, 1]) {
    S.box(6.9, 0.06, 2.5, '#6f93a0', 0, 2.72, s * 1.12, s * 0.3);
    for (let k = 0; k < 12; k++) S.box(0.04, 0.03, 2.5, '#dfe6e4', -3.3 + k * 0.6, 2.77, s * 1.12, s * 0.3);
  }
  K.cover(U - 3.5, U + 3.5, V - 2.4, V + 2.4, 2.3, 3.2);
  K.boat(U, V, Math.PI / 2, { s: 1.9, son: '#a8683f', y: 0.42 });
  for (const a of [-1.3, 0, 1.3]) {
    K.at(U + a, V);
    S.box(0.16, 0.34, 1.3, '#8a6a48', 0, 0, 0);
  }
  K.block(U - 2.3, U + 2.3, V - 0.7, V + 0.7, 0.9);
  for (let k = 0; k < 9; k++) {
    K.at(U - 2.4 + (k % 3) * 0.1, V + 2.6 + Math.floor(k / 3) * 0.02, 0.1);
    S.box(2.2, 0.06, 0.16, k % 2 ? '#c9a06a' : '#b98a5c', 0, 0.07 * Math.floor(k / 3), (k % 3) * 0.2);
  }
  K.block(U - 3.4, U - 1.2, V + 2.5, V + 3.1, 0.3);
}

/* Bè cá: phao, lồng lưới, nhà bè nhỏ kéo lên bãi để sửa trước khi thả */
function beCa(K) {
  const { S, rnd, pick } = K,
    raft = (u, v, a) => {
      K.at(u, v, a, 0.12, false);
      for (const s of [-1, 1]) {
        S.box(3, 0.1, 0.3, '#a5815c', 0, 0.24, s * 1.05);
        S.box(0.3, 0.1, 2.4, '#a5815c', s * 1.35, 0.24, 0);
      }
      S.box(0.24, 0.1, 2.2, '#a5815c', 0, 0.24, 0);
      for (let k = 0; k < 8; k++)
        S.cyl(
          0.2,
          0.2,
          0.55,
          k % 2 ? '#2f6fa8' : '#e0a93a',
          -1.3 + (k % 4) * 0.87,
          0.12,
          k < 4 ? -1.05 : 1.05,
          10,
          0,
          Math.PI / 2,
        );
      for (let k = 0; k < 9; k++) S.box(0.02, 0.02, 2.1, '#4f8f96', -1.2 + k * 0.3, 0.3, 0);
      for (let k = 0; k < 7; k++) S.box(2.6, 0.02, 0.02, '#4f8f96', 0, 0.3, -0.95 + k * 0.31);
      K.post(u, v, 1.35, 0.5);
    };
  K.at(U, V);
  S.box(7.2, 0.02, 5, '#d9c696', 0, 0, 0);
  raft(U - 1.9, V - 0.9, 0.1);
  raft(U + 1.9, V + 0.7, -0.15);
  K.at(U + 1.9, V - 1.9, 0.1);
  S.box(1.7, 0.08, 1.2, '#a5784c', 0, 0.2, 0);
  S.box(1.3, 0.9, 0.9, '#7fc4bc', 0, 0.28, 0);
  S.box(1.6, 0.06, 1.2, '#6f93a0', 0, 1.2, 0, 0.12);
  S.box(0.36, 0.66, 0.03, '#7a4a2b', -0.2, 0.28, 0.46);
  K.block(U + 1.1, U + 2.7, V - 2.5, V - 1.4, 1.3);
  for (let k = 0; k < 12; k++) {
    K.at(U - 2.8 + rnd() * 1.6, V + 1.6 + rnd() * 0.8, rnd() * 6);
    S.ball(0.15, pick(['#e8743b', '#f2c14e', '#fbfdfc']), 0, 0.14, 0);
  }
}

/* Để yên: rau muống biển bò kín cát, dừa, võng */
function yen(K) {
  const { S, T, rnd, pick } = K;
  for (let k = 0; k < 90; k++) {
    K.at(U - 3 + rnd() * 6, V - 1.9 + rnd() * 3.8, rnd() * 6, 0.1, false);
    S.ball(0.12, pick(['#5d9c55', '#6fae62', '#4c8c5a']), 0, 0.02, 0, 1.2, 0.35, 1, 0);
    if (k % 4 === 0) S.ball(0.05, '#c48ad0', 0.04, 0.09, 0, 1, 0.8, 1, 0);
  }
  T.palm(U - 1.1, V, 1.5);
  T.palm(U + 1.1, V + 0.1, 1.45);
  T.palm(U + 2.6, V - 1.5, 1.6);
  /* Võng mắc giữa hai cây dừa */
  for (let k = 0; k < 11; k++) {
    const t = k / 10;
    K.at(U - 1 + t * 2, V + 0.05, 0, 0.1, false);
    S.box(
      0.22,
      0.02,
      0.36 * Math.sin(Math.PI * Math.max(0.08, Math.min(0.92, t))),
      k % 2 ? '#c2452d' : '#f2c14e',
      0,
      0.62 - Math.sin(Math.PI * t) * 0.36,
      0,
    );
  }
  K.block(U - 0.6, U + 0.6, V - 0.2, V + 0.3, 0.4);
}

export const bienLots = { trong, xuongThuyen, beCa, yen };
