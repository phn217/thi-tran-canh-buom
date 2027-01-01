// Âm thanh của trò chơi. Tiếng nào cũng vẽ bằng công thức, không có tệp ghi âm nào nên không phải tải gì thêm.
//   wave      những nét cơ bản: tiếng gõ, tiếng xào xạc, lọc, vang
//   steps     bước chân trên từng loại đường
//   voice     giọng nói rì rầm theo dấu của từng chữ
//   chimes    nút bấm, trò nhỏ, tiền bạc, loa phường
//   nature    chim, dế, ếch, ve, giọt mưa, sấm
//   street    máy xe, xe đạp, người rì rầm
//   draw      danh mục các tiếng ở trên, worker vẽ ở luồng riêng, store cất lại
//   mixer     bàn trộn, bật tắt, to nhỏ từng đường
//   air, wild, reader   tiếng nền, tiếng chim dế, đọc một câu
// Lúc nào thì phát tiếng gì nằm ở src/play/hear.js.
import { createAir } from './air.js';
import { NAMES } from './chimes.js';
import { createMixer } from './mixer.js';
import { createReader } from './reader.js';
import { GROUND, KINDS } from './steps.js';
import { createStore } from './store.js';
import { createWild } from './wild.js';

const SMALL = ['tin', 'len', 'xuong', 'tien', 'ao'], // hay tới cùng lúc với một tiếng khác nên phải nhường
  TAP = ['nut', 'chon', 'mo', 'dong'];

export function createSound() {
  const M = createMixer(),
    store = createStore(),
    air = createAir(M, store),
    read = createReader(M, store),
    watch = [],
    S = { level: M.level, turn: M.turn, duck: M.duck, read, air: air.set, wild: createWild(M, store) };
  let foot = 0,
    told = -1e9,
    aloud = null; // câu đang tự đọc
  Object.defineProperty(S, 'on', { get: () => M.on });
  Object.defineProperty(S, 'ready', { get: M.ready }); // đang bật, và trình duyệt đã cho phát
  Object.defineProperty(S, 'talking', { get: () => !!aloud });
  /* Lấy một tiếng trong kho ra phát, chưa có thì vẽ. Loa chưa mở thì khỏi vẽ */
  const put = (line, o, what, ...args) => M.ready() && M.soon(store.get(what, ...args), line, o);

  S.set = on => {
    M.set(on);
    for (const f of watch) f(on);
    if (on) setTimeout(() => S.play('tin'), 90); // kêu một tiếng cho biết là đã bật
  };
  /* f được gọi mỗi khi bật hay tắt tiếng */
  S.watch = f => watch.push(f);

  /* Loa vừa mở thì nhờ vẽ sẵn những tiếng hay dùng, lúc cần là có ngay */
  M.onwake = () => {
    for (const name of NAMES) store.get('hieu', name, 0);
    for (const run of [false, true]) for (const kind in GROUND) for (let n = 0; n < KINDS; n++) store.get('buoc', kind, run, n);
    for (let n = 0; n < 7; n++) store.get('but', n);
  };

  /* Một tiếng trong src/sound/chimes.js. k: bấm trúng lần thứ mấy */
  S.play = (name, k = 0) => {
    const now = performance.now();
    if (SMALL.includes(name) && now - told < 260) return;
    if (!TAP.includes(name)) told = now;
    put('nut', {}, 'hieu', name, k);
  };
  /* Một nốt đàn, n là số nửa cung tính từ nốt Đô giữa */
  S.note = (n, gain = 1) => put('nut', { gain }, 'not', n);
  /* Một bước chân trên mặt đất loại kind */
  S.step = (kind, { run = false, gain = 1, pan = 0 } = {}) => {
    foot = (foot + 1 + Math.floor(Math.random() * (KINDS - 1))) % KINDS; // không bao giờ trùng bước vừa rồi
    const o = {
      gain: gain * (0.86 + Math.random() * 0.24),
      pan: pan + (foot % 2 ? 0.07 : -0.07),
      rate: 0.95 + Math.random() * 0.1,
    };
    put('buoc', o, 'buoc', kind, run, foot);
  };
  /* Cho nghe thử một đường lúc đang kéo thanh to nhỏ. who: giọng của người nói thử */
  S.sample = (k, who) => {
    if (k === 'buoc') for (const ms of [0, 300, 600]) setTimeout(() => S.step('gach'), ms);
    else if (k === 'noi') S.speak('Ăn cơm chưa con?', who, { speed: 36 });
    else if (k === 'canh') put('canh', {}, 'chim', 'cu', 0);
    else S.play('duoc');
  };
  S.thunder = gain => put('canh', { gain, pan: Math.random() - 0.5 }, 'sam', Math.floor(Math.random() * 4));
  /* Tự đọc một câu từ đầu tới cuối, câu mới thay câu cũ */
  S.speak = (line, who, o) => {
    aloud = M.ready() ? read(line, who, o) : null;
  };
  S.hush = () => {
    aloud = null;
  };
  S.tick = dt => {
    if (!M.ready()) return;
    air.step(dt);
    aloud?.tick(dt);
    if (aloud?.done) aloud = null;
  };
  return S;
}
