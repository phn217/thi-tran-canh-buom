// Màn mở đầu: thị trấn xoay chậm phía sau, ba lối vào.
import { $, h, icon, show } from './dom.js';

export function createTitle(app) {
  const box = $('#mo-dau');
  /* Nút tắt bật tiếng, để ai đang ở chỗ cần yên lặng thì tắt trước khi vào */
  const quiet = h('button', { type: 'button', class: 'link', onclick: () => app.sound.set(!app.sound.on) }),
    label = on => {
      quiet.innerHTML = `${icon('loa', 18)}<span>${on ? 'Tắt tiếng' : 'Bật tiếng'}</span>`;
    };
  app.sound.watch(label);
  label(app.sound.on);
  /* saved: ván đang chơi dở, nếu có. Trả về 'moi', 'tiep' hoặc 'ngam' */
  return function open(saved) {
    return new Promise(done => {
      const button = (cls, key, text) =>
        h(
          'button',
          {
            type: 'button',
            class: 'nut ' + cls,
            onclick: () => {
              show(box, false);
              done(key);
            },
          },
          text,
        );
      const again = saved && button('hong to', 'tiep', `Chơi tiếp ngày ${saved.stay}, ${saved.ten}`);
      const start = button(saved ? 'to' : 'hong to', 'moi', saved ? 'Chơi lại từ đầu' : 'Xuống xe');
      const look = button('to', 'ngam', 'Chỉ ngắm thị trấn');
      box.replaceChildren(
        h('div', { class: 'bien' }, h('h1', {}, h('span', {}, 'Thị trấn'), h('span', {}, 'Cánh Bướm'))),
        h(
          'div',
          { class: 'giay-moi' },
          h(
            'p',
            { class: 'dan' },
            'Một trăm người đang sống ở đây. Bốn ngày nữa có một đám cưới còn thiếu tiền. Bạn vừa xuống xe.',
          ),
          h('div', { class: 'loi-vao' }, again, start, look),
          h(
            'div',
            { class: 'duoi-giay' },
            h('p', { class: 'nho' }, app.touch ? 'Kéo để xoay thị trấn' : 'Kéo chuột để xoay thị trấn'),
            quiet,
          ),
        ),
      );
      show(box);
      (again || start).focus({ preventScroll: true });
    });
  };
}
