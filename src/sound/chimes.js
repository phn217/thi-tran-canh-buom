// Tiếng bấm nút, trò nhỏ, tiền bạc, loa phường. Nhạc cụ chính là đàn t'rưng: ống tre, gõ vào kêu trong và tắt nhanh.
import { mulberry } from '../sim/rng.js';
import { blank, echo, filter, grains, hiss, level, ring } from './wave.js';

export const hz = n => 261.63 * 2 ** (n / 12); // số nửa cung tính từ nốt Đô giữa
const FIVE = [7, 9, 12, 14, 17, 19, 21, 24]; // năm cung: Đô Rê Fa Sol La, cứ thế lên cao dần
const ROOM = [
  [0.031, 0.16],
  [0.053, 0.11],
  [0.089, 0.07],
];

/* Một ống tre, nốt n, gõ ở giây thứ at, mạnh k. soft: gõ bằng dùi bọc vải */
function bamboo(a, at, n, k, rnd, soft = false) {
  const f = hz(n);
  ring(a, at, f, soft ? 0.19 : 0.13, k, { rise: soft ? 0.006 : 0.0016 });
  ring(a, at, f * 2.01, 0.05, k * 0.14);
  if (soft) return;
  ring(a, at, f * 3.93, 0.02, k * 0.18);
  ring(a, at, f * 6.6, 0.008, k * 0.08);
  hiss(a, at, Math.min(f * 3.2, 3600), 1, 0.0005, 0.004, k * 0.24, rnd);
}
/* notes: [giây, nốt, mạnh] */
const tune = (sec, notes, soft) => rnd => {
  const a = blank(sec);
  for (const [at, n, k = 1] of notes) bamboo(a, at, n, k, rnd, soft);
  return echo(a, ROOM);
};
function drum(a, at, k, rnd) {
  ring(a, at, 118, 0.11, k, { from: 190, glide: 0.02 });
  ring(a, at, 236, 0.06, k * 0.5, { from: 320, glide: 0.014 });
  ring(a, at, 395, 0.035, k * 0.3);
  hiss(a, at, 900, 0.7, 0.0005, 0.012, k * 0.35, rnd);
}
const paper = (sec, strokes) => rnd => {
  const a = blank(sec);
  for (const [at, f, to, up, down, k] of strokes) {
    hiss(a, at, f, 0.8, up, down, k, rnd, to);
    grains(a, at, up + down * 2, 12, 1500, 4200, 0.0009, k * 0.5, rnd, 1);
  }
  return a;
};
const coin = (a, at, f, k) => {
  for (const [r, tau, amp] of [
    [1, 0.075, 1],
    [1.51, 0.055, 0.6],
    [2.24, 0.03, 0.4],
    [2.9, 0.018, 0.22],
  ])
    ring(a, at, f * r, tau, k * amp);
};

/* Mỗi tiếng: [to mấy decibel, hàm vẽ ra dãy số]. Hàm nhận (bộ xúc xắc, số k) */
const KIT = {
  /* Bấm nút, chọn câu trả lời */
  nut: [
    -35,
    rnd => {
      const a = blank(0.07);
      ring(a, 0, 870, 0.007, 1);
      ring(a, 0, 1740, 0.004, 0.45);
      return hiss(a, 0, 2400, 0.9, 0.0004, 0.002, 0.4, rnd);
    },
  ],
  chon: [
    -31,
    tune(0.5, [
      [0, 14, 0.8],
      [0.055, 19],
    ]),
  ],
  /* Tờ giấy mở ra, cất đi */
  mo: [
    -34,
    paper(0.34, [
      [0, 1100, 2600, 0.05, 0.035, 1],
      [0.12, 1900, 2900, 0.02, 0.025, 0.5],
    ]),
  ],
  dong: [-35, paper(0.26, [[0, 2500, 1000, 0.03, 0.035, 1]])],
  /* Mẩu tin nhỏ, ai đó quý bạn hơn, ai đó phật ý */
  tin: [-34, tune(0.5, [[0, 21, 0.7]], true)],
  len: [
    -31,
    tune(0.6, [
      [0, 12, 0.8],
      [0.09, 17],
    ]),
  ],
  xuong: [
    -32,
    tune(
      0.7,
      [
        [0, 9, 0.9],
        [0.13, 5],
      ],
      true,
    ),
  ],
  /* Tiền vô, mua đồ, thay đồ */
  tien: [
    -33,
    () => {
      const a = blank(0.5);
      coin(a, 0, 2050, 1);
      coin(a, 0.07, 2290, 0.8);
      coin(a, 0.125, 2050, 0.45);
      return filter(a, 'low', 6000);
    },
  ],
  mua: [
    -32,
    rnd => {
      const a = paper(0.6, [[0, 1500, 2300, 0.03, 0.03, 0.9]])(rnd);
      coin(a, 0.15, 2290, 0.5);
      return filter(a, 'low', 6000);
    },
  ],
  ao: [
    -34,
    paper(0.42, [
      [0, 600, 1300, 0.05, 0.045, 1],
      [0.17, 1200, 650, 0.03, 0.045, 0.7],
    ]),
  ],
  /* Trò nhỏ: bấm trúng, bấm hụt, xong và đạt, xong mà trật */
  trung: [-28, (rnd, k) => tune(0.6, [[0, FIVE[k % FIVE.length]]])(rnd)],
  hut: [
    -30,
    rnd => {
      const a = blank(0.3);
      ring(a, 0, 196, 0.05, 1, { from: 290, glide: 0.02 });
      ring(a, 0, 392, 0.03, 0.5, { from: 520, glide: 0.018 });
      return hiss(a, 0, 700, 0.7, 0.001, 0.014, 0.5, rnd);
    },
  ],
  duoc: [
    -26,
    tune(1, [
      [0, 5, 0.8],
      [0.09, 9, 0.85],
      [0.18, 12, 0.9],
      [0.27, 17],
      [0.27, 21, 0.45],
    ]),
  ],
  truot: [
    -30,
    tune(
      0.9,
      [
        [0, 9],
        [0.16, 7, 0.9],
        [0.32, 2, 0.9],
      ],
      true,
    ),
  ],
  /* Bước vào vùng mới, thị trấn lên thị xã */
  vung: [
    -25,
    rnd => {
      const a = tune(1.7, [
        [0.1, 0, 0.7],
        [0.19, 5, 0.75],
        [0.28, 7, 0.8],
        [0.37, 9, 0.85],
        [0.46, 12, 0.9],
        [0.62, 17],
        [0.62, 12, 0.5],
      ])(rnd);
      drum(a, 0, 0.8, rnd);
      return a;
    },
  ],
  thixa: [
    -24,
    rnd => {
      const up = [0, 5, 7, 9, 12, 14, 17, 19].map((n, i) => [0.5 + i * 0.085, n, 0.7 + i * 0.03]),
        roll = [0, 1, 2, 3, 4, 5].map(i => [1.34 + i * 0.07, i % 2 ? 24 : 17, 0.9 - i * 0.08]),
        a = tune(2.8, [...up, ...roll, [1.84, 17], [1.84, 21, 0.6], [1.84, 12, 0.6]])(rnd);
      for (const at of [0, 0.22, 0.36]) drum(a, at, 0.9, rnd);
      return a;
    },
  ],
  /* Loa phường: bốn tiếng chuông phát qua cái loa cũ */
  loa: [
    -29,
    () => {
      const a = blank(2.3);
      [21, 17, 19, 12].forEach((n, i) => {
        const f = hz(n);
        for (const [r, tau, k] of [
          [1, 0.34, 1],
          [2, 0.2, 0.34],
          [3.01, 0.11, 0.2],
          [4.2, 0.05, 0.1],
        ])
          ring(a, i * 0.36, f * r, tau, k * 0.3, { rise: 0.003 });
      });
      filter(a, 'high', 480);
      for (let i = 0; i < a.length; i++) a[i] = Math.tanh(a[i] * 1.6);
      return echo(filter(a, 'low', 3300), [
        [0.11, 0.2],
        [0.23, 0.1],
      ]);
    },
  ],
  /* Tắt đèn đi ngủ */
  ngu: [
    -31,
    tune(
      2.2,
      [
        [0, 12],
        [0.34, 9, 0.9],
        [0.68, 7, 0.85],
        [1.02, 5, 0.9],
      ],
      true,
    ),
  ],
};
export const NAMES = Object.keys(KIT);

/* k: lần thứ mấy liên tiếp, chỉ tiếng bấm trúng dùng tới */
export function chime(name, k = 0) {
  const [db, draw] = KIT[name];
  return level(draw(mulberry(NAMES.indexOf(name) * 41 + k + 9), k), db);
}
/* Một nốt của bài hát trong trò theo nhịp */
export const note = n => level(tune(0.8, [[0, n]])(mulberry(n + 60)), -25);
