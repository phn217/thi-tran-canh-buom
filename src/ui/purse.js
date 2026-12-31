// Ví của bạn: còn bao nhiêu tiền, có nhà đất gì, chỗ nào đang cần người làm, món nào cần chở giùm, mua sắm ở đâu, tiền ra vào những gì.
import { h, icon } from './dom.js';
import { sellers } from './rack.js';
import { ledger } from '../sim/ledger.js';
import { tien } from '../sim/text.js';
import { PROPERTY } from '../../data/property.js';
import { REGION } from '../../data/regions.js';

const ROWS = 8; // sổ thu chi ghi lại bấy nhiêu lần gần nhất
const ORDER = { mo: 0, som: 1, tre: 2, xong: 3, nhan: 0, cam: 0 };

export function createPurse(app) {
  const btn = (text, onclick, o = {}) => h('button', { type: 'button', class: 'nut' + (o.cls || ''), onclick, ...o }, text);
  const row = (title, note, ...side) => h('li', {}, h('div', {}, h('b', {}, title), h('small', {}, note)), ...side);
  const quiet = text => h('span', { class: 'da' }, text);

  /* ---------- Món đang chở ---------- */
  function load() {
    const { errands: E } = app,
      now = E.now();
    if (!now) return null;
    const o = E.list().find(o => o.id === now.id);
    return h(
      'section',
      { class: 'dang-cho' },
      h('h3', {}, now.got ? 'Đang chở ' + o.vat.toLowerCase() : 'Đã nhận chở ' + o.vat.toLowerCase()),
      h(
        'p',
        {},
        now.got
          ? `Giao cho ${E.whom(o.id, 'toi')}, được ${tien(o.cong)}.`
          : `Tới chỗ ${E.whom(o.id, 'tu')} lấy đồ, rồi đem cho ${E.whom(o.id, 'toi')}, được ${tien(o.cong)}.`,
      ),
      h(
        'div',
        { class: 'nut-nhom' },
        btn(now.got ? 'Tới chỗ giao' : 'Tới chỗ lấy', () => E.go(o.id), { cls: ' chinh' }),
        btn('Trả lại, không chở nữa', () => {
          E.drop();
          open();
        }),
      ),
    );
  }
  /* ---------- Nhà đất ---------- */
  function estate(title, ids) {
    if (!ids.length) return null;
    const { property: E } = app;
    return h(
      'section',
      {},
      h('h3', {}, title),
      h(
        'ul',
        { class: 'ds' },
        ids.map(id =>
          row(
            E.title(id),
            `${REGION[PROPERTY[id].vung].ten}. ${E.note(id)}`,
            btn('Coi', () => app.estate(id)),
          ),
        ),
      ),
    );
  }
  /* ---------- Việc làm ---------- */
  function work() {
    const { jobs: J } = app,
      far = w => app.far(w.at),
      L = J.list().sort((a, b) => ORDER[a.state] - ORDER[b.state] || far(a) - far(b));
    return h(
      'section',
      {},
      h('h3', {}, 'Chỗ cần người làm'),
      h(
        'ul',
        { class: 'ds' },
        L.map(w =>
          row(
            w.ten,
            `${REGION[w.vung].ten}, ${J.pay(w)}. ${w.state === 'mo' ? J.when(w) : ''}`,
            w.state === 'mo' ? btn('Đi tới', () => J.go(w.id)) : quiet(J.when(w)),
          ),
        ),
      ),
      app.explore.known.size < 9 && h('p', { class: 'nho' }, 'Đi tới vùng mới thì có thêm việc.'),
    );
  }
  /* ---------- Đồ cần chở ---------- */
  function parcels() {
    const { errands: E } = app,
      now = E.now(),
      L = E.list()
        .filter(o => o.id !== now?.id)
        .sort((a, b) => ORDER[a.state] - ORDER[b.state]);
    if (!L.length) return null;
    return h(
      'section',
      {},
      h('h3', {}, 'Đồ cần chở giùm hôm nay'),
      h(
        'ul',
        { class: 'ds' },
        L.map(o =>
          row(
            o.vat,
            (E.region(o.tu) === E.region(o.toi) ? `Từ ${o.tu} tới ` : `Từ ${E.whom(o.id, 'tu')} tới `) +
              `${E.whom(o.id, 'toi')}, ${tien(o.cong)}`,
            o.state === 'xong'
              ? quiet('Giao rồi')
              : btn(
                  'Nhận chở',
                  () => {
                    E.take(o.id);
                    open();
                  },
                  { disabled: !!now, title: now ? 'Mỗi lúc chỉ chở được một món' : '' },
                ),
          ),
        ),
      ),
    );
  }
  /* ---------- Tiền ra vào ---------- */
  function flowing() {
    const { game: G } = app,
      L = ledger(G.B.over, G.S.me.loi).slice(0, ROWS);
    if (!L.length) return null;
    return h(
      'section',
      {},
      h('h3', {}, 'Tiền ra vào'),
      h(
        'ul',
        { class: 'thu-chi' },
        L.map(o =>
          h(
            'li',
            {},
            h('p', {}, h('small', {}, `Ngày ${o.day - G.day0 + 1}, ${o.hour} giờ`), o.txt),
            h(
              'b',
              { class: o.m > 0 ? 'vao' : 'ra' },
              o.m === -Infinity ? 'hết ví' : `${o.m > 0 ? '+' : '−'}${tien(Math.abs(o.m))}`,
            ),
          ),
        ),
      ),
    );
  }

  function open() {
    if (app.mode !== 'choi') return;
    app.panel.open(
      'vi-tien',
      'Ví của bạn',
      h(
        'div',
        { class: 'giay' },
        ...[
          load(),
          estate('Nhà đất của bạn', app.property.mine()),
          work(),
          parcels(),
          sellers(app, 'Mua sắm ở đâu'),
          estate('Nhà đất đang bán', app.property.sale()),
          flowing(),
        ].filter(Boolean),
      ),
      { hinh: icon('tien', 26), sub: 'Đang có ' + tien(app.game.money) },
    );
  }
  return open;
}
