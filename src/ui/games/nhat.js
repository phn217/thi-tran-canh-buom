// Nhặt đúng thứ: mọi thứ ló lên rồi lặn mất, chỉ nhặt thứ cần nhặt. Nhặt gì, chừa gì ghi ở data/games.js.
import { h } from '../dom.js';
import { PICKS } from '../../../data/games.js';
import { DRAW } from './drawings.js';

const SLOTS = 8,
  TOTAL = 18; // số thứ ló lên trong một lượt

export function nhat(g, tro) {
  const set = PICKS[tro.mon],
    { app } = g,
    one = L => L[Math.floor(app.random() * L.length)],
    tally = h('p', { class: 'dem-duoc' }, 'Được 0'),
    cells = Array.from({ length: SLOTS }, (_, i) =>
      h(
        'button',
        {
          type: 'button',
          'aria-label': `Ô ${i + 1}`,
          onpointerdown: e => {
            e.preventDefault();
            take(i);
          },
          onclick: e => {
            if (!e.detail) take(i); // bấm bằng bàn phím
          },
        },
        h('kbd', {}, i + 1),
        h('span'),
      ),
    ),
    now = Array(SLOTS).fill(null); // { good, left } đang ló ở từng ô
  /* Xếp sẵn: cứ mười thứ thì chừng sáu thứ nhặt được, không có ba thứ phải chừa liền nhau */
  const plan = [];
  for (let k = 0; k < TOTAL; k++) plan.push(app.random() < 0.62 || (plan[k - 1] === false && plan[k - 2] === false));
  const goods = plan.filter(Boolean).length;
  let k = 0,
    rest = 0.7,
    hit = 0,
    miss = 0;
  g.put(h('div', { class: 'luoi-o' }, cells), tally);
  g.say(set.cach);

  function clear(i, cls) {
    now[i] = null;
    cells[i].className = cls;
    setTimeout(() => {
      if (!now[i]) cells[i].className = '';
    }, 260);
  }
  function take(i) {
    const o = now[i];
    if (!o) return;
    if (o.good) hit++;
    else miss++;
    g.sound(o.good ? 'trung' : 'hut', hit);
    clear(i, o.good ? 'trung' : 'truot');
    tally.textContent = `Được ${hit}` + (miss ? `, lộn ${miss}` : '');
  }
  g.pick = i => i < SLOTS && take(i);
  return new Promise(done => {
    g.step = dt => {
      now.forEach((o, i) => {
        if (o && (o.left -= dt) < 0) clear(i, '');
      });
      rest -= dt;
      if (rest > 0) return;
      if (k < TOTAL) {
        const free = cells.map((_, i) => i).filter(i => !now[i] && !cells[i].className),
          i = one(free);
        if (i === undefined) return;
        const good = plan[k];
        cells[i].lastChild.innerHTML = DRAW[one(good ? set.nhat : set.chua)];
        cells[i].className = 'co';
        now[i] = { good, left: 1.75 - k * 0.04 };
        k++;
        rest = 0.58 - k * 0.008;
      } else if (now.every(o => !o)) {
        g.step = g.pick = null;
        done(Math.max(0, Math.min(1, (hit - miss * 0.7) / goods)));
      }
    };
  });
}
