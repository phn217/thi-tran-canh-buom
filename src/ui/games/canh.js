// Bấm đúng lúc: kim chạy qua chạy lại, bấm khi nó nằm trong ô sáng.
import { h } from '../dom.js';

export function canh(g, tro) {
  const n = tro.lan || 5,
    needle = h('i', { class: 'kim' }),
    zone = h('i', { class: 'o' }),
    dots = g.dots(n);
  g.put(h('div', { class: 'thanh' }, zone, needle), dots);
  g.say(`${g.word} khi kim nằm trong ô sáng.`);
  let k = 0,
    hit = 0,
    x = 0,
    dir = 1,
    at = 0.5,
    wide = 0.2,
    rest = 0.5;
  const place = () => {
    wide = 0.25 - k * 0.022;
    at = 0.15 + ((k * 0.618 + 0.37) % 1) * 0.7;
    zone.style.cssText = `left:${(at - wide / 2) * 100}%;width:${wide * 100}%`;
  };
  place();
  return new Promise(done => {
    g.step = dt => {
      if (rest > 0) {
        rest -= dt;
        return;
      }
      x += dir * dt * (0.62 + k * 0.1);
      if (x > 1) {
        x = 1;
        dir = -1;
      }
      if (x < 0) {
        x = 0;
        dir = 1;
      }
      needle.style.left = x * 100 + '%';
    };
    g.press = () => {
      if (rest > 0) return;
      const good = Math.abs(x - at) < wide / 2 + 0.012;
      if (good) hit++;
      dots.children[k].className = good ? 'trung' : 'truot';
      g.sound(good ? 'trung' : 'hut', k);
      k++;
      rest = 0.35;
      if (k >= n) {
        g.press = g.step = null;
        setTimeout(() => done(hit / n), 350);
      } else setTimeout(place, 250);
    };
  });
}
