// Theo nhịp: mỗi nốt là một vòng tròn thu dần vào tâm, bấm khi nó chạm vòng trong. Bài hát ở data/games.js.
import { h } from '../dom.js';
import { SONGS } from '../../../data/games.js';

export function nhip(g, tro) {
  const S = SONGS[tro.bai] || SONGS.vui,
    beat = S.nhip,
    notes = S.not.map(([t, tone, w]) => ({ t: t * beat + 1.6, tone, w, el: null, hit: 0 })),
    ring = h('div', { class: 'vong' }, h('i', { class: 'dich' })),
    say = h('p', { class: 'loi-hat' }, S.loi || '');
  g.put(ring, say);
  g.say(`${g.word} khi vòng ngoài chạm vòng trong.`);
  let t = 0,
    hits = 0;
  const lead = Math.min(1.1, beat * 1.6),
    win = 0.19;
  return new Promise(done => {
    g.step = dt => {
      t += dt;
      for (const n of notes) {
        const d = n.t - t;
        if (!n.el && !n.hit && d < lead && d > -win) {
          n.el = h('i', { class: 'not' });
          ring.append(n.el);
        }
        if (n.el) {
          n.el.style.transform = `scale(${1 + Math.max(-0.12, d / lead) * 1.9})`;
          n.el.style.opacity = d < 0 ? 0.3 : Math.min(1, 1.2 - d / lead);
          if (n.w) say.textContent = n.w;
        }
        if (n.el && d < -win) {
          n.el.remove();
          n.el = null;
          n.hit = -1;
          ring.dataset.r = 'truot';
          g.note(n.tone, 0.25);
        }
      }
      if (t > notes.at(-1).t + 0.7) {
        g.step = g.press = null;
        done(hits / notes.length);
      }
    };
    g.press = () => {
      const n = notes
        .filter(n => !n.hit && Math.abs(n.t - t) < win * 1.25)
        .sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0];
      ring.classList.remove('nay');
      void ring.offsetWidth;
      ring.classList.add('nay');
      if (!n) {
        ring.dataset.r = 'truot';
        return;
      }
      n.hit = 1;
      hits++;
      n.el?.remove();
      n.el = null;
      ring.dataset.r = 'trung';
      g.note(n.tone, 0.8);
    };
  });
}
