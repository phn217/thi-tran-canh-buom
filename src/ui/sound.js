// Âm thanh tự tạo bằng trình duyệt, không cần tệp nhạc. Mặc định tắt, bật bằng nút Tiếng.
const NAME = 'thi-tran-canh-buom:tieng';

export function createSound() {
  let ctx = null,
    out = null,
    wind = null,
    bird = 2,
    walk = 0;
  const S = { on: false };
  try {
    S.on = localStorage.getItem(NAME) === '1';
  } catch {
    /* không lưu được thì thôi */
  }

  function boot() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    out = ctx.createGain();
    out.gain.value = 0.5;
    out.connect(ctx.destination);
    /* tiếng gió: nhiễu trắng lọc thấp */
    const n = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate),
      d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(),
      low = ctx.createBiquadFilter();
    wind = ctx.createGain();
    src.buffer = n;
    src.loop = true;
    low.type = 'lowpass';
    low.frequency.value = 420;
    wind.gain.value = 0.02;
    src.connect(low).connect(wind).connect(out);
    src.start();
  }
  S.set = on => {
    S.on = on;
    try {
      localStorage.setItem(NAME, on ? '1' : '0');
    } catch {
      /* như trên */
    }
    if (on) {
      boot();
      ctx.resume();
    } else ctx?.suspend();
  };
  /* Trình duyệt chỉ cho phát tiếng sau khi người dùng bấm lần đầu */
  addEventListener('pointerdown', () => {
    if (S.on) {
      boot();
      if (ctx.state === 'suspended') ctx.resume();
    }
  });

  function tone(freq, at, len, vol, type = 'triangle', to) {
    const o = ctx.createOscillator(),
      g = ctx.createGain(),
      t = ctx.currentTime + at;
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + len + 0.05);
  }
  const hz = n => 261.63 * 2 ** (n / 12),
    ready = () => S.on && ctx?.state === 'running';
  S.note = (n, vol = 0.6) => {
    if (ready()) {
      tone(hz(n), 0, 0.7, 0.22 * vol);
      tone(hz(n + 12), 0, 0.35, 0.06 * vol, 'sine');
    }
  };
  const KIT = {
    trung: k => tone(hz(7 + (k % 6) * 2), 0, 0.25, 0.16),
    hut: () => tone(150, 0, 0.22, 0.14, 'sine', 90),
    duoc: () => [0, 4, 7, 12].forEach((n, i) => tone(hz(n), i * 0.09, 0.4, 0.14)),
    truot: () => [4, 1].forEach((n, i) => tone(hz(n - 5), i * 0.16, 0.35, 0.12)),
    vi: () => [12, 16, 19].forEach((n, i) => tone(hz(n), i * 0.07, 0.5, 0.08, 'sine')),
    loa: () => [0, 5, 9].forEach((n, i) => tone(hz(n), i * 0.22, 0.5, 0.1, 'square')),
    nut: () => tone(520, 0, 0.06, 0.05, 'sine'),
  };
  S.play = (name, k = 0) => {
    if (ready()) KIT[name]?.(k);
  };
  /* Chim ban ngày, dế ban đêm, bước chân */
  S.tick = (dt, { hour = 9, speed = 0, rain = false } = {}) => {
    if (!ready()) return;
    wind.gain.value += ((rain ? 0.16 : 0.02) - wind.gain.value) * Math.min(1, dt);
    bird -= dt;
    if (bird < 0) {
      const day = hour > 5 && hour < 18;
      bird = day ? 2.5 + Math.random() * 6 : 0.8 + Math.random();
      if (day && !rain) {
        const f = 1900 + Math.random() * 1300;
        for (let i = 0; i < 2 + Math.random() * 3; i++) tone(f * (1 + Math.random() * 0.2), i * 0.13, 0.1, 0.02, 'sine', f * 1.3);
      }
      if (!day) for (let i = 0; i < 4; i++) tone(4300, i * 0.05, 0.04, 0.008, 'square');
    }
    walk += speed * dt;
    if (walk > 0.62) {
      walk = 0;
      tone(120 + Math.random() * 30, 0, 0.06, 0.05, 'sine', 60);
    }
  };
  return S;
}
