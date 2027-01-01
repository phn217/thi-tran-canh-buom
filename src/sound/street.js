// Tiếng đường phố: xe máy, xe khách, xe đạp của bạn, và tiếng người rì rầm ở chỗ đông.
import { mulberry } from '../sim/rng.js';
import { RATE, between, even, filter, grains, hiss, loop, ring } from './wave.js';
import { read, syllable, voiceOf } from './voice.js';

/* Máy xe: mỗi lần nổ là một tiếng bụp ngắn, hai mươi mốt lần trong một đoạn lặp */
export function engine() {
  const rnd = mulberry(18),
    a = loop(0.6, 0.1, b => {
      for (let k = 0; k < 21; k++) {
        const t = (k / 21) * 0.6 + rnd() * 0.0012,
          p = between(rnd, 0.82, 1);
        ring(b, t, 104, 0.011, p);
        ring(b, t, 212, 0.008, p * 0.8);
        ring(b, t, 430, 0.005, p * 0.55);
        ring(b, t, 870, 0.0025, p * 0.3);
        hiss(b, t, 1300, 0.7, 0.0004, 0.005, p * 0.35, rnd);
      }
    });
  return even(a, -34);
}
/* Xe đạp: líp kêu tạch tạch, bánh xe lăn rào rào */
export function bicycle() {
  const rnd = mulberry(44),
    a = loop(0.52, 0.06, b => {
      for (let k = 0; k < 9; k++) {
        const t = (k / 9) * 0.52,
          p = between(rnd, 0.7, 1);
        ring(b, t, 2650, 0.0018, p);
        ring(b, t, 4100, 0.0012, p * 0.6);
        ring(b, t, 1250, 0.003, p * 0.4);
      }
      grains(b, 0, 0.52, 40, 500, 1900, 0.0016, 0.16, rnd, 1);
    });
  return even(a, -37);
}
/* Chỗ đông người: nhiều giọng nói chồng lên nhau, nghe không ra chữ nào */
const WORDS =
  'dạ chị mua gì bữa nay cá tươi lắm bó rau này mấy ngàn vậy cô ơi bớt chút đi mà thôi được rồi ghé qua nhà tui chơi nghen hồi sáng trời mát giờ nóng quá'.split(
    ' ',
  );
export function murmur() {
  const rnd = mulberry(90),
    a = loop(5.3, 0.4, b => {
      for (let s = 0; s < 17; s++) {
        const v = voiceOf({ g: rnd() < 0.6 ? 'f' : 'm', age: between(rnd, 18, 72), luck: rnd() }),
          k = between(rnd, 0.35, 1);
        let t = rnd() * 5.1,
          w = Math.floor(rnd() * WORDS.length);
        for (let n = 3 + Math.floor(rnd() * 5); n > 0 && t < 5.3; n--) {
          const x = syllable(read(WORDS[w++ % WORDS.length]), v, between(rnd, 0.12, 0.17), { seed: w }),
            at = Math.round(t * RATE);
          for (let i = 0; i < x.length && at + i < b.length; i++) b[at + i] += x[i] * k;
          t += between(rnd, 0.15, 0.2);
        }
      }
      filter(b, 'low', 1500); // lọc trước khi gập đầu đuôi, lọc sau thì chỗ nối bị khựng
      filter(b, 'high', 240);
    });
  return even(a, -37);
}
