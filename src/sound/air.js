// Tiếng nền chạy mãi: gió, lá, mưa, nước, sóng, người rì rầm, máy xe. Cứ báo mỗi thứ to cỡ nào, thứ nào im lâu thì tự tháo ra cho nhẹ máy.
import { MONO } from './mixer.js';
import { RATE } from './wave.js';

const REST = 4; // im bấy nhiêu giây thì tháo

/* Tiếng nền phải nhỏ hơn bước chân chừng mười đề xi ben thì mới không lấn, mấy số k dưới đây là đã đo rồi chỉnh cho vừa vậy */
/* Lọc từ nhiễu trắng: các bộ lọc [kiểu, tần số, q], rồi nhân k lần */
const SIEVE = {
  gio: {
    k: 0.075,
    by: [
      ['bandpass', 400, 0.7],
      ['lowpass', 900, 0],
    ],
  },
  la: {
    k: 0.0145,
    by: [
      ['bandpass', 3000, 0.7],
      ['lowpass', 6000, 0],
    ],
  },
  mua: {
    k: 0.043,
    by: [
      ['highpass', 700, 0],
      ['lowpass', 4200, 0],
    ],
  },
  suoi: {
    k: 0.05,
    by: [
      ['bandpass', 1100, 0.8],
      ['lowpass', 2600, 0],
    ],
  },
  song: {
    k: 0.13,
    by: [
      ['lowpass', 600, 0],
      ['highpass', 120, 0],
    ],
  },
};
/* Đoạn vẽ sẵn rồi lặp lại: what là tên trong danh mục ở draw.js */
const TAPE = {
  giot: { what: 'giot', k: 1.3 },
  bot: { what: 'bot', k: 1 },
  ve: { what: 've', k: 0.67 },
  dong: { what: 'dong', k: 0.75 },
  xe: { what: 'may', k: 0.45 },
  dap: { what: 'dap', k: 0.5, line: 'buoc' },
};

/* Nhiễu trắng hai kênh, bốn giây, lặp lại */
function white(ctx) {
  const buffer = new AudioBuffer({ length: RATE * 4, sampleRate: RATE, numberOfChannels: 2 });
  for (const c of [0, 1]) {
    const a = buffer.getChannelData(c);
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  }
  const src = new AudioBufferSourceNode(ctx, { buffer, loop: true });
  src.start();
  return src;
}

export function createAir(M, store) {
  const open = new Map();
  let noise = null;
  const glide = (param, v) => param.setTargetAtTime(v, M.ctx.currentTime, 0.14);

  function start(name) {
    const kind = name.replace(/\d$/, ''),
      o = { k: 0, quiet: 0 };
    open.set(name, o);
    if (SIEVE[kind]) {
      noise ??= white(M.ctx);
      const { k, by } = SIEVE[kind],
        L = by.map(([type, frequency, Q]) => new BiquadFilterNode(M.ctx, { type, frequency, Q }));
      L.reduce((a, b) => a.connect(b), noise);
      Object.assign(o, M.plug(L.at(-1), 'canh', 0), { base: k, tone: L[0].frequency, end: () => noise.disconnect(L[0]) });
    } else {
      const { what, k, line = 'canh' } = TAPE[kind];
      store.get(what).then(buffer => {
        if (open.get(name) !== o) return;
        const src = new AudioBufferSourceNode(M.ctx, { buffer, loop: true });
        src.start(0, Math.random() * buffer.duration);
        Object.assign(o, M.plug(src, line, 0), { base: k * MONO, rate: src.playbackRate, end: () => src.stop() });
      });
    }
    return o;
  }
  return {
    /* k: to gấp mấy lần mức đã đo. Cùng một tiếng mà cần nhiều bản thì thêm số vào sau tên: xe0, xe1. tone: gió, sóng cao thấp */
    set(name, k, { pan = 0, rate = 1, tone = 0 } = {}) {
      if (!M.ready()) return;
      const o = open.get(name) || (k > 0.01 ? start(name) : null);
      if (!o) return;
      o.k = k;
      if (!o.gain) return; // còn đang vẽ
      glide(o.gain, k * o.base);
      glide(o.pan, pan);
      if (o.rate) glide(o.rate, rate);
      if (o.tone && tone) glide(o.tone, tone);
    },
    step(dt) {
      for (const [name, o] of open) {
        o.quiet = o.k > 0.01 ? 0 : o.quiet + dt;
        if (o.quiet < REST) continue;
        open.delete(name);
        o.off?.();
        o.end?.();
      }
    },
  };
}
