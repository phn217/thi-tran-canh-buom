// Nhà đất của bạn. Lưu trong S.me.dat, mỗi chỗ một mã như data/property.js:
//   d ngày mua, g giá lúc mua, t màu tường, m kiểu mái, do những món trang trí (1 đang bày, 0 cất đi)
//   x đã cất gì trên đất, n ngày cất xong, h ngày hái rau gần nhất, e việc của bạn đã làm nên chỗ này (lúc mua, hoặc lúc cất)
import { BACK, GUESTS, HALF, NEW_HOME, PROPERTY, USES } from '../../data/property.js';

export const owned = S => S.me?.dat || {};
/* 'ban' đang bán, 'trong' của bạn mà còn trống, 'dang' đang cất, còn lại là đã thành cái gì: nha, vuon, quan, tro */
export function stateOf(S, id, day = S.day) {
  const o = owned(S)[id];
  if (!o) return 'ban';
  if (PROPERTY[id].nha) return 'nha';
  return !o.x ? 'trong' : day >= o.n ? o.x : 'dang';
}
/* Chỗ nào của bạn đang là thứ này (nha, quan, tro, vuon): mã, hoặc ''. Có hai căn nhà thì lấy căn đang ở */
export function mineAs(S, use) {
  const L = Object.keys(owned(S)).filter(id => stateOf(S, id) === use);
  return (use === 'nha' && L.find(id => id === S.me.f?.nha)) || L[0] || '';
}
/* Căn nhà ở chỗ này đang trông ra sao: { w, cao, t, m } */
export const homeLook = (S, id) => {
  const { t, m } = owned(S)[id] || {},
    base = PROPERTY[id].nha || NEW_HOME;
  return { ...base, t: t || base.t, m: m || base.m };
};
/* Còn mấy ngày nữa thì rau tới lứa, 0 là hái được rồi */
export const growing = (S, id) => {
  const { h, n } = owned(S)[id];
  return Math.max(0, (h ?? n) + USES.vuon.lua - S.day);
};
/* Những chỗ đã mở cửa vào ngày day, và sinh lời: [mã, mỗi sáng bao nhiêu nghìn] */
export const income = (S, day = S.day) =>
  Object.keys(owned(S))
    .map(id => [id, USES[stateOf(S, id, day)]?.loi || 0])
    .filter(([, m]) => m);
/* Bán lại thì được bao nhiêu */
export function worth(S, id) {
  const o = owned(S)[id];
  return Math.round((o.g * BACK + (o.x ? USES[o.x].gia * HALF : 0)) / 10) * 10;
}
/* Tiền lời của ngày hôm qua về tới tay mỗi sáng, nhớ lại mười hai lần gần nhất để ghi trong ví */
export function rent(S) {
  const sum = income(S, S.day - 1).reduce((m, [, v]) => m + v, 0);
  if (!sum) return;
  S.me.$ += sum;
  S.me.loi = [...(S.me.loi || []), [S.day, sum]].slice(-12);
}

/* Điểm cách giữa miếng đất x theo bề ngang, z ra phía trước, nằm đâu trong vùng: [u, v] */
export function yardAt({ u, v, q }, x, z) {
  const c = Math.cos(q),
    s = Math.sin(q);
  return [u + x * c + z * s, v - x * s + z * c];
}
/* Khách ghé chỗ của bạn lúc này: những chỗ đứng còn dùng được, xem src/sim/outing.js */
export function guestsOf(S, id) {
  const V = GUESTS[stateOf(S, id)];
  if (!V) return null;
  const have = owned(S)[id].do || {};
  return { ...V, cho: V.cho.map(o => (o[4]?.can && !have[o[4].can] ? null : o)) };
}
