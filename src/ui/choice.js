// Vài cách để chọn một: mỗi cách một tấm hình, mũi tên trên bàn phím thì đổi cách. Dùng cho lô đất trống và đất của bạn.
import { h } from './dom.js';

/*
 * items: [{ id, ten, note, anh }]. run(id): vừa chọn cách này. now: cách đang chọn sẵn.
 * Trả về khung các thẻ, khung.pick(id) là chọn thẻ đó
 */
export function choice(label, items, run, now = null) {
  const cards = {},
    box = h('div', { class: 'ba-the' + (items.length > 3 ? ' bon' : ''), role: 'radiogroup', 'aria-label': label });
  function mark(id) {
    const seat = id in cards ? id : items[0].id;
    for (const k in cards) {
      cards[k].setAttribute('aria-checked', String(k === id));
      cards[k].tabIndex = k === seat ? 0 : -1;
    }
  }
  box.pick = id => {
    mark(id);
    run(id);
  };
  for (const { id, ten, note, anh } of items) {
    cards[id] = h(
      'button',
      { type: 'button', role: 'radio', 'data-o': id, onclick: () => box.pick(id) },
      h('img', { src: anh, alt: '' }),
      h('b', {}, ten),
      h('small', {}, note),
    );
    box.append(cards[id]);
  }
  mark(now);
  box.onkeydown = e => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.code];
    if (!step) return;
    e.preventDefault();
    e.stopPropagation();
    const at = items.findIndex(o => cards[o.id] === document.activeElement),
      { id } = items[(at + step + items.length) % items.length];
    box.pick(id);
    cards[id].focus();
  };
  return box;
}
