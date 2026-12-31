// Từ những món đang mặc ra vẻ ngoài của bạn. Món bán ở đâu, giá bao nhiêu thì xem data/clothes.js.
import { CLOTHES } from '../../data/clothes.js';

/* Lúc mới xuống xe */
export const START = {
  ten: '',
  g: 'f',
  ao: '#d8377a',
  quan: '#2f3a44',
  da: '#edc4a0',
  toc: 'bob',
  mautoc: '#231a18',
  non: '',
  cao: 1,
  map: 1,
  gia: 0,
};
/* Mọi thứ có thể mặc thêm lên người, lúc chưa mặc gì. Màu thì ghi mã màu, có hay không thì ghi 1 hoặc 0 */
export const BARE = {
  tay: 0, // tay dài
  soc: '', // sọc màu gì
  sao: 0, // ngôi sao trước ngực
  bong: 0, // bông nhỏ trên áo
  somi: 0,
  baba: 0,
  trum: 0, // mũ trùm sau gáy
  cavat: '',
  khoac: '', // áo khoác
  mua: '', // áo mưa
  coc: 0, // quần lửng
  vay: '',
  bi: 0, // chấm bi trên váy
  yem: '', // quần yếm
  dai: 0, // áo dài
  tap: '',
  maunon: '',
  kinh: 0,
  ram: 0,
  tim: 0,
  rau: 0,
  khan: 0,
  khanlen: '',
  ran: 0,
  balo: '',
  tui: '',
  gui: 0,
  canh: '',
  vien: 0, // viền đen của cánh bướm
};
/* Thứ tự mặc: món sau đè lên món trước. Mặc nguyên bộ thì thôi áo và quần, còn áo khoác vẫn mặc chồng lên được */
const ORDER = ['quan', 'ao', 'bo', 'khoac', 'non', 'kinh', 'co', 'lung'];
export const MUST = ['ao', 'quan']; // hai chỗ này không để trống được

/*
 * me.mac = { chỗ mặc: mã món }. Không ghi gì thì vẫn là đồ lúc mới tới, ghi '' là để trống.
 * own(id): món này có được mặc không, ví dụ quay lại lúc chưa mua thì không mặc nữa
 */
export function outfit(me, own = () => true) {
  const on = me?.mac || {},
    L = { ...START, ...BARE, ...me };
  delete L.mac;
  const wear = slot => CLOTHES[on[slot]]?.cho === slot && own(on[slot]) && CLOTHES[on[slot]].mac;
  const whole = !!wear('bo');
  if (on.non === '') L.non = '';
  for (const slot of ORDER) {
    if (whole && MUST.includes(slot)) continue;
    const mac = wear(slot);
    if (mac) Object.assign(L, mac);
  }
  return L;
}
/* Mặc thử hoặc mặc luôn một món: trả về bộ đồ mới. Mặc áo hay quần thì cởi nguyên bộ ra */
export function put(on, id) {
  const { cho } = CLOTHES[id],
    next = { ...on, [cho]: id };
  if (MUST.includes(cho)) delete next.bo;
  return next;
}
/* Cởi ra. Áo và quần thì trở lại đồ lúc mới tới */
export function off(on, slot) {
  const next = { ...on };
  if (slot === 'non') next.non = '';
  else delete next[slot];
  return next;
}
