// Bảng tin phường: ghép bản tin mỗi ngày từ những chuyện có thật trong thị trấn.
import { $, h, show } from './dom.js';
import { LOTS } from '../../data/shops.js';
import { WEATHER, NOTICE, ADS, POEM, RIDDLE } from '../../data/words.js';
import { R } from '../sim/rng.js';
import { calendar, weather } from '../sim/sim.js';
import { line, news, plain, rich, rumorText, placeName, P } from '../sim/text.js';

const SMALL = ['ke', 'mach', 'tuchoi', 'ram'];

/* Chọn tin cho một ngày. Dùng cho cả bảng tin và loa phường buổi sáng */
export function pickNews(G, day) {
  const tl = G.B,
    all = tl.events(day).filter(e => day < G.day || e.h <= G.h);
  const big = all.filter(e => !SMALL.includes(e.t) && !(e.t === 'ban' && e.w < 30)).sort((a, b) => b.w - a.w);
  const lead = big[0] || tl.events(1)[0],
    two = [],
    used = new Set([lead.t]);
  for (const e of big.slice(1))
    if (two.length < 2 && !used.has(e.t)) {
      used.add(e.t);
      two.push(e);
    }
  return { tl, all, lead, two, rumor: all.filter(e => e.t === 'ram' || e.t === 'ke').sort((a, b) => b.w - a.w)[0] };
}

export function createBoard(app) {
  const box = $('#bang-tin');
  let back = null;
  const name = i => rich('x ' + P(i)).slice(2);

  function open(day = app.game.h < 12 && app.game.day > 1 ? app.game.day - 1 : app.game.day) {
    const { game: G } = app,
      S = G.S,
      { tl, all, lead, two, rumor } = pickNews(G, day);
    const r = k => R(tl.seed, day, 'tin', k),
      pick = (a, k) => a[Math.floor(r(k) * a.length)],
      n = day - G.day0 + 1;
    const pin = (cls, title, html, mark = '') => h('article', { class: 'to ' + cls, html: `${mark}<h2>${title}</h2>${html}` });
    const L = news(tl, lead),
      origin = tl.back(lead.id),
      src = origin.length > 2 ? tl.ev(origin[0]) : null;
    const wed = S.wed.find(w => w.day > day && w.day <= day + 6),
      fest = [1, 2, 3].find(k => calendar(tl.seed, day + k).includes('le'));
    const notice = wed
      ? `Còn ${wed.day - G.day} ngày nữa là đám cưới của ${name(wed.a)} và ${name(wed.b)}. Bà con sắp xếp tới dự.`
      : fest
        ? `Còn ${fest} ngày nữa mở hội thả đèn trên ao sen, bắt đầu lúc 17 giờ.`
        : pick(NOTICE, 'bao');
    const stat = [
      [S.b.filter(b => b.open && b.lose > 0).length, 'quán, sạp đang lỗ'],
      [LOTS - S.b.filter(b => b.open && b.lot >= 0).length, 'mặt bằng trống'],
      [all.filter(e => e.t === 'cai').length, 'vụ cãi nhau'],
    ];
    const poem = pick(POEM, 'tho'),
      small = two.map((e, i) => {
        const t = news(tl, e);
        return pin(i ? '' : 'vang', rich(t.h), `<p>${rich(t.p)}</p>`);
      });
    const photo = app.photo?.(lead);

    const first = h(
      'article',
      { class: 'to lon-nhat' },
      photo && h('img', { src: photo, alt: 'Ảnh chụp ở ' + placeName(tl, lead.pl) }),
      h('h2', {}, plain(L.h)),
      h('p', { html: rich(L.p) }),
      src && h('p', { html: `Dò lại thì chuyện bắt đầu từ mấy ngày trước. ${rich(line(tl, src))}` }),
      h(
        'button',
        {
          type: 'button',
          class: 'link',
          onclick: () => {
            close();
            app.why(lead.id);
          },
        },
        'Vì sao có chuyện này?',
      ),
    );
    const cols = [
      [
        first,
        r('goc') < 0.5
          ? pin('dao', poem[0], `<p class="tho">${poem[1].replace(' / ', '<br>')}</p>`)
          : pin('dao', 'Đố vui', `<p>${pick(RIDDLE, 'do').replace(' Đáp:', '</p><p>Đáp:')}</p>`),
      ],
      [
        small[0],
        rumor && pin('dao', 'Nghe ở chợ', `<p>${rich(rumorText(tl, rumor))}</p>`),
        pin('', 'Thời tiết ngày mai', `<p>${pick(WEATHER[weather(tl.seed, day + 1, tl.over)] || WEATHER.nang, 'troi')}</p>`),
      ],
      [
        pin('xanh', 'Con số hôm nay', `<div class="so">${stat.map(([a, b]) => `<b>${a}</b><span>${b}</span>`).join('')}</div>`),
        small[1],
        pin('vang', 'Thông báo', `<p>${notice}</p>`),
        pin('', 'Rao vặt', `<p>${pick(ADS, 'rao')}</p>`),
      ],
    ];
    const go = (d, text) => h('button', { type: 'button', class: 'nut', onclick: () => open(d) }, text);
    box.replaceChildren(
      h(
        'div',
        { class: 'go' },
        h(
          'header',
          {},
          h(
            'div',
            {},
            h('h1', {}, 'Bản tin Cánh Bướm'),
            h('p', {}, `${n > 0 ? `Ngày ${n} bạn ở đây` : 'Trước khi bạn tới'}, ông Khôi đọc trên loa phường`),
          ),
          h(
            'div',
            { class: 'nut-nhom' },
            day > 1 && day > G.day - 5 && go(day - 1, 'Hôm trước'),
            day < G.day && go(day + 1, 'Hôm sau'),
            h('button', { type: 'button', class: 'nut chinh', onclick: close }, 'Đóng'),
          ),
        ),
        h(
          'div',
          { class: 'cac-to' },
          cols.map(c => h('div', {}, c)),
        ),
      ),
    );
    if (box.hidden) {
      back = document.activeElement;
      app.sound.play('mo');
    }
    show(box);
    box.scrollTop = 0;
    app.input?.clear();
    $('.nut.chinh', box).focus({ preventScroll: true });
  }
  function close() {
    app.sound.play('dong');
    show(box, false);
    back?.focus?.({ preventScroll: true });
  }
  box.addEventListener('click', e => {
    if (e.target === box) close();
  });
  return {
    open,
    close,
    get active() {
      return !box.hidden;
    },
    key(k) {
      if (box.hidden) return false;
      if (k === 'esc') close();
      return true;
    },
  };
}
