// Sáu nút ở góc phải: sổ tay, bản đồ, tủ đồ, nhìn từ trên, nhìn bằng mắt mình, cài đặt.
import { $, h, icon } from './dom.js';

export function createNav(app) {
  const root = $('#nut'),
    N = {};
  const LIST = [
    ['book', 'so', 'Sổ tay', 'N'],
    ['map', 'ban', 'Bản đồ', 'M'],
    ['dress', 'ao', 'Tủ đồ', 'T'],
    ['view', 'tren', 'Từ trên cao', 'V'],
    ['eye', 'mat', 'Mắt mình', 'F'],
    ['esc', 'chinh', 'Cài đặt', ''],
  ];
  const RUN = {
    book: () => (app.mode === 'ngam' ? app.everyone() : app.notebook()),
    map: () => app.map(),
    view: () => app.view.toggle(),
    eye: () => app.view.eye(),
    esc: () => app.settings(),
    purse: () => app.purse(),
    dress: () => app.wardrobe(),
  };
  const btn = {};
  for (const [k, ic, text, key] of LIST) {
    btn[k] = h('button', {
      type: 'button',
      title: key ? `${text} (${key})` : text,
      'aria-label': text,
      onclick: e => {
        if (e.detail) btn[k].blur();
        RUN[k]();
      },
      html: `${icon(ic, 24)}<span>${text}</span>${key ? `<kbd>${key}</kbd>` : ''}`,
    });
    root.append(btn[k]);
  }
  /* Phím bấm khi đang đi dạo */
  N.key = k => {
    if (k === 'act') {
      if (app.hud.now) app.sound.play('nut');
      app.hud.now?.run();
      return true;
    }
    if (!RUN[k]) return false;
    app.sound.play('nut');
    RUN[k]();
    return true;
  };
  N.update = () => {
    const high = app.view.high,
      watch = app.mode === 'ngam';
    btn.view.setAttribute('aria-pressed', String(high));
    btn.eye.setAttribute('aria-pressed', String(!high && app.cam.first));
    btn.eye.hidden = high;
    btn.view.hidden = btn.dress.hidden = watch;
    btn.book.querySelector('span').textContent = watch ? 'Mọi người' : 'Sổ tay';
  };
  return N;
}
