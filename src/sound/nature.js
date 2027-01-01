// Chim, dế, ve, ếch, giọt mưa, tiếng sấm: những tiếng rời rạc của trời đất. Gió, mưa rào và sóng thì trộn trực tiếp ở air.js.
import { mulberry } from '../sim/rng.js';
import { RATE, between, blank, even, filter, hiss, level, loop, ring } from './wave.js';

/* Tiếng huýt: cao độ đi qua các điểm [phần thời gian từ 0 tới 1, tần số], to nhỏ theo hình quả chuông. rip: rung giọng mấy lần một giây */
function whistle(a, at, sec, pts, amp, { rip = 0, deep = 0, second = 0.08, edge = 0.25 } = {}) {
  const start = Math.round(at * RATE),
    n = Math.min(a.length - start, Math.round(sec * RATE));
  let ph = 0,
    q = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    while (q < pts.length - 2 && t > pts[q + 1][0]) q++;
    const [t0, f0] = pts[q],
      [t1, f1] = pts[q + 1],
      u = (t - t0) / (t1 - t0),
      f = f0 + (f1 - f0) * u * u * (3 - 2 * u),
      e = Math.min(1, t / edge, (1 - t) / edge);
    ph += (Math.PI * 2 * f) / RATE;
    const shake = rip ? 1 - deep * (0.5 + 0.5 * Math.sin((i / RATE) * rip * 6.2832)) : 1;
    a[start + i] += (Math.sin(ph) + second * Math.sin(ph * 2)) * amp * shake * e * e * (3 - 2 * e);
  }
}

export const BIRDS = {
  /* Chim sẻ trên dây điện: chíp chíp */
  se(rnd) {
    const n = 2 + Math.floor(rnd() * 4),
      a = blank(0.2 + n * 0.17),
      f = between(rnd, 3100, 3900);
    for (let k = 0, t = 0; k < n; k++, t += between(rnd, 0.11, 0.17)) {
      const g = f * between(rnd, 0.94, 1.07);
      whistle(
        a,
        t,
        between(rnd, 0.05, 0.075),
        [
          [0, g * 0.86],
          [0.35, g * 1.22],
          [1, g * 0.8],
        ],
        between(rnd, 0.6, 1),
      );
    }
    return a;
  },
  /* Chích chòe: một câu huýt bốn năm nốt */
  choe(rnd) {
    const n = 4 + Math.floor(rnd() * 3),
      a = blank(0.3 + n * 0.25),
      f = between(rnd, 1900, 2500);
    for (let k = 0, t = 0; k < n; k++) {
      const g = f * 2 ** ([0, 4, 7, 2, 9, 5][Math.floor(rnd() * 6)] / 12),
        sec = between(rnd, 0.09, 0.2);
      whistle(
        a,
        t,
        sec,
        [
          [0, g * between(rnd, 0.9, 1)],
          [0.5, g * between(rnd, 1, 1.12)],
          [1, g * between(rnd, 0.86, 1.05)],
        ],
        between(rnd, 0.6, 1),
        {
          rip: rnd() < 0.3 ? 32 : 0,
          deep: 0.6,
        },
      );
      t += sec + between(rnd, 0.02, 0.07);
    }
    return a;
  },
  /* Chim sâu trong bụi: tích tích tích */
  sau(rnd) {
    const n = 4 + Math.floor(rnd() * 5),
      a = blank(0.15 + n * 0.13),
      f = between(rnd, 4000, 4700);
    for (let k = 0; k < n; k++)
      whistle(
        a,
        k * 0.125,
        0.045,
        [
          [0, f * 1.08],
          [1, f * 0.9],
        ],
        0.6 + 0.4 * Math.sin((k / n) * 3),
      );
    return a;
  },
  /* Cu gáy: cúc cu cu, nghe từ xa */
  cu(rnd) {
    const a = blank(1.5),
      f = between(rnd, 560, 640);
    for (const [t, sec, k, amp] of [
      [0, 0.17, 1, 0.7],
      [0.27, 0.2, 1.06, 0.85],
      [0.56, 0.52, 0.97, 1],
    ])
      whistle(
        a,
        t,
        sec,
        [
          [0, f * k * 0.94],
          [0.25, f * k],
          [1, f * k * 0.93],
        ],
        amp,
        { rip: 26, deep: 0.22, second: 0.16, edge: 0.2 },
      );
    return a;
  },
};
/* n: bản thứ mấy */
export const bird = (kind, n) => level(BIRDS[kind](mulberry(n * 53 + kind.length * 11 + 2)), kind === 'cu' ? -33 : -35);

/* Dế gáy: ba bốn cái rung liền nhau */
export function cricket(n) {
  const rnd = mulberry(n * 7 + 1),
    a = blank(0.16),
    f = [4150, 4480, 3900][n % 3];
  for (let k = 0; k < 3 + (n % 2); k++)
    whistle(
      a,
      0.002 + k * 0.031,
      0.022,
      [
        [0, f],
        [1, f * 0.985],
      ],
      between(rnd, 0.8, 1),
      { second: 0.03, edge: 0.4 },
    );
  return level(a, -40);
}
/* Ếch nhái kêu ngoài ruộng */
export function frog(n) {
  const rnd = mulberry(n * 19 + 4),
    a = blank(0.34),
    f = between(rnd, 420, 620),
    many = 6 + Math.floor(rnd() * 5);
  for (let k = 0; k < many; k++)
    ring(a, 0.004 + k * 0.021, f * (1 + k * 0.012), 0.011, Math.sin(((k + 0.6) / many) * 3) + 0.2, { rise: 0.002 });
  filter(a, 'high', 260);
  return level(a, -37);
}
/* Ve kêu mùa nóng, một đoạn lặp */
export function cicada() {
  const rnd = mulberry(77),
    a = loop(2, 0.1, b => hiss(b, 0, 4300, 3.4, 0.001, 90, 1, rnd));
  for (let i = 0; i < a.length; i++)
    a[i] *= 0.55 + 0.45 * Math.sin((i / RATE) * 2 * Math.PI * 88) + 0.12 * Math.sin((i / RATE) * 2 * Math.PI * 5.5);
  return even(a, -38);
}
/* Từng giọt mưa rơi xuống đất, xuống lá, xuống mái tôn, một đoạn lặp */
export function drops() {
  const rnd = mulberry(31),
    a = loop(3.2, 0.1, b => {
      for (let k = 0; k < 190; k++) {
        const f = 700 * 5 ** rnd(),
          big = rnd() < 0.18;
        ring(b, rnd() * 3.2, big ? f * 0.5 : f, big ? 0.009 : between(rnd, 0.0015, 0.004), rnd() ** 2 * (big ? 1 : 0.8), {
          from: f * between(rnd, 0.7, 1),
          glide: 0.004,
        });
      }
    });
  return even(a, -36);
}
/* Sấm ở xa: rền một hồi rồi lịm dần */
export function thunder(n) {
  const rnd = mulberry(n * 29 + 6),
    a = blank(3.6);
  for (let k = 0, t = 0; k < 9 && t < 2.4; k++, t += between(rnd, 0.08, 0.38))
    hiss(
      a,
      t,
      between(rnd, 150, 330),
      0.6,
      between(rnd, 0.01, 0.07),
      between(rnd, 0.12, 0.34),
      between(rnd, 0.35, 1) * (1 - t / 3.4),
      rnd,
      130,
    );
  filter(a, 'low', 900);
  return level(a, -30, 0.2);
}
/* Nước vỗ bờ, suối chảy: bọt nước nổi lên lụp bụp, một đoạn lặp */
export function bubbles() {
  const rnd = mulberry(63),
    a = loop(3.7, 0.1, b => {
      for (let k = 0; k < 120; k++) {
        const f = 420 * 3.6 ** rnd();
        ring(b, rnd() * 3.7, f * between(rnd, 1.1, 1.45), between(rnd, 0.006, 0.02), rnd() ** 2, {
          from: f,
          glide: 0.014,
          rise: 0.003,
        });
      }
    });
  return even(a, -38);
}
