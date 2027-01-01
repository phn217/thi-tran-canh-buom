// Bàn trộn: bốn đường tiếng, mỗi đường to nhỏ riêng rồi gộp lại ra loa. Lo luôn việc bật tắt, nhớ mức đã chỉnh và xin trình duyệt cho phát tiếng.
const ON = 'thi-tran-canh-buom:tieng', // '1' là bật, '0' là tắt
  LEVEL = 'thi-tran-canh-buom:am-luong';
export const LINES = ['buoc', 'noi', 'canh', 'nut']; // bước chân, giọng nói, cảnh vật, nút bấm và trò nhỏ
const USUAL = 0.7, // chưa chỉnh gì thì thanh trượt nằm ở đây
  BASE = { buoc: 1.4, noi: 1.4, canh: 1, nut: 1.25 }; // và khi đó mỗi đường to gấp mấy lần lúc vẽ
const loud = (k, v) => BASE[k] * (v / USUAL) ** 2;
const EARLY = 400; // vừa chạm vào màn hình thì loa cần chừng này mili giây mới mở xong
export const MONO = Math.SQRT2; // núm trái phải làm tiếng một kênh nhỏ đi bấy nhiêu lần, nên phải bù lại

const load = k => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const save = (k, v) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* không lưu được thì thôi */
  }
};
function levels() {
  const L = Object.fromEntries(LINES.map(k => [k, USUAL]));
  try {
    const old = JSON.parse(load(LEVEL)) || {};
    for (const k of LINES) if (old[k] >= 0 && old[k] <= 1) L[k] = +old[k];
  } catch {
    /* lưu hỏng thì dùng mức ban đầu */
  }
  return L;
}

/* Nối dây: mỗi đường một núm, gộp lại, rồi qua chỗ chặn cho tiếng to quá không bị bể. duck là núm vặn nhỏ cảnh vật lúc có người nói */
export function desk(ctx) {
  const gain = v => new GainNode(ctx, { gain: v }),
    all = gain(0.5),
    curve = new Float32Array(4097);
  for (let i = 0; i < curve.length; i++) {
    const x = (i / 2048 - 1) * 2,
      a = Math.abs(x);
    curve[i] = Math.sign(x) * (a < 0.6 ? a : 0.6 + 0.38 * Math.tanh((a - 0.6) / 0.38));
  }
  all.connect(new WaveShaperNode(ctx, { curve })).connect(ctx.destination);
  const line = Object.fromEntries(LINES.map(k => [k, gain(1)])),
    duck = gain(1);
  for (const k of LINES) k === 'canh' ? line[k].connect(duck).connect(all) : line[k].connect(all);
  return { all, line, duck };
}

export function createMixer() {
  const M = { ctx: null, on: load(ON) !== '0', level: levels(), onwake: null };
  let D = null,
    woke = -1e9,
    low = 1;
  const glide = (param, v, sec) => param.setTargetAtTime(v, M.ctx.currentTime, sec);

  /* Trình duyệt chỉ cho phát tiếng sau khi người chơi chạm hoặc bấm phím */
  function wake() {
    if (!M.on || document.hidden) return;
    if (!M.ctx) {
      M.ctx = new AudioContext({ latencyHint: 'interactive' });
      D = desk(M.ctx);
      for (const k of LINES) D.line[k].gain.value = loud(k, M.level[k]);
      M.onwake?.();
    }
    if (M.ctx.state !== 'running') {
      woke = performance.now();
      M.ctx.resume().catch(() => {});
    }
  }
  for (const e of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click'])
    addEventListener(e, wake, { capture: true, passive: true });
  /* Qua tab khác thì im */
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) M.ctx?.suspend();
    else if (M.on) M.ctx?.resume().catch(() => {});
  });

  M.ready = () => M.on && !!M.ctx && (M.ctx.state === 'running' || performance.now() - woke < EARLY);
  M.set = on => {
    M.on = on;
    save(ON, on ? '1' : '0');
    if (on) {
      wake();
      if (D) glide(D.all.gain, 0.5, 0.02);
    } else if (D) {
      glide(D.all.gain, 0, 0.015);
      setTimeout(() => M.on || M.ctx.suspend(), 90);
    }
  };
  /* Vặn một đường, v từ 0 tới 1 */
  M.turn = (k, v) => {
    M.level[k] = v;
    save(LEVEL, JSON.stringify(M.level));
    if (D) glide(D.line[k].gain, loud(k, v), 0.02);
  };
  /* Có người đang nói thì cảnh vật nhỏ bớt */
  M.duck = v => {
    if (v === low || !D) return;
    low = v;
    glide(D.duck.gain, v, 0.25);
  };
  /* Cắm nút out vào đường k. pan: lệch trái -1, lệch phải 1. Trả về { gain, pan } để chỉnh tiếp, off để rút ra */
  M.plug = (out, k, gain, pan = 0) => {
    const g = new GainNode(M.ctx, { gain }),
      p = new StereoPannerNode(M.ctx, { pan });
    out.connect(g).connect(p).connect(D.line[k]);
    return { gain: g.gain, pan: p.pan, off: () => p.disconnect() };
  };
  /* Phát một tiếng. rate: nhanh chậm, cũng là cao thấp */
  M.play = (buffer, k, { gain = 1, pan = 0, rate = 1 } = {}) => {
    if (!M.ready()) return;
    const src = new AudioBufferSourceNode(M.ctx, { buffer, playbackRate: rate });
    M.plug(src, k, gain * MONO, pan);
    src.start();
  };
  /* Tiếng còn đang vẽ thì chờ một chút, trễ quá thì bỏ luôn */
  M.soon = (sound, k, o) => {
    const t = performance.now();
    sound.then(b => performance.now() - t < 180 && M.play(b, k, o));
  };
  return M;
}
