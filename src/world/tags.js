// Công tắc của những thứ lúc có lúc không: rạp cưới, bàn ghế quán đang mở, công trình bạn đã xây.
// TAGS.rap là true thì rạp cưới đang dựng: người đi phải tránh, máy quay phải né.
export const TAGS = {};

/* Mọi vật cản, mái che, mặt sàn khai báo bên trong fn đều mang công tắc này */
let now;
export const tagNow = () => now;
export function withTag(tag, fn) {
  const was = now;
  now = tag;
  try {
    return fn();
  } finally {
    now = was;
  }
}
export const lit = o => !o.tag || !!TAGS[o.tag];
