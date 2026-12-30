// Tay lái: xoay nhanh hay chậm, đi nhanh hay chậm. Chuột và ngón tay có số gốc riêng, người chơi chỉnh thêm trong phần Cài đặt.
const NAME = 'thi-tran-canh-buom:tay';
const touch = !!globalThis.matchMedia?.('(pointer: coarse)').matches || /[?&]touch/.test(globalThis.location?.search || '');

/*
 * drag   kéo một điểm ảnh thì xoay bao nhiêu
 * keys   giữ phím Q, R thì mỗi giây xoay bao nhiêu
 * swing  lúc đi, máy quay tự vòng ra sau lưng nhanh nhất chừng này mỗi giây
 * body   người xoay mình theo hướng đi
 * orbit  kéo để xoay khi nhìn từ trên cao
 * step   giữ nút xoay trên thanh dưới cùng
 * pace   bước chân
 */
const BASE = touch
  ? { drag: 0.0029, keys: 1.05, swing: 0.62, body: 6.5, orbit: 0.36, step: 0.7, pace: 0.88 }
  : { drag: 0.0039, keys: 1.25, swing: 0.9, body: 8, orbit: 0.5, step: 0.85, pace: 1 };
export const LIMIT = { turn: [0.4, 1.6], walk: [0.6, 1.4] };

let saved = {};
try {
  saved = JSON.parse(localStorage.getItem(NAME)) || {};
} catch {
  /* chưa lưu bao giờ, hoặc trình duyệt chặn */
}
const own = k => Math.min(LIMIT[k][1], Math.max(LIMIT[k][0], +saved[k] || 1));

export const feel = {
  turn: own('turn'), // người chơi chỉnh: 1 là như gốc
  walk: own('walk'),
  set(k, v) {
    feel[k] = v;
    try {
      localStorage.setItem(NAME, JSON.stringify({ turn: feel.turn, walk: feel.walk }));
    } catch {
      /* không lưu được thì chỉ dùng cho lần này */
    }
  },
};
for (const k of ['drag', 'keys', 'swing', 'orbit', 'step']) Object.defineProperty(feel, k, { get: () => BASE[k] * feel.turn });
Object.defineProperty(feel, 'body', { get: () => BASE.body * Math.sqrt(feel.turn) });
Object.defineProperty(feel, 'pace', { get: () => BASE.pace * feel.walk });
