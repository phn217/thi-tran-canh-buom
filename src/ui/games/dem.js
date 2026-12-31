// Đếm vịt: cả bầy chạy ngang qua, có con không phải vịt. Đếm xong thì chọn con số.
import { $, h } from '../dom.js';
import { DRAW } from './drawings.js';

const ROUNDS = [
  [4, 6, 1],
  [6, 9, 2],
  [8, 12, 3],
]; // mỗi lượt: ít nhất, nhiều nhất mấy con vịt, và mấy con gà chạy lẫn

export async function dem(g) {
  const { app } = g,
    between = (a, b) => a + Math.floor(app.random() * (b - a + 1)),
    field = h('div', { class: 'dong' }),
    dots = g.dots(ROUNDS.length);
  g.put(field, dots);
  let score = 0;
  for (const [round, [a, b, other]] of ROUNDS.entries()) {
    const n = between(a, b);
    g.say('Đếm vịt thôi, đừng đếm gà.');
    await run(n, other);
    g.say('Có mấy con vịt?');
    /* Bốn con số liền nhau, con số đúng nằm ở đâu cũng được */
    const from = Math.max(1, n - between(0, 3)),
      got = await ask([0, 1, 2, 3].map(k => from + k)),
      off = Math.abs(got - n);
    score += off === 0 ? 1 : off === 1 ? 0.4 : 0;
    dots.children[round].className = off ? 'truot' : 'trung';
    g.sound(off ? 'hut' : 'trung', round);
    g.say(off ? `Có ${n} con. Lộn mất ${off} con.` : `Đúng ${n} con!`);
    await g.wait(app.fast ? 30 : 1100);
    $('.con-so', g.stage)?.remove();
  }
  return score / ROUNDS.length;

  /* Cho cả bầy chạy qua. Con nào cũng ra khỏi sân thì thôi */
  function run(n, other) {
    const wide = field.clientWidth || 480,
      tall = field.clientHeight || 130,
      size = Math.min(58, tall * 0.44),
      kinds = [...Array(n).fill('vit'), ...Array(other).fill('ga')].map(k => [app.random(), k]).sort((p, q) => p[0] - q[0]),
      L = kinds.map(([, kind], k) => {
        const back = app.random() < 0.3, // có con chạy ngược chiều
          el = h('i', { html: DRAW[kind], style: `width:${size}px;height:${size}px;top:${app.random() * (tall - size)}px` });
        field.append(el);
        return { el, back, x: -size - k * wide * 0.13 - app.random() * 30, v: wide * (0.34 + app.random() * 0.1) };
      });
    return new Promise(done => {
      let t = 0;
      g.step = dt => {
        t += dt;
        let out = true;
        for (const o of L) {
          o.x += o.v * dt * (app.fast ? 20 : 1);
          const x = o.back ? wide - o.x - size : o.x;
          o.el.style.transform = `translate(${x}px, ${Math.sin(t * 9 + o.v) * 3}px) scaleX(${o.back ? -1 : 1})`;
          if (o.x < wide) out = false;
        }
        if (!out) return;
        g.step = null;
        field.replaceChildren();
        done();
      };
    });
  }
  function ask(L) {
    return new Promise(done => {
      const btns = L.map(n => h('button', { type: 'button', onclick: () => pick(n) }, n)),
        pick = n => {
          g.pick = null;
          for (const b of btns) b.disabled = true;
          done(n);
        };
      g.pick = k => btns[k]?.click();
      g.stage.append(h('div', { class: 'con-so' }, btns));
      if (!app.touch) btns[0].focus();
    });
  }
}
