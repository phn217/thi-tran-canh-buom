// Ngẫu nhiên theo khóa: cùng hạt giống và cùng khóa luôn cho cùng một số.
// Nhờ vậy đổi chuyện của người này không xáo trộn vận may của người khác.
const cache = new Map();
function str(s) {
  let h = cache.get(s);
  if (h !== undefined) return h;
  h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  cache.set(s, (h |= 0));
  return h;
}
export function R(seed, ...keys) {
  let h = seed | 0;
  for (const k0 of keys) {
    let k = typeof k0 === 'string' ? str(k0) : k0 | 0;
    k = Math.imul(k, 0xcc9e2d51);
    k = (k << 15) | (k >>> 17);
    h ^= Math.imul(k, 0x1b873593);
    h = (h << 13) | (h >>> 19);
    h = (Math.imul(h, 5) + 0xe6546b64) | 0;
  }
  h ^= keys.length;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
/* Logarit và lũy thừa chỉ dùng phép tính cơ bản, để mọi trình duyệt ra cùng một kết quả */
export function ln(x) {
  let k = 0;
  while (x < 0.75) {
    x *= 2;
    k--;
  }
  while (x >= 1.5) {
    x /= 2;
    k++;
  }
  const y = (x - 1) / (x + 1),
    z = y * y;
  return 2 * y * (1 + z * (1 / 3 + z * (1 / 5 + z * (1 / 7 + z * (1 / 9 + z / 11))))) + k * 0.6931471805599453;
}
export const drawR = (u, w) => ln(u + 1e-12) / w; // bốc thăm có trọng số: ai cao nhất thì thắng
export const pow17 = x => {
  const a = Math.sqrt(x),
    b = Math.sqrt(Math.sqrt(a));
  return x * a * b * Math.sqrt(b);
};
export const pickR = (arr, r) => arr[Math.min(arr.length - 1, Math.floor(r * arr.length))];
export function mulberry(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
