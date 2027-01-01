// Tiếng bước chân và tiếng xe đạp. Mỗi loại mặt đường kêu một kiểu, mỗi kiểu có vài bản hơi khác nhau để nghe không bị lặp.
import { mulberry } from '../sim/rng.js';
import { between, blank, echo, filter, grains, hiss, level, ring } from './wave.js';

/*
 * go     tiếng gót chạm đất: [tần số, ngân bao lâu, to cỡ nào]
 * tach   tiếng chạm gọn lúc đầu: [tần số, tắt trong bao lâu, to cỡ nào]
 * xoet   tiếng đế giày miết qua: [tần số, hẹp hay rộng, nổi lên, tắt dần, to cỡ nào]
 * hat    sỏi, cát, cỏ khô dưới chân: [mấy hạt, thấp nhất, cao nhất, ngân, rải trong bao lâu, to cỡ nào]
 * mui    mũi chân chạm theo sau, bằng mấy phần của gót
 * to     so với mặt gạch thì to hơn hay nhỏ hơn mấy decibel
 */
export const GROUND = {
  gach: {
    go: [
      [290, 0.011, 1],
      [610, 0.007, 0.55],
      [1150, 0.004, 0.34],
    ],
    tach: [2100, 0.005, 0.55],
    xoet: [2600, 0.9, 0.008, 0.02, 0.2],
    mui: 0.3,
    to: 0,
    doi: 1,
  },
  nhua: {
    go: [
      [225, 0.013, 1],
      [450, 0.008, 0.5],
    ],
    tach: [1400, 0.006, 0.5],
    xoet: [1500, 0.8, 0.004, 0.024, 0.5],
    hat: [12, 900, 3000, 0.0016, 0.05, 0.3],
    mui: 0.3,
    to: -1,
    doi: 0.6,
  },
  dat: {
    go: [
      [190, 0.018, 1],
      [355, 0.011, 0.45],
    ],
    tach: [800, 0.007, 0.35],
    xoet: [1050, 0.7, 0.007, 0.034, 0.6],
    hat: [22, 650, 2400, 0.0022, 0.085, 0.34],
    mui: 0.36,
    to: -1.5,
  },
  co: {
    go: [[180, 0.017, 0.55]],
    xoet: [1900, 0.7, 0.016, 0.042, 0.7],
    hat: [26, 1200, 3800, 0.0014, 0.12, 0.2],
    mui: 0.5,
    to: -3,
  },
  cat: {
    go: [[155, 0.02, 0.5]],
    xoet: [1500, 0.6, 0.02, 0.05, 0.8],
    hat: [50, 800, 3600, 0.0011, 0.14, 0.22],
    mui: 0.45,
    to: -2.5,
  },
  go: {
    go: [
      [172, 0.036, 0.7],
      [296, 0.032, 1],
      [485, 0.022, 0.62],
      [815, 0.013, 0.36],
      [1340, 0.007, 0.2],
    ],
    tach: [1700, 0.004, 0.5],
    xoet: [2000, 0.8, 0.008, 0.02, 0.12],
    mui: 0.34,
    to: 0.5,
    doi: 0.5,
  },
  soi: {
    go: [[200, 0.015, 0.5]],
    tach: [2200, 0.005, 0.4],
    xoet: [2000, 0.6, 0.006, 0.036, 0.45],
    hat: [34, 900, 4200, 0.0026, 0.11, 0.6],
    mui: 0.5,
    to: -1,
  },
};
export const KINDS = 5; // mỗi loại mặt đường có mấy bản

/* Một lần chân chạm đất ở giây thứ at, mạnh k */
function touch(a, at, G, k, bright, rnd) {
  const near = v => v * between(rnd, 0.94, 1.06);
  for (const [f, tau, amp] of G.go)
    ring(a, at, near(f) * bright, tau, amp * k * between(rnd, 0.8, 1.1), { from: f * 1.5, glide: 0.005 });
  if (G.tach) hiss(a, at, near(G.tach[0]) * bright, 0.9, 0.0004, G.tach[1], G.tach[2] * k, rnd);
  const [f, q, up, down, amp] = G.xoet;
  hiss(a, at + 0.003, near(f) * bright, q, up, down * between(rnd, 0.85, 1.2), amp * k * between(rnd, 0.8, 1.2), rnd, f * 0.8);
  if (G.hat) grains(a, at + 0.002, G.hat[4], Math.round(near(G.hat[0])), G.hat[1], G.hat[2], G.hat[3], G.hat[5] * k, rnd);
}

/* kind: loại mặt đường. run: đang chạy. n: bản thứ mấy */
export function footstep(kind, run, n) {
  const G = GROUND[kind],
    rnd = mulberry(Object.keys(GROUND).indexOf(kind) * 97 + n * 13 + (run ? 7 : 0) + 5),
    a = blank(run ? 0.2 : 0.26);
  touch(a, 0.002, G, 1, run ? 1.1 : 1, rnd);
  /* Đi thì gót chạm trước rồi tới mũi chân. Chạy thì cả bàn chân chạm một lượt */
  if (!run) touch(a, between(rnd, 0.074, 0.092), G, G.mui, 1.16, rnd);
  if (G.doi)
    echo(a, [
      [0.013, 0.2 * G.doi],
      [0.027, 0.13 * G.doi],
      [0.044, 0.08 * G.doi],
    ]);
  filter(a, 'high', 110);
  return level(a, -30 + G.to + (run ? 3.5 : 0));
}
