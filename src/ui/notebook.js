// Sổ tay: việc đang có, những gì đã chọn, người quen, chuyện nghe được, và những gì khác đi vì có bạn.
import { h, show, icon } from './dom.js';
import { peopleList } from './person.js';
import { promises } from '../story/talk.js';
import { ITEMS } from '../../data/items.js';
import { rumorKey, missing, daysLeft, WEDDING } from '../sim/acts.js';
import { cap, low, tien, plain, rumorText } from '../sim/text.js';
import { ERRANDS } from '../../data/errands.js';
import { byName } from '../../data/residents.js';

const TABS = [
  ['viec', 'Việc'],
  ['chon', 'Đã chọn'],
  ['quen', 'Người'],
  ['tin', 'Nghe được'],
  ['vi', 'Vì có bạn'],
];
const empty = text => h('p', { class: 'trong' }, text);

export function createNotebook(app) {
  let tab = 'viec';
  const day = d => 'Ngày ' + (d - app.game.day0 + 1);

  function tasks() {
    const { game: G, story } = app,
      S = G.S,
      need = missing(S),
      left = daysLeft(S),
      wed = S.p[byName['Hạnh']].lt === 'vc',
      L = [];
    if (G.done('den_ben')) {
      L.push(
        h(
          'section',
          { class: 'muc-tieu' },
          h('h3', {}, 'Đám cưới của Hạnh và Tuấn'),
          h(
            'p',
            {},
            wed
              ? 'Hai người đã cưới.'
              : left < 0
                ? 'Chưa định lại ngày.'
                : need
                  ? `Còn ${left} ngày, còn thiếu ${tien(need)}. Càng nhiều người quý bạn thì buổi họp xóm càng dễ nói.`
                  : `Còn ${left} ngày. Tiền đã đủ.`,
          ),
          h('div', { class: 'thanh-tien' }, h('i', { style: `width:${wed ? 100 : Math.max(3, 100 - (need / WEDDING) * 100)}%` })),
        ),
      );
    }
    const go = c =>
      h(
        'li',
        {},
        h('div', {}, h('b', {}, story.title(c)), h('small', {}, `${c.noi}, cách ${Math.round(app.far(story.spot(c)) * 2)} m`)),
        h(
          'button',
          {
            type: 'button',
            class: 'nut',
            onclick: () => {
              app.panel.close();
              app.goScene(c);
            },
          },
          'Đi tới',
        ),
      );
    if (story.on.length)
      L.push(
        h(
          'section',
          {},
          h('h3', {}, 'Đang có chuyện'),
          h('ul', { class: 'ds' }, [...story.on].sort((a, b) => app.far(story.spot(a)) - app.far(story.spot(b))).map(go)),
        ),
      );
    const P = promises(G.flags);
    if (P.length)
      L.push(
        h(
          'section',
          {},
          h('h3', {}, 'Việc bạn đã nhận lời'),
          h(
            'ul',
            { class: 'ds' },
            P.map(p =>
              h(
                'li',
                {},
                h('div', {}, h('b', {}, p.text), h('small', {}, p.hint)),
                p.who >= 0 && h('button', { type: 'button', class: 'nut', onclick: () => app.person(p.who) }, 'Xem ở đâu'),
              ),
            ),
          ),
        ),
      );
    const { errands: E } = app,
      load = E.now();
    L.push(
      h(
        'section',
        {},
        h('h3', {}, 'Kiếm tiền'),
        load && h('p', {}, `Bạn đang nhận chở ${low(ERRANDS[load.id].vat)} cho ${E.whom(load.id, 'toi')}.`),
        h('button', { type: 'button', class: 'link', onclick: () => app.purse() }, 'Coi chỗ cần người làm, đồ cần chở'),
      ),
    );
    const bag = Object.entries(S.me?.it || {}).filter(([k, n]) => n > 0 && ITEMS[k]);
    if (bag.length)
      L.push(
        h(
          'section',
          {},
          h('h3', {}, 'Trong túi'),
          h(
            'ul',
            { class: 'tui' },
            bag.map(([k, n]) => h('li', {}, ITEMS[k].ten + (n > 1 ? `, ${n} cái` : ''))),
          ),
        ),
      );
    if (!L.length) L.push(empty('Chưa có gì. Đi tới những dấu vàng trên đường, hoặc bắt chuyện với bất kỳ ai.'));
    return L;
  }

  function choices() {
    const G = app.game,
      L = G.log
        .map((l, k) => ({ ...l, k }))
        .filter(l => l.txt)
        .reverse();
    if (!L.length) return [empty('Những gì bạn chọn sẽ được ghi ở đây. Lúc nào cũng quay lại chọn khác được.')];
    return [
      h('p', { class: 'nho' }, 'Quay lại một lựa chọn thì mọi thứ sau đó sẽ xảy ra lại từ đầu.'),
      h(
        'ol',
        { class: 'da-chon' },
        L.map(l => {
          const ask = h(
            'div',
            { class: 'hoi', hidden: true },
            h(
              'p',
              {},
              `Bạn sẽ về ${day(l.day).toLowerCase()}, ${l.hour} giờ, trước lúc chọn. ${G.log.length - l.k} lựa chọn từ đó tới giờ sẽ được bỏ đi.`,
            ),
            h('button', { type: 'button', class: 'nut hong', onclick: () => app.flow.rewind(l.k) }, 'Quay lại lúc đó'),
            h('button', { type: 'button', class: 'nut', onclick: () => show(ask, false) }, 'Giữ nguyên'),
          );
          return h(
            'li',
            {},
            h('small', {}, `${day(l.day)}, ${l.hour} giờ`),
            h('b', {}, l.ten || ''),
            h('p', {}, l.txt),
            h('button', { type: 'button', class: 'link', onclick: () => show(ask, ask.hidden) }, 'Thử chọn khác'),
            ask,
          );
        }),
      ),
    ];
  }

  function heard() {
    const G = app.game,
      S = G.S,
      know = S.me?.know || {},
      f = G.flags;
    const L = S.ru.filter(r => r.kind !== 'ban' && know[rumorKey(r)] !== undefined).reverse();
    const own = S.ru.filter(r => r.kind === 'ban').reverse(),
      out = [];
    if (own.length)
      out.push(
        h(
          'section',
          {},
          h('h3', {}, 'Người ta nói về bạn'),
          h(
            'ul',
            { class: 'tin-don' },
            own
              .slice(0, 5)
              .map(r =>
                h(
                  'li',
                  {},
                  h('p', {}, cap(r.x?.txt || 'Nhà bà Sáu có khách trọ mới') + '.'),
                  h('small', {}, `${r.n} người đã nghe`),
                ),
              ),
          ),
        ),
      );
    const row = r => {
      const t = f['that|' + rumorKey(r)],
        text = plain(rumorText(G.B, { t: 'ram', who: r.about, x: { r: r.kind, ...r.x }, id: 1e9, key: 'x' }));
      return h(
        'li',
        {},
        h('p', {}, text.split('. ')[0].replace(/\.?$/, '.')),
        h(
          'small',
          {},
          t === 'sai' ? 'Bạn đã hỏi tận nơi: không có chuyện này' : t ? 'Người trong cuộc nhận là có' : `${r.n} người đã nghe`,
        ),
      );
    };
    if (L.length)
      out.push(h('section', {}, h('h3', {}, 'Chuyện bạn nghe được'), h('ul', { class: 'tin-don' }, L.slice(0, 14).map(row))));
    return out.length ? out : [empty('Bạn chưa nghe được gì. Thử hỏi bà Sáu, hoặc ngồi xuống một quán đông.')];
  }

  function because() {
    const G = app.game,
      L = [...G.echo].reverse();
    if (!L.length) return [empty('Việc bạn làm cần một thời gian mới lan ra. Mai coi lại chỗ này.')];
    return [
      h('p', { class: 'nho' }, 'Máy chạy song song một thị trấn y hệt mà bạn không xuống xe, rồi so hai bên.'),
      h(
        'ul',
        { class: 'vi-ban' },
        L.map(e =>
          h(
            'li',
            { class: e.side },
            h('small', {}, `${day(e.day)}, ${e.h} giờ`),
            h('p', {}, e.side === 'a' ? 'Nếu bạn không tới: ' + e.text : e.text),
            e.id &&
              h('button', { type: 'button', class: 'link', onclick: () => app.why(e.id, e.side === 'a' ? G.A : G.B) }, 'Vì sao?'),
          ),
        ),
      ),
    ];
  }

  function open(which = tab) {
    tab = which;
    const make = { viec: tasks, chon: choices, quen: () => [peopleList(app)], tin: heard, vi: because }[tab];
    const nav = h(
      'div',
      { class: 'the', role: 'tablist' },
      TABS.map(([k, t]) =>
        h('button', { type: 'button', role: 'tab', 'aria-selected': String(k === tab), onclick: () => open(k) }, t),
      ),
    );
    app.panel.open('so-tay', 'Sổ tay', h('div', {}, nav, h('div', { class: 'giay', role: 'tabpanel' }, make())), {
      hinh: icon('so', 26),
    });
  }
  return open;
}
