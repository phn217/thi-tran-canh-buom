// Giữ thăng bằng: vừa đi vừa ghìm cho đồ trên tay khỏi nghiêng đổ. Giữ phím trái phải, hoặc đè hai nút trên điện thoại.
import { h, icon } from '../dom.js';
import { DRAW } from './drawings.js';

const FALL = 36, // nghiêng quá bấy nhiêu độ là đổ
  WALK = 13; // đi hết đường mất bấy nhiêu giây
/* Một nhịp của cái đòn đang nghiêng: s là { a: góc, v: tốc độ }, push từ -1 tới 1 là tay bạn ghìm, wind là gió và đường gồ ghề */
export function sway(s, push, wind, dt) {
  s.v += (s.a * 2.8 + push * 98 + wind) * dt;
  s.v *= 1 - dt;
  s.a += s.v * dt;
  return s;
}
/* Lực xô mỗi lúc một khác, càng về cuối càng mạnh */
export const gust = (t, seed) => (Math.sin(t * 1.7 + seed) * 28 + Math.sin(t * 3.1 + seed * 2.3) * 21) * (0.75 + t * 0.045);

export function thang(g, tro) {
  const { app } = g,
    load = h('div', { class: 'do', html: DRAW[tro.mon || 'lu'] }),
    bar = h('i'),
    dots = g.dots(3),
    seed = app.random() * 6,
    s = { a: 0, v: 0 };
  let hold = 0,
    t = 0,
    rest = 0.8,
    drops = 0;
  const side = (dir, name, text) =>
    h(
      'button',
      {
        type: 'button',
        'aria-label': text,
        onpointerdown: e => {
          e.preventDefault();
          hold = dir;
        },
      },
      h('span', { html: icon(name, 26) }),
      text,
    );
  const up = () => {
    hold = 0;
  };
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  g.put(
    h('div', { class: 'duong-di' }, bar),
    h('div', { class: 'can-bang' }, load, h('b', { class: 'moc' })),
    dots,
    h('div', { class: 'hai-nut' }, side(-1, 'trai', 'Ghìm trái'), side(1, 'phai', 'Ghìm phải')),
  );
  g.say(app.touch ? 'Nó nghiêng bên này thì ghìm bên kia.' : 'Nó nghiêng bên này thì giữ phím A hoặc D để ghìm bên kia.');
  const draw = () => {
    load.style.transform = `rotate(${s.a.toFixed(1)}deg)`;
    load.classList.toggle('sap-do', Math.abs(s.a) > FALL * 0.6);
    bar.style.width = (t / WALK) * 100 + '%';
  };
  return new Promise(done => {
    const end = score => {
      g.step = null;
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', up);
      done(score);
    };
    g.step = dt => {
      if (rest > 0) {
        rest -= dt;
        if (rest <= 0) load.classList.remove('do-roi');
        return;
      }
      t += dt;
      sway(s, hold || Math.sign(Math.round(app.input.x)), gust(t, seed), dt);
      draw();
      if (Math.abs(s.a) > FALL) {
        dots.children[drops].className = 'truot';
        load.classList.add('do-roi');
        g.sound('hut');
        s.a = s.v = 0;
        rest = 1;
        if (++drops === 3) {
          end((t / WALK) * 0.3);
          return;
        }
      }
      if (t >= WALK) end(1 - drops * 0.32);
    };
  });
}
