// Nhịp chân: đi càng nhanh thì bước càng dài. Chỗ vẽ đôi chân và chỗ phát tiếng bước dùng chung, nên chân vừa chạm đất là nghe thấy.
import { clamp } from './util.js';

const ROUND = Math.PI * 2; // một vòng là xong một bước trái và một bước phải

export const walking = p => !p.ride && p.v > 0.06;
export const running = v => clamp((v - 2.1) / 1.1, 0, 1); // 0 là đi, 1 là chạy hết sức
/* Nhịp chân của p sau dt giây nữa. Đứng lại thì về 0, để lúc đi tiếp lại bắt đầu từ chân trái. tall: cao bao nhiêu so với người lớn */
export const stride = (p, dt, tall) =>
  walking(p) ? (p.step || 0) + (p.v * dt * ROUND) / (0.58 * tall * (1 + running(p.v) * 0.5)) : 0;

const passed = (a, b, at) => Math.floor((b - at) / ROUND) > Math.floor((a - at) / ROUND);
/* Nhịp chân đi từ a tới b thì chân nào vừa chạm đất: 'trai', 'phai', hoặc để trống */
export const landed = (a, b) => (passed(a, b, ROUND / 4) ? 'trai' : passed(a, b, (ROUND * 3) / 4) ? 'phai' : '');
