// Bước vào một vùng mới thì dựng tấm bảng tên lên. Đi hết mười sáu ô của một vùng thì báo một tiếng.
import { $, show } from '../ui/dom.js';
import { REGION } from '../../data/regions.js';
import { byName } from '../../data/residents.js';
import { tilesOf } from '../world/area.js';

const STAY = 3.6; // giây

export function createNews(app) {
  const sign = $('#vung');
  let timer = 0;
  /* Tấm bảng tên vùng */
  app.sign = (name, note) => {
    $('b', sign).textContent = name;
    $('span', sign).textContent = note;
    show(sign, false);
    void sign.offsetWidth;
    show(sign);
    clearTimeout(timer);
    timer = setTimeout(() => show(sign, false), STAY * 1000);
  };
  app.onRegion = k => {
    const { ten, ta } = REGION[k],
      n = app.folk.of(k).length;
    app.sign(
      ten,
      n ? `Vùng thứ ${app.explore.known.size}, có ${n} người ở đây` : `Vùng thứ ${app.explore.known.size}, đất còn trống`,
    );
    app.sound.play('duoc');
    app.hud.toast({ hinh: app.pictures.crop(k, 76), text: ta, sec: 7, onclick: () => app.map(k) });
    app.story.refill();
    app.save();
    setTimeout(app.promote, STAY * 1000);
  };
  /* Đi đủ chín vùng, đủ người thì thị trấn lên thị xã. Mỗi ván chỉ có một lần */
  app.promote = () => {
    const G = app.game,
      n = app.folk.total();
    if (G.flags.thixa || !app.folk.full()) return;
    G.act({
      s: 'thixa',
      fx: [['nho', 'thixa', G.day], ...['Ông Khôi', 'Ông Cả', 'Bà Sáu', 'Dì Năm'].map(who => ['vui', who, 40])],
      txt: 'Thị trấn Cánh Bướm lên thị xã.',
      h: 'Cánh Bướm lên thị xã',
      ten: 'Lên thị xã',
      tag: 'lam',
      thu: 'Bữa có giấy lên thị xã, ông Khôi đọc trên loa ba lần, lần nào cũng nhắc tên con.',
      w: 92,
    });
    app.sign('Thị xã Cánh Bướm', `9 vùng, ${n} người. Giấy huyện gởi về sáng nay`);
    app.sound.play('trung');
    app.save();
    const say = () =>
      app.hud.toast({
        face: byName['Ông Khôi'],
        text: 'Ông Khôi: Lên thị xã rồi! Để tôi đọc lại cho bà con nghe lần nữa.',
        kind: 'len',
        sec: 9,
      });
    setTimeout(say, STAY * 1000); // chờ tấm bảng hạ xuống rồi ông mới đọc
  };
  /* Vừa mở thêm mấy ô trên bản đồ */
  app.ontile = tiles => {
    for (const k of app.explore.known) {
      if (k === 'pho' || !app.explore.full(k) || !tilesOf(k).some(t => tiles.includes(t))) continue;
      app.hud.toast({
        hinh: app.pictures.crop(k, 76),
        text: `Bạn đã đi hết ${REGION[k].ten}`,
        sec: 6,
        onclick: () => app.map(k),
      });
      app.property.offer(k);
    }
  };
}
