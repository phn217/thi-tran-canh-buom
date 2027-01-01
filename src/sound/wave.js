// Đồ nghề làm ra tiếng. Mỗi tiếng là một dãy số, 44100 số cho một giây. Không đụng tới trình duyệt nên npm test chạy được.
export const RATE = 44100;
const TAU = Math.PI * 2;

export const blank = sec => new Float32Array(Math.round(sec * RATE));
export const between = (rnd, a, b) => a + (b - a) * rnd();

/*
 * Vật bị gõ rồi ngân: tần số f, tắt dần theo tau giây.
 * from: tần số lúc vừa gõ, tụt về f sau chừng glide giây. rise: nổi lên trong bao lâu
 */
export function ring(out, at, f, tau, amp, { from = f, glide = 0.012, rise = 0.0006 } = {}) {
  const start = Math.round(at * RATE),
    n = Math.min(out.length - start, Math.ceil(tau * 7 * RATE)),
    fade = Math.exp(-1 / (tau * RATE)),
    drop = Math.exp(-1 / (glide * RATE)),
    up = 1 / (rise * RATE);
  let e = amp,
    d = from - f,
    ph = 0;
  for (let i = 0; i < n; i++) {
    ph += (TAU * (f + d)) / RATE;
    out[start + i] += Math.sin(ph) * e * Math.min(1, i * up);
    e *= fade;
    d *= drop;
  }
  return out;
}

/*
 * Tiếng xào xạc: nhiễu quanh tần số f, q càng lớn thì càng hẹp, to là tần số lúc cuối.
 * Nổi lên trong a giây rồi tắt dần theo d giây, to cỡ amp dù dải hẹp hay rộng
 */
export function hiss(out, at, f, q, a, d, amp, rnd, to = f) {
  const start = Math.round(at * RATE),
    n = Math.max(0, Math.min(out.length - start, Math.ceil((a + d * 6) * RATE))),
    raw = new Float32Array(n),
    rise = a * RATE,
    fade = Math.exp(-1 / (d * RATE)),
    L = [0, 0],
    B = [0, 0];
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const g = 2 * Math.sin((Math.PI * Math.min(f * (to / f) ** (i / n), RATE / 7)) / RATE);
    let x = rnd() * 2 - 1;
    for (let k = 0; k < 2; k++) {
      // hai lượt lọc nối nhau cho gọn, khỏi nghe xì xì
      B[k] += g * (x - L[k] - B[k] / q);
      L[k] += g * B[k];
      x = B[k] / q;
    }
    raw[i] = x;
    sum += x * x;
  }
  let e = amp / (3 * Math.sqrt(sum / (n || 1)) || 1);
  for (let i = 0; i < n; i++) {
    if (i > rise) e *= fade;
    out[start + i] += raw[i] * e * Math.min(1, i / (rise || 1));
  }
  return out;
}

/* Nhiều hạt nhỏ va nhau: sỏi, cát, lá khô. n hạt rải trong len giây, mỗi hạt kêu ở một tần số từ lo tới hi. early: càng lớn càng dồn về đầu */
export function grains(out, at, len, n, lo, hi, tau, amp, rnd, early = 1.6) {
  for (let k = 0; k < n; k++)
    ring(
      out,
      at + len * rnd() ** early,
      lo * (hi / lo) ** rnd(),
      tau * between(rnd, 0.5, 1.5),
      amp * rnd() ** 2 * (rnd() < 0.5 ? -1 : 1),
      {
        rise: 0.0002,
      },
    );
  return out;
}

/* Lọc cả dãy: 'low' giữ tiếng trầm dưới f, 'high' giữ tiếng cao trên f */
export function filter(a, type, f, q = 0.707) {
  const w = (TAU * f) / RATE,
    c = Math.cos(w),
    al = Math.sin(w) / (2 * q),
    s = type === 'low' ? 1 - c : 1 + c,
    b0 = s / 2 / (1 + al),
    b1 = (type === 'low' ? s : -s) / (1 + al),
    a1 = (-2 * c) / (1 + al),
    a2 = (1 - al) / (1 + al);
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0;
  for (let i = 0; i < a.length; i++) {
    const x = a[i],
      y = b0 * (x + x2) + b1 * x1 - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    a[i] = y;
  }
  return a;
}

/* Tiếng dội lại từ tường nhà: mỗi lần dội là [trễ bao lâu, còn lại bao nhiêu] */
export function echo(a, taps) {
  const dry = filter(a.slice(), 'low', 2600);
  for (const [sec, k] of taps) for (let n = Math.round(sec * RATE), i = n; i < a.length; i++) a[i] += dry[i - n] * k;
  return a;
}

/*
 * Tai người nghe to cỡ nào, tính bằng decibel: bớt phần trầm như tai người (đường cong A), rồi lấy đoạn win giây to nhất.
 * Loa điện thoại cũng không phát được tiếng trầm, nên số này gần với thứ nghe được ngoài đời.
 */
export function loudness(a, win = 0.05) {
  const n = Math.max(1, Math.round(win * RATE)),
    k1 = Math.exp((-TAU * 107.7) / RATE),
    k2 = Math.exp((-TAU * 737.9) / RATE),
    k3 = 1 - Math.exp((-TAU * 12194) / RATE),
    past = new Float32Array(n);
  let x0 = 0,
    h1 = 0,
    x1 = 0,
    h2 = 0,
    l1 = 0,
    l2 = 0,
    sum = 0,
    top = 0;
  for (let i = 0; i < a.length + n; i++) {
    const x = i < a.length ? a[i] : 0;
    h1 = k1 * (h1 + x - x0);
    x0 = x;
    h2 = k2 * (h2 + h1 - x1);
    x1 = h1;
    l1 += k3 * (h2 - l1);
    l2 += k3 * (l1 - l2);
    const p = l2 * l2;
    sum += p - past[i % n];
    past[i % n] = p;
    if (sum > top) top = sum;
  }
  return 10 * Math.log10(top / n + 1e-20) + 2;
}

/* Chỉnh cho tiếng to đúng db, rồi vuốt hai đầu để khỏi nghe tiếng lụp bụp */
export function level(a, db, win) {
  const k = 10 ** ((db - loudness(a, win)) / 20),
    edge = Math.min(a.length >> 1, Math.round(0.006 * RATE));
  for (let i = 0; i < a.length; i++) a[i] *= k * Math.min(1, (a.length - 1 - i) / edge);
  return a;
}

/* Đoạn lặp đi lặp lại dài sec giây: phần ngân còn dư ở cuối thì gập về đầu, để chỗ nối nghe không bị khựng */
export function loop(sec, tail, fill) {
  const long = blank(sec + tail),
    n = Math.round(sec * RATE),
    out = long.slice(0, n);
  fill(long);
  for (let i = 0; i < long.length; i++) out[i % n] = i < n ? long[i] : out[i % n] + long[i];
  return out;
}
/* Chỉnh độ to của đoạn lặp, không vuốt hai đầu */
export function even(a, db) {
  const k = 10 ** ((db - loudness(a, 0.4)) / 20);
  for (let i = 0; i < a.length; i++) a[i] *= k;
  return a;
}
