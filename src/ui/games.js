// Ba trò nhỏ dùng trong các tình huống. Mỗi trò trả về điểm từ 0 tới 1.
//   canh  thanh chạy qua chạy lại, bấm khi kim nằm trong ô sáng
//   nhip  vòng tròn thu nhỏ dần, bấm khi nó chạm vòng trong
//   nho   nhìn một lần rồi bưng đúng món cho đúng khách
import { $, $$, h, show } from './dom.js';
import { SONGS, ORDERS } from '../../data/games.js';

const wait = ms => new Promise(r => setTimeout(r, ms));

export function createGames(app) {
  const box = $('#tro'),
    title = $('h2', box),
    hint = $('.cach', box),
    stage = $('.san', box),
    key = $('.bam', box);
  const G = { active: false };
  let press = null,
    step = null;

  const word = app.touch ? 'Chạm' : 'Bấm phím cách';
  /* Trả về false khi không có gì để bấm, để phím Enter chọn nút như thường */
  G.key = k => {
    if (/^c\d$/.test(k)) $$('.mon button', stage)[+k[1] - 1]?.click();
    if (k !== 'act') return true;
    if (!press) return false;
    press();
    return true;
  };
  G.tick = dt => {
    if (G.active) step?.(dt);
  };
  key.onclick = () => press?.();
  stage.addEventListener('pointerdown', e => {
    if (!e.target.closest('button')) press?.();
  });

  G.play = async tro => {
    G.active = true;
    show(box);
    title.textContent = tro.ten;
    key.textContent = tro.viec || (tro.loai === 'nhip' ? 'Vô nhịp' : 'Bấm');
    show(key, tro.loai !== 'nho');
    const score = await { canh, nhip, nho }[tro.loai](tro);
    press = step = null;
    hint.textContent = score >= (tro.dat ?? 0.5) ? 'Được rồi!' : 'Trật mất rồi.';
    box.classList.add(score >= (tro.dat ?? 0.5) ? 'dat' : 'hut');
    app.sound?.play(score >= (tro.dat ?? 0.5) ? 'duoc' : 'truot');
    await wait(900);
    box.classList.remove('dat', 'hut');
    show(box, false);
    G.active = false;
    return score;
  };

  /* Bấm đúng lúc */
  function canh(tro) {
    const n = tro.lan || 5,
      needle = h('i', { class: 'kim' }),
      zone = h('i', { class: 'o' }),
      dots = Array.from({ length: n }, () => h('b')),
      bar = h('div', { class: 'thanh' }, zone, needle);
    stage.replaceChildren(bar, h('div', { class: 'cham' }, dots));
    hint.textContent = `${word} khi kim nằm trong ô sáng.`;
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
      step = dt => {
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
      press = () => {
        if (rest > 0) return;
        const good = Math.abs(x - at) < wide / 2 + 0.012;
        if (good) hit++;
        dots[k].className = good ? 'trung' : 'truot';
        app.sound?.play(good ? 'trung' : 'hut', k);
        k++;
        rest = 0.35;
        if (k >= n) {
          press = step = null;
          setTimeout(() => done(hit / n), 350);
        } else setTimeout(place, 250);
      };
    });
  }

  /* Theo nhịp: mỗi nốt là một vòng tròn thu dần vào tâm */
  function nhip(tro) {
    const S = SONGS[tro.bai] || SONGS.vui,
      beat = S.nhip,
      notes = S.not.map(([t, tone, w]) => ({ t: t * beat + 1.6, tone, w, el: null, hit: 0 }));
    const ring = h('div', { class: 'vong' }, h('i', { class: 'dich' })),
      say = h('p', { class: 'loi-hat' }, S.loi || '');
    stage.replaceChildren(ring, say);
    hint.textContent = `${word} khi vòng ngoài chạm vòng trong.`;
    let t = 0,
      hits = 0;
    const lead = Math.min(1.1, beat * 1.6),
      win = 0.19;
    return new Promise(done => {
      step = dt => {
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
            app.sound?.note(n.tone, 0.25);
          }
        }
        if (t > notes.at(-1).t + 0.7) {
          step = press = null;
          done(hits / notes.length);
        }
      };
      press = () => {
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
        app.sound?.note(n.tone, 0.8);
      };
    });
  }

  /* Nhớ món: khách gọi, bảng gọi món úp lại, bạn bưng */
  async function nho(tro) {
    const set = ORDERS[tro.mon] || ORDERS.pho,
      seed = Math.floor(app.random() * 1e6),
      take = (L, n, k) =>
        [...L]
          .map((v, i) => [(Math.sin(seed + k * 99 + i * 12.9898) * 43758.5453) % 1, v])
          .sort((a, b) => a[0] - b[0])
          .slice(0, n)
          .map(x => x[1]);
    const n = 4,
      who = take(set.khach, n, 1),
      what = take(set.mon, n, 2),
      cards = who.map((w, i) => h('div', { class: 'khach' }, h('b', {}, w), h('span', {}, what[i])));
    stage.replaceChildren(h('div', { class: 'ban' }, cards));
    hint.textContent = 'Nhìn kỹ ai gọi món gì. Bảng úp lại sau vài giây.';
    await wait(app.fast ? 50 : 5200);
    cards.forEach(c => c.classList.add('up'));
    let right = 0;
    for (const [q, i] of take(
      who.map((_, i) => i),
      n,
      3,
    ).entries()) {
      hint.textContent = `${set.goi} thứ ${q + 1}: ${who[i]} gọi gì?`;
      cards.forEach((c, k) => c.classList.toggle('dang-hoi', k === i));
      const k = await new Promise(r => {
        const btns = take(what, n, 4 + q).map(w => h('button', { type: 'button', onclick: () => r(w) }, w));
        $('.mon', stage)?.remove();
        stage.append(h('div', { class: 'mon' }, btns));
        if (!app.touch) btns[0].focus();
      });
      const ok = k === what[i];
      if (ok) right++;
      cards[i].classList.add(ok ? 'trung' : 'truot');
      cards[i].classList.remove('up');
      app.sound?.play(ok ? 'trung' : 'hut', q);
    }
    $('.mon', stage)?.remove();
    return right / n;
  }
  return G;
}
