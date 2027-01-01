// Xóm Mới: đất đã chia lô, sân chơi, bờ sông. Nhà mọc dần khi có người dọn tới.
import { along, offset, square, E } from './kit/shapes.js';
import { PLOTS } from './plots.js';
import { banksOf } from './song.js';

export function buildMoi(K) {
  const { S, T, rnd } = K,
    [west, east] = banksOf(K);
  K.sea();
  K.land([[-E, -E], ...west, [-E, E]]);
  K.land([[E, -E], ...east.map(p => [Math.min(p[0], E - 0.4), p[1]]), [E, E]], '#a9c587');
  K.wet([...west, ...east.map(p => [Math.min(p[0], E - 0.4), p[1]]).reverse()], 'song');
  K.skirt(west, offset(west, 1.1), 0.1, -0.24, '#c8b582');
  K.road('x', -E, 8);
  K.road('z', -E, E);
  for (const s of [-1.35, 1.35]) {
    K.zebra(s, 0, 'x');
    K.zebra(0, s, 'z');
  }
  along(offset(west, 0.8), 1.7, (u, v) => {
    if (rnd() < 0.55) K.reed(u, v, 12, -0.2, 0.7);
  });
  along(east, 1.3, (u, v) => {
    if (u < 20.6) K.nipa(u + 0.4, v, 0.8 + rnd() * 0.4, -0.05);
  });
  for (const [u, v] of [
    [14.6, -14],
    [13, 2],
    [12, 12],
  ])
    K.weed(u, v, 10);
  for (const p of PLOTS) foundation(K, p);
  for (const [u, v] of [
    [-9, -7],
    [-14, 7.4],
    [6.6, 6.4],
  ]) {
    /* Đống cát, chồng gạch */
    K.at(u, v);
    S.cone(0.9, 0.6, '#d9c48c', 0, 0.3, 0, 12);
    for (let k = 0; k < 18; k++)
      S.box(0.24, 0.1, 0.12, '#b4583c', 1.4 + (k % 3) * 0.26, Math.floor(k / 6) * 0.1, (Math.floor(k / 3) % 2) * 0.14);
    K.post(u, v, 0.8, 0.6);
    K.block(u + 1.25, u + 2.1, v - 0.1, v + 0.25, 0.4);
  }
  playground(K);
  for (let k = 0; k < 16; k++) T.round(-20.4 + rnd() * 14, -20 + rnd() * 11, 0.8 + rnd() * 0.7);
  for (const [u, v] of [
    [8.6, -6],
    [9.6, -12],
    [10.6, -17],
    [7.6, 5],
    [7, 11],
    [6.8, 17],
  ])
    T.palm(u, v, 1.2 + rnd() * 0.3);
  for (const v of [-16, -8, 8, 16]) K.lamp(1.4, v, -1, 0);
  for (const u of [-16, -8, 5]) K.lamp(u, 1.4, 0, -1);
}

/* Nền xi măng và bốn cây cọc */
function foundation(K, { u, v, axis }) {
  const { S } = K,
    [w, d] = axis === 'x' ? [1.85, 2.7] : [2.7, 1.85];
  K.at(u, v);
  S.box(w, 0.05, d, '#cfc8b6', 0, 0, 0);
  K.soil(square(u, v, w, d), 'nhua');
  S.box(w - 0.3, 0.03, d - 0.3, '#bdb5a2', 0, 0.04, 0);
  for (const a of [-1, 1]) for (const b of [-1, 1]) S.box(0.07, 0.5, 0.07, '#c2452d', a * (w / 2 - 0.15), 0, b * (d / 2 - 0.15));
}

/* Cầu trượt, xích đu */
function playground(K) {
  const { S, T } = K;
  K.pave(-19.6, -8.4, 9, 19.4, 0.13);
  for (const [u, v] of [
    [-18.6, 10],
    [-18.6, 18.4],
    [-9.4, 10],
    [-9.4, 18.4],
    [-14, 19],
  ])
    T.round(u, v, 1.15);
  K.at(-15.6, 13.4);
  S.box(0.7, 1.1, 0.7, '#2f8a7f', 0, 0, 0);
  S.box(0.6, 0.05, 1.9, '#f2c14e', 0, 0.62, 1.2, 0.5);
  S.gable(0.9, 0.4, 0.9, '#d8377a', 0, 1.5, 0);
  for (const a of [-0.3, 0.3]) for (const b of [-0.3, 0.3]) S.box(0.05, 0.5, 0.05, '#fbfdfc', a, 1.05, b);
  K.block(-15.95, -15.25, 13.05, 15.4, 0.9);
  K.at(-11.6, 13.6);
  for (const a of [-1.1, 1.1]) {
    S.box(0.06, 1.3, 0.06, '#c2452d', a, 0, -0.3, 0.22);
    S.box(0.06, 1.3, 0.06, '#c2452d', a, 0, 0.3, -0.22);
    K.post(-11.6 + a, 13.6, 0.2);
  }
  S.box(2.3, 0.06, 0.06, '#c2452d', 0, 1.25, 0);
  for (const a of [-0.5, 0.5]) {
    for (const q of [-0.14, 0.14]) S.box(0.015, 0.85, 0.015, '#4b5654', a + q, 0.4, 0);
    S.box(0.34, 0.04, 0.2, '#2f6fa8', a, 0.38, 0);
  }
  for (const [u, v, a] of [
    [-14, 10.4, 0],
    [-18, 14.4, Math.PI / 2],
    [-10, 16.4, -Math.PI / 2],
  ])
    K.bench(u, v, a);
}

/* Một căn nhà mới trên nền số k */
export function buildHome(K, k) {
  const { u, v, axis, front, ry } = PLOTS[k],
    m = axis === 'x' ? u : v;
  K.row(axis, m - 0.94, m + 0.94, 1, front, ry, [1, 2, 2, 3, 3]);
}
