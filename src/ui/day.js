// Cuối ngày: ngồi lại ở hiên nhà bà Sáu, coi hôm nay có gì khác đi vì có bạn. Rồi ngủ tới sáng, nghe loa phường.
import { $, h, show, SKY_NAME } from './dom.js';
import { portrait } from './face.js';
import { CAST } from '../../data/residents.js';
import { missing, daysLeft } from '../sim/acts.js';
import { news, plain, tien } from '../sim/text.js';
import { pickNews } from './board.js';

export function createDay(app) {
  const box = $('#dem'),
    loa = $('#loa');
  let timer = 0;

  /* before: người ta quý bạn tới đâu vào đầu ngày */
  function night(before) {
    const G = app.game,
      S = G.S,
      today = G.echo.filter(e => e.day === G.day),
      mine = today.filter(e => e.side === 'b').slice(-3),
      gone = today.filter(e => e.side === 'a').slice(-2);
    const did = G.log.filter(l => l.day === G.day && l.txt),
      up = Object.entries(S.me.rel)
        .map(([i, m]) => [+i, m.a - (before[i] || 0)])
        .filter(x => Math.abs(x[1]) > 4)
        .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
        .slice(0, 6);
    const left = daysLeft(S),
      need = missing(S),
      tail =
        left < 0
          ? ''
          : need
            ? `Đám cưới của Hạnh còn ${left} ngày, còn thiếu ${tien(need)}.`
            : `Đám cưới của Hạnh còn ${left} ngày, tiền đã đủ.`;
    const list = (title, L) =>
      L.length
        ? h(
            'section',
            {},
            h('h3', {}, title),
            h(
              'ul',
              {},
              L.map(e => h('li', {}, e.text)),
            ),
          )
        : null;
    return new Promise(done => {
      const next = h(
        'button',
        {
          type: 'button',
          class: 'nut chinh',
          onclick: () => {
            show(box, false);
            done();
          },
        },
        'Ngủ tới sáng',
      );
      box.replaceChildren(
        h(
          'div',
          { class: 'to-dem' },
          h('h2', {}, `Hết ngày ${G.stay}`),
          h(
            'p',
            { class: 'lon' },
            did.length ? `Hôm nay bạn dính vào ${did.length} chuyện.` : 'Hôm nay bạn chỉ đi ngang qua. Vậy cũng được.',
          ),
          list('Có, vì bạn ở đây', mine),
          list(
            'Nếu bạn không tới thì hôm nay đã',
            gone.map(e => ({ text: e.text })),
          ),
          up.length
            ? h(
                'section',
                {},
                h('h3', {}, 'Người ta nghĩ về bạn'),
                h(
                  'div',
                  { class: 'mat-nhom' },
                  up.map(([i, d]) =>
                    h('figure', {
                      class: d > 0 ? '' : 'gian',
                      html: `${portrait(app.looks(i), { size: 52, vui: d > 0 ? 0.9 : -0.8, may: d > 0 ? 0 : 1 })}<figcaption>${CAST[i].short}<small>${d > 14 ? 'rất quý' : d > 0 ? 'quý hơn' : 'phật ý'}</small></figcaption>`,
                    }),
                  ),
                ),
              )
            : null,
          tail && h('p', {}, tail),
          next,
        ),
      );
      show(box);
      next.focus({ preventScroll: true });
    });
  }

  /* Loa phường buổi sáng: ba câu, không chắn đường đi */
  function morning() {
    const G = app.game,
      { lead, two, tl } = pickNews(G, G.day - 1),
      items = [lead, ...two].slice(0, 2).map(e => plain(news(tl, e).h));
    const text = [`Alô, alô. ${G.h} giờ sáng, trời ${SKY_NAME[G.S.w]}.`, ...items.map(t => t.replace(/[.!?]?$/, '.'))];
    app.sound?.play('loa');
    say(text);
  }
  function say(lines, sec = 4) {
    clearInterval(timer);
    let k = 0;
    const step = () => {
      if (k >= lines.length) {
        clearInterval(timer);
        show(loa, false);
        return;
      }
      const line = lines[k];
      $('p', loa).textContent = line;
      /* Chuông reo xong mới đọc, và đọc vừa kịp trước khi qua câu sau */
      app.sound?.speak(line, app.voices({ who: 'Loa phường' }), {
        speed: Math.max(26, line.length / 2.9),
        gain: 0.8,
        wait: k++ ? 0 : 1.5,
      });
    };
    show(loa);
    step();
    timer = setInterval(step, sec * 1000);
  }
  return {
    night,
    morning,
    say,
    hush() {
      clearInterval(timer);
      app.sound?.hush();
      show(loa, false);
    },
    get active() {
      return !box.hidden;
    },
    key: () => !box.hidden,
  };
}
