// Tiếng nói rì rầm khi chữ hiện ra. Tiếng Việt mỗi chữ là một âm, nên mỗi chữ kêu một tiếng, lên xuống theo dấu của chữ đó.
import { mulberry } from '../sim/rng.js';
import { RATE, blank, filter, hiss, level, ring } from './wave.js';

/* ---------- Đọc chữ ---------- */
const TONE = { '\u0300': 'huyen', '\u0301': 'sac', '\u0303': 'nga', '\u0309': 'hoi', '\u0323': 'nang' };
/* Nửa cung so với giọng thường, từ đầu chữ tới cuối chữ */
const TUNE = {
  ngang: [0.8, 0.6, 0.3],
  huyen: [-1.5, -3, -5],
  sac: [0, 2, 6],
  hoi: [-1, -5, -1.5],
  nga: [1, -1.5, 6],
  nang: [-1, -4, -7],
};
/* Hai chỗ vang trong miệng khi đọc mỗi nguyên âm, tính theo giọng đàn ông */
const MOUTH = {
  a: [780, 1300],
  ă: [740, 1450],
  â: [600, 1250],
  e: [620, 1800],
  ê: [430, 2050],
  i: [310, 2250],
  y: [310, 2250],
  o: [600, 950],
  ô: [440, 820],
  ơ: [520, 1250],
  u: [330, 760],
  ư: [360, 1350],
};
/* Phụ âm đầu: hơi xì ở tần số mấy, to cỡ nào. Chữ không có trong bảng thì mở miệng từ từ */
const PUFF = {
  s: [4200, 0.5],
  x: [4600, 0.5],
  ch: [3200, 0.55],
  tr: [2800, 0.5],
  th: [2600, 0.4],
  ph: [2200, 0.35],
  kh: [1700, 0.45],
  h: [1400, 0.3],
  t: [2900, 0.4],
  c: [1800, 0.45],
  k: [2100, 0.45],
  q: [1500, 0.4],
  p: [1200, 0.35],
};

/* "Nhỏ" thành { tone: 'hoi', vowel: 'o', head: 'nh', tail: '' } */
export function read(word) {
  let tone = 'ngang',
    s = '';
  for (const c of word.toLowerCase().normalize('NFD')) {
    if (TONE[c]) tone = TONE[c];
    else s += c;
  }
  s = s.normalize('NFC').replace(/[^a-zăâđêôơư]/g, '');
  const head = /^(ngh|ng|nh|ch|tr|th|ph|kh|gh|qu|gi(?=[aăâeêoôơuư])|[bcdđghklmnpqrstvx])?/.exec(s)[0],
    core = /^[aăâeêioôơuưy]*/.exec(s.slice(head.length))[0],
    main = /[ăâêôơ]/.exec(core)?.[0] || (/^[ou][aey]/.test(core) ? core[1] : core[0]) || (head === 'gi' ? 'i' : 'ơ');
  return { tone, vowel: main, head: head === 'qu' ? 'q' : head, tail: s.slice(head.length + core.length) };
}

const PAUSE = { ',': 0.1, ';': 0.12, ':': 0.12, '.': 0.2, '!': 0.2, '?': 0.22, '…': 0.28 };
/*
 * Chia một câu cho chữ hiện dần, tới dấu câu thì nghỉ một chút như đang nói. speed: mấy ký tự một giây.
 * Mỗi chữ: hiện từ giây t, nằm ở vị trí at tới end trong câu, đọc trong sec giây (0 là không đọc),
 * lift: đầu câu giọng cao, cuối câu hạ xuống, ask: chữ cuối của câu hỏi. long: cả câu mất mấy giây
 */
export function script(line, speed) {
  const words = [],
    close = (from, ask) => {
      const n = words.length - from;
      for (let k = 0; k < n; k++) words[from + k].lift = n > 1 ? 0.9 - (1.8 * k) / (n - 1) : 0;
      if (n) words.at(-1).ask = ask;
      return words.length;
    };
  let t = 0,
    from = 0; // chữ đầu của câu đang đọc
  for (const m of line.matchAll(/\S+/g)) {
    const text = m[0],
      end = m.index + text.length,
      stop = /[,;:.!?…]+(?=["'”’)]*$)/.exec(text)?.[0] || '',
      rest = stop && (stop.length > 2 ? PAUSE['…'] : PAUSE[stop.at(-1)]),
      gap = (text.length + 1) / speed;
    words.push({
      text,
      at: m.index,
      end,
      t,
      sec: /[\p{L}\d]/u.test(text) ? Math.min((rest ? 7.2 : 5) / speed, (gap + (rest || 0)) * 0.82) : 0, // chữ cuối câu đọc dài hơn
      lift: 0,
      ask: false,
    });
    if (/[.!?…]/.test(stop)) from = close(from, stop.includes('?'));
    t += gap + (end < line.trimEnd().length ? rest || 0 : 0);
  }
  close(from, false);
  return { words, long: t };
}
/* Sau t giây thì hiện tới ký tự thứ mấy */
export function shownAt({ words }, t, speed) {
  let n = 0;
  for (const w of words) {
    if (w.t > t) break;
    n = Math.min(w.end, w.at + Math.max(1, Math.ceil((t - w.t) * speed)));
  }
  return n;
}

/* ---------- Giọng ---------- */
/* Mỗi người một giọng theo tuổi và giới. hz: cao độ thường, size: khuôn miệng nhỏ thì vang cao hơn, rough: giọng già thì khàn */
export function voiceOf({ g, age, luck = 0.5 }) {
  const w = g === 'f',
    kid = age < 13,
    teen = age < 18,
    old = age > 60,
    hz = kid ? (w ? 410 : 385) : teen ? (w ? 320 : 215) : old ? (w ? 245 : 158) : w ? 285 : 176;
  return {
    hz: hz * 2 ** ((luck - 0.5) / 3),
    size: kid ? 1.34 : teen ? (w ? 1.2 : 1.08) : w ? 1.16 : 1,
    rough: old ? 0.5 + Math.min(0.4, (age - 60) / 60) : 0.12,
  };
}

/*
 * Một chữ. s: kết quả của read(), v: giọng, sec: dài bao lâu, lift: nâng lên mấy nửa cung.
 * mood từ -1 tới 1: buồn thì giọng thấp và đều, vui thì cao và nhấn nhá. ask: chữ cuối của câu hỏi thì vút lên
 */
export function syllable(s, v, sec = 0.1, { mood = 0, ask = false, seed = 1, lift = 0 } = {}) {
  const rnd = mulberry(seed * 31 + s.tone.length * 7 + s.vowel.codePointAt(0)),
    short = s.tone === 'nang' || /^(p|t|c|ch)$/.test(s.tail),
    hum = /^(m|n|ng|nh)$/.test(s.tail),
    long = sec * (short ? 0.72 : 1),
    a = blank(long + 0.03),
    n = a.length,
    [f1, f2] = MOUTH[s.vowel] || MOUTH['ơ'],
    [p0, p1, p2] = TUNE[s.tone],
    swing = 1 + mood * 0.25,
    base = v.hz * 2 ** ((mood * 1.3 + lift) / 12),
    puff = PUFF[s.head],
    open = (puff ? 0.008 : 0.024) * RATE,
    close = long * RATE,
    K = Math.min(20, Math.floor(3800 / base)),
    amp = new Float32Array(K + 1),
    /* mỗi họa âm lệch nhau một chút, không thì nghe rè như còi */
    turn = Array.from({ length: K + 1 }, () => rnd() * 6.283),
    cs = turn.map(Math.cos),
    sn = turn.map(Math.sin);
  let ph = 0,
    shake = 0;
  for (let i = 0; i < n; i++) {
    const t = Math.min(1, i / close),
      semi = (t < 0.5 ? p0 + (p1 - p0) * t * 2 : p1 + (p2 - p1) * (t * 2 - 1)) * swing + (ask ? t * t * 4 : 0);
    if (i % 64 === 0) {
      /* miệng mở ra ở đầu chữ, khép lại ở cuối chữ có m, n, ng, nh */
      const hz = base * 2 ** (semi / 12),
        gape = Math.min(1, 0.35 + (0.65 * i) / open) * (hum && t > 0.6 ? 1 - (t - 0.6) * 1.5 : 1),
        F = [f1 * v.size * (0.45 + 0.55 * gape), f2 * v.size * (0.85 + 0.15 * gape), 2900 * v.size],
        W = [170, 300, 420],
        P = [1, 0.42 * gape, 0.1 * gape];
      shake = (rnd() - 0.5) * v.rough;
      for (let k = 1; k <= K; k++) {
        let r = 0.03;
        for (let q = 0; q < 3; q++) r += P[q] / (1 + ((k * hz - F[q]) / W[q]) ** 2);
        amp[k] = r / k;
      }
    }
    ph += (Math.PI * 2 * base * 2 ** ((semi + shake * 0.5) / 12)) / RATE;
    /* cộng các họa âm, tính sin và cos của góc gấp k lần từ góc gấp k - 1 lần cho nhẹ máy */
    const c = Math.cos(ph),
      d = Math.sin(ph);
    let u = c,
      w = d,
      y = 0;
    for (let k = 1; k <= K; k++) {
      y += amp[k] * (w * cs[k] + u * sn[k]);
      const next = u * c - w * d;
      w = w * c + u * d;
      u = next;
    }
    const up = Math.min(1, i / open),
      down = Math.min(1, (n - i) / ((short ? 0.02 : 0.05) * RATE)),
      crack = s.tone === 'nga' ? 1 - 0.55 * Math.exp(-(((t - 0.45) / 0.09) ** 2)) : 1,
      fall = Math.exp(-1.5 * t * t); // bật ra rồi nhỏ dần, không thì đều đều như tiếng còi
    a[i] = y * up * down * down * crack * fall * (1 + shake * 0.6);
  }
  level(a, -6, 0.04);
  if (puff) hiss(a, 0, puff[0], 1.1, 0.002, 0.009, puff[1] * 0.5, rnd);
  filter(a, 'low', 4000);
  return level(a, -27 + lift * 1.2 + (rnd() - 0.5) * 2.6, 0.05); // đầu câu to hơn cuối câu, và mỗi chữ nhấn một kiểu
}

/* Lời kể, không có ai nói: nghe như bút chì viết trên giấy */
export function pencil(n) {
  const rnd = mulberry(n * 17 + 3),
    a = blank(0.075);
  hiss(a, 0, 2400 + rnd() * 900, 1, 0.006 + rnd() * 0.006, 0.011, 1, rnd, 1700 + rnd() * 700);
  ring(a, 0.001, 420 + rnd() * 90, 0.006, 0.35);
  return level(a, -33);
}

/* Qua cái loa phường hay cái điện thoại thì giọng mỏng và hơi rè */
function tinny(a) {
  filter(a, 'high', 620);
  for (let i = 0; i < a.length; i++) a[i] = Math.tanh(a[i] * 7) / 7;
  filter(a, 'low', 3100);
  return level(a, -27, 0.05);
}

/* Một chữ do một người, hoặc cả nhóm cùng nói. thin: nghe qua loa phường, qua điện thoại */
export function word(text, voices, { sec = 0.1, thin = false, seed = 1, ...how } = {}) {
  const s = read(text);
  let a = syllable(s, voices[0], sec, { ...how, seed });
  if (voices.length > 1) {
    const all = blank(sec + 0.1);
    voices.forEach((v, k) => {
      const one = k ? syllable(s, v, sec, { ...how, seed: seed + k * 9 }) : a,
        late = Math.round(k * 0.017 * RATE); // đông người thì không ai khớp ai
      for (let i = 0; i < one.length && i + late < all.length; i++) all[i + late] += one[i];
    });
    a = level(all, -26, 0.05);
  }
  return thin ? tinny(a) : a;
}
