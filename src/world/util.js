// Vài phép tính nhỏ dùng chung
import { CAST } from '../../data/residents.js';

export const ME = CAST.length; // số của người chơi, đứng sau hết mọi người dân
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const wrap = d => {
  d %= 6.28319;
  return d > Math.PI ? d - 6.28319 : d < -Math.PI ? d + 6.28319 : d;
};
export const turn = (a, b, k) => a + wrap(b - a) * k; // xoay dần từ góc a tới góc b theo đường ngắn nhất
export const smooth = t => t * t * (3 - 2 * t);
