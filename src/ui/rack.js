// Kệ đồ: một hàng ngăn ở trên, dưới là từng món thành ô, bấm vào thì thấy ngay trên người. Tủ đồ, cửa hàng và nhà của bạn cùng dùng.
import { $, h } from './dom.js';

/*
 * tabs: [{ k, ten }], tab: ngăn đang mở, turn(k): đổi ngăn
 * cards: [{ id, ten, note, hinh, on: đang chọn, cua: của bạn rồi, run }]
 * top, more: những gì nằm trên và dưới các ô
 */
export const rack = ({ tabs, tab, turn, cards, top = null, more = null }) =>
  h(
    'div',
    { class: 'ke-do' },
    tabs.length > 1 &&
      h(
        'div',
        { class: 'the', role: 'tablist' },
        tabs.map(({ k, ten }) =>
          h(
            'button',
            { type: 'button', role: 'tab', 'data-o': 'ngan.' + k, 'aria-selected': String(k === tab), onclick: () => turn(k) },
            ten,
          ),
        ),
      ),
    h(
      'div',
      { class: 'giay', role: 'tabpanel' },
      top,
      cards.length > 0 &&
        h(
          'div',
          { class: 'cac-o' },
          cards.map(o =>
            h(
              'button',
              { type: 'button', class: o.cua ? 'cua' : '', 'data-o': o.id, 'aria-pressed': String(!!o.on), onclick: o.run },
              h('span', { class: 'hinh', html: o.hinh }),
              h('b', {}, o.ten),
              o.note && h('small', {}, o.note),
            ),
          ),
        ),
      more,
    ),
  );

/* Vẽ lại cả tờ giấy mà ô đang chọn bằng bàn phím vẫn còn được chọn */
export function keepFocus(draw) {
  const at = document.activeElement?.dataset?.o;
  draw();
  if (at) $(`#bang [data-o="${at}"]`)?.focus({ preventScroll: true });
}

/* Danh sách chỗ bán, mỗi chỗ một dòng, bấm thì đi tới */
export const sellers = (app, title, L = app.shops.list()) =>
  L.length > 0 &&
  h(
    'section',
    { class: 'cho-ban' },
    h('h3', {}, title),
    h(
      'ul',
      { class: 'ds' },
      L.map(o =>
        h(
          'li',
          {},
          h('div', {}, h('b', {}, o.ten), h('small', {}, o.note)),
          o.co && h('button', { type: 'button', class: 'nut', onclick: () => app.shops.go(o) }, 'Đi tới'),
        ),
      ),
    ),
  );
