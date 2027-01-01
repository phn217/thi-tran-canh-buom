// Tờ giấy trượt ra khi mở sổ tay, bản đồ, hồ sơ người. Mỗi lúc chỉ có một tờ.
import { $, h, show, icon } from './dom.js';

export function createPanel(app) {
  const box = $('#bang'),
    P = { active: false, id: '' };
  let back = null,
    onclose = null;

  /* P.open('ban-do', 'Bản đồ', nội dung, { rong: true, xong: hàm gọi khi đóng, them: nút đặt thêm cạnh nút đóng, chan: phần nằm yên ở đáy }) */
  P.open = (id, title, body, { rong = false, sub = '', xong = null, hinh = '', khoa = false, them = null, chan = null } = {}) => {
    const again = P.active && P.id === id,
      y = again ? $('.than', box)?.scrollTop : 0;
    if (!P.active) {
      back = document.activeElement;
      app.sound.play('mo');
    }
    if (P.active && !again) onclose?.();
    P.active = true;
    P.id = id;
    onclose = xong;
    box.className = `${id}${rong ? ' rong' : ''}`;
    box.replaceChildren(
      h(
        'header',
        {},
        hinh && h('span', { html: hinh }),
        h('div', {}, h('h2', { tabIndex: -1 }, title), h('p', { hidden: !sub }, sub)),
        them,
        !khoa && h('button', { type: 'button', class: 'x', 'aria-label': 'Đóng', html: icon('dong', 20), onclick: P.close }),
      ),
      h('div', { class: 'than' }, body),
      chan || '',
    );
    show(box);
    P.locked = khoa;
    $('.than', box).scrollTop = y;
    if (!again) $('h2', box).focus({ preventScroll: true });
    app.input?.clear();
  };
  /* Đổi tựa mà giữ nguyên nội dung */
  P.head = (title, sub = '') => {
    $('h2', box).textContent = title;
    const p = $('header p', box);
    p.textContent = sub;
    p.hidden = !sub;
  };
  P.close = () => {
    if (!P.active) return;
    app.sound.play('dong');
    P.active = false;
    P.id = '';
    show(box, false);
    const f = onclose;
    onclose = null;
    f?.();
    back?.focus?.({ preventScroll: true });
  };
  P.key = k => {
    if (!P.active) return false;
    if (k === 'esc' && !P.locked) P.close();
    return true;
  };
  /* Bấm tên một người ở bất cứ đâu thì mở hồ sơ người đó */
  addEventListener('click', e => {
    const b = e.target.closest?.('[data-person]');
    if (b) app.person(+b.dataset.person);
  });
  return P;
}
