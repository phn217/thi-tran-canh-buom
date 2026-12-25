// Phiếu khai báo tạm trú: đặt tên, chọn xưng hô, áo, tóc, nón. Người đứng ở bến xe đổi theo ngay khi chọn.
import { $, h, show } from './dom.js';
import { portrait } from './face.js';
import { MINE } from '../../data/looks.js';
import { KIEU_TOC, MAU_AO } from '../../data/chat.js';

const HATS = { '': 'Không đội', la: 'Nón lá', luoi: 'Nón lưỡi trai' },
  HAIR = { '#231a18': 'Đen', '#5a2f1d': 'Nâu', '#c98a3f': 'Vàng nắng', '#d8377a': 'Hồng hoa giấy' };
export const START = {
  ten: '',
  g: 'f',
  ao: MINE.ao[0],
  quan: '#2f3a44',
  da: '#edc4a0',
  toc: 'bob',
  mautoc: MINE.mautoc[0],
  non: '',
  cao: 1,
  map: 1,
  gia: 0,
};
export const skinOf = me => ({ ...START, ...me });

export function createForm(app) {
  const box = $('#phieu');
  /* change(me) gọi mỗi khi đổi dáng, trả về lời hứa có thông tin cuối cùng, hoặc null nếu quay lại */
  return function open(change) {
    const me = { ...START };
    return new Promise(done => {
      const name = h('input', {
          type: 'text',
          id: 'ten-ban',
          maxLength: 14,
          autocomplete: 'off',
          placeholder: 'Ví dụ: Mai',
          'aria-describedby': 'loi-ten',
        }),
        warn = h('p', { id: 'loi-ten', class: 'loi-nhap', role: 'alert', hidden: true });
      const group = (key, title, set, draw) => {
        const items = Object.entries(set).map(([v, text]) =>
          h(
            'label',
            { title: text },
            h('input', {
              type: 'radio',
              name: key,
              value: v,
              checked: me[key] === v,
              onchange: () => {
                me[key] = v;
                paint();
              },
            }),
            draw(v, text),
          ),
        );
        return h('fieldset', { class: key }, h('legend', {}, title), h('div', {}, items));
      };
      const word = (v, text) => h('span', { class: 'chu' }, text),
        color = (v, text) => h('span', { class: 'mau-chon', style: `background:${v}`, 'aria-label': text });
      const hair = v => {
        const e = h('span', { class: 'toc-mau' });
        e.dataset.v = v;
        return e;
      };
      const paint = () => {
        for (const e of box.querySelectorAll('.toc-mau'))
          e.innerHTML = portrait({ ...me, toc: e.dataset.v, non: '' }, { size: 46, vui: 0.6 });
        change(me);
      };
      const go = e => {
        e?.preventDefault();
        const t = name.value
          .trim()
          .replace(/[<>&"{}|]/g, '')
          .replace(/\s+/g, ' ');
        if (!t) {
          warn.textContent = 'Viết một cái tên để người ta còn biết đường gọi bạn.';
          show(warn);
          name.setAttribute('aria-invalid', 'true');
          name.focus();
          return;
        }
        me.ten = t[0].toLocaleUpperCase('vi') + t.slice(1);
        name.blur();
        show(box, false);
        done(me);
      };
      const form = h(
        'form',
        { onsubmit: go, noValidate: true },
        h(
          'header',
          {},
          h('h2', {}, 'Phiếu khai báo tạm trú'),
          h('p', {}, 'Ông Khôi, tổ trưởng dân phố, cần bạn điền trước khi xuống xe.'),
        ),
        h('div', { class: 'o-ten' }, h('label', { htmlFor: 'ten-ban' }, 'Tên gọi ở nhà'), name, warn),
        group('g', 'Tụi nhỏ gọi bạn là', { f: 'Chị', m: 'Anh' }, word),
        group('ao', 'Áo', MAU_AO, color),
        group('toc', 'Tóc', KIEU_TOC, hair),
        group('mautoc', 'Màu tóc', HAIR, color),
        group('non', 'Nón', HATS, word),
        h(
          'div',
          { class: 'cuoi' },
          h(
            'button',
            {
              type: 'button',
              class: 'nut',
              onclick: () => {
                show(box, false);
                done(null);
              },
            },
            'Quay lại',
          ),
          h('button', { type: 'submit', class: 'nut hong' }, 'Xuống xe'),
        ),
      );
      box.replaceChildren(form);
      show(box);
      box.scrollTop = 0;
      paint();
      if (!app.touch) name.focus({ preventScroll: true });
    });
  };
}
