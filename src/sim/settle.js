// Người ở các vùng quanh Phố Cũ: giờ này đang ở đâu, vui hay buồn, ai đã dọn tới.
// Phần mô phỏng chỉ chạy cho Phố Cũ, nên họ được ghép vào sau mỗi giờ và gỡ ra trước khi chạy giờ kế tiếp.
import { CAST, NATIVES } from '../../data/residents.js';
import { clamp } from './base.js';
import { households } from './growth.js';
import { home, outing } from './outing.js';
import { R } from './rng.js';

const NEW = CAST.slice(NATIVES),
  HOME = {}; // những người ở chung một nhà
for (const c of NEW) (HOME[c.home] ??= []).push(c);

/* Chỗ đứng lúc h giờ: 'v|số người|mục trong lịch', hoặc 'v|số người|nha' là ở nhà. Nhà ở Xóm Mới thì thêm số nhà */
function placeOf(c, h, no) {
  const k = c.lich.findLastIndex(s => s.h <= h);
  return k < 0 || c.lich[k].cho === 'nha' ? homeOf(c, no) : `v|${c.id}|${k}`;
}
const homeOf = (c, no) => `v|${c.id}|nha${no ? '|' + no : ''}`;

/* Vui sẵn hay buồn sẵn tùy ngày, cộng với chuyện bạn vừa làm cho họ. Chuyện đó nguôi dần sau bốn ngày */
function moodOf(S, id) {
  const [v, day] = S.me?.tam?.[id] || [0, 0];
  return clamp(Math.round(2 + R(S.seed, id, S.day, 'tam') * 22 + v * Math.max(0, 1 - (S.day - day) / 4)), -100, 100);
}
function family(c) {
  const rel = {};
  let love = -1;
  for (const o of HOME[c.home]) {
    if (o === c) continue;
    const pair = c.mark && c.mark === o.mark;
    if (pair) love = o.id;
    rel[o.id] = { a: 64 + ((c.id * 7 + o.id * 3) % 20), k: 95, r: 0, c: 0, t: pair ? 'vc' : 'gd' };
  }
  return { rel, love, lt: love < 0 ? '' : 'vc' };
}

/* Gỡ ra, để phần mô phỏng chỉ thấy người Phố Cũ */
export function leave(S) {
  if (S.p.length > NATIVES) S.p.length = NATIVES;
  home(S);
  return S;
}
/* Ghép vào. Giờ vừa chạy xong là giờ trước S.hour */
export function settle(S) {
  leave(S);
  const h = (S.hour + 23) % 24,
    here = households(S);
  for (const c of NEW) {
    const no = c.vung === 'moi' ? here.indexOf(c.nha) + 1 : 0,
      away = c.vung === 'moi' && !no; // chưa dọn tới
    S.p.push({
      job: c.job,
      boss: -1,
      home: homeOf(c, no),
      $: c.age < 18 ? 40 : Math.round(700 + R(S.seed, c.id, 'tien') * 5200),
      mood: moodOf(S, c.id),
      sick: 0,
      pl: away ? `v|${c.id}|xa` : S.w === 'bao' ? homeOf(c, no) : placeOf(c, h, no),
      ...family(c),
      mem: [],
      know: {},
      ls: 0,
      mc: 0,
      dc: 0,
      xa: away ? 1 : 0,
    });
  }
  outing(S, h);
  return S;
}
