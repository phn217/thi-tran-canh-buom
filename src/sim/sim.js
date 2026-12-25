// Bộ mô phỏng: một giờ của thị trấn chạy như thế nào. Hoàn toàn bằng luật, không có gì ngẫu nhiên ngoài hạt giống.
// Trạng thái S là dữ liệu thuần, sao chép được bằng JSON. Mỗi mảng luật nằm ở một tệp riêng cùng thư mục.
import { dawn, dusk } from './day.js';
import { whereTo } from './going.js';
import { trade } from './money.js';
import { incidents } from './quarrel.js';
import { mingle } from './chatting.js';

export { rel, bizOf } from './base.js';
export { traits, calendar, weather, newWorld } from './world.js';

/* Chạy một giờ. io.log nhận các sự kiện, io.over là những chuyện đã bị đổi, io.acts là việc bạn làm */
export function stepHour(S, io) {
  const h = S.hour;
  S.talk = [];
  if (h === 5) dawn(S, io);
  if (h >= 5)
    S.p.forEach((_, i) => {
      S.p[i].pl = whereTo(S, i, h);
    });
  else
    S.p.forEach(p => {
      p.pl = p.home;
    });
  if (h >= 6 && h < 22) {
    trade(S);
    incidents(S, io);
    mingle(S, io);
  }
  if (h === 21) dusk(S, io);
  io.acts?.(S, io); // việc bạn vừa làm trong giờ này
  if (++S.hour === 24) {
    S.hour = 0;
    S.day++;
  }
}
