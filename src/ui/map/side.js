// Cột bên cạnh bản đồ: chín vùng đã tới và chưa tới, hoặc mọi thứ của vùng đang xem.
import { h } from '../dom.js';
import { portrait } from '../face.js';
import { CAST } from '../../../data/residents.js';
import { REGION } from '../../../data/regions.js';
import { regionAt, tilesOf } from '../../world/area.js';
import { count, lotBadge } from './sheet.js';
import { homeSpot, shopSpots } from './places.js';

const ORDER = ['pho', 'song', 'ga', 'che', 'sen', 'tre', 'moi', 'gom', 'bien'];
const FACES = 4; // vẽ mặt bấy nhiêu người, còn lại đếm số

/* Mười sáu ô của một vùng thu nhỏ lại, ô nào đã đi tới thì đậm */
const grid16 = (k, open) =>
  `<svg width="27" height="27" viewBox="0 0 27 27" aria-hidden="true">${tilesOf(k)
    .map(
      (t, i) =>
        `<rect x="${(i % 4) * 7}" y="${(i >> 2) * 7}" width="6" height="6" fill="${open.has(t) ? '#0f5a55' : '#c5d8d4'}"/>`,
    )
    .join('')}</svg>`;

/* on: { go, zoom, lot, home(mã nhà đất), find(mã vùng chưa tới), ride(mã vùng), pick(cảnh), everyone() } */
export function createSide(app, on) {
  const { explore: X, pictures, lots, folk } = app,
    el = h('div', { class: 'cho-den cot' }),
    S = { el };
  const block = (title, ...kids) => h('section', {}, h('h3', {}, title), ...kids);

  /* ---------- Cả thung lũng ---------- */
  function row(k, marks) {
    const known = X.known.has(k),
      n = X.count(k),
      tasks = known ? marks.filter(m => regionAt(m.x, m.z) === k).length : 0;
    return h(
      'li',
      {},
      h(
        'button',
        { type: 'button', class: known ? '' : 'chua', onclick: () => (known ? on.zoom(k) : on.find(k)) },
        h('span', { class: 'o16', html: grid16(k, X.open) }),
        h(
          'span',
          { class: 'chu' },
          h('b', {}, known ? REGION[k].ten : REGION[k].goi),
          known && h('small', {}, n === 16 ? 'đã đi hết' : `đi được ${n}/16 ô`),
        ),
        tasks > 0 && count(tasks),
        known && lots.free(k) && lotBadge(),
      ),
    );
  }
  function whole(marks) {
    const { known } = X;
    el.replaceChildren(
      ...[
        known.size === 1 &&
          h(
            'p',
            { class: 'ta-vung' },
            'Quanh Phố Cũ còn tám vùng nữa. Đi hết một con đường là tới. Bạn đi tới đâu, bản đồ mở ra tới đó.',
          ),
        h(
          'ul',
          { class: 'ds-vung' },
          ORDER.map(k => row(k, marks)),
        ),
        h(
          'div',
          { class: 'giai nho' },
          h('span', {}, count(1), 'đang có chuyện'),
          h('span', {}, lotBadge(), 'có đất trống'),
          h('p', {}, folk.goal()),
        ),
      ].filter(Boolean),
    );
  }

  /* ---------- Một vùng ---------- */
  function people(k) {
    const { S: W } = app.game,
      rel = i => W.me?.rel[i]?.a || 0,
      L = [...folk.of(k)].sort((a, b) => rel(b) - rel(a) || a - b),
      rest = L.length - FACES;
    if (!L.length) return block('Người ở đây', h('p', { class: 'nho' }, 'Chưa có ai dọn tới. Mới có thợ xây.'));
    return block(
      'Người ở đây',
      h(
        'div',
        { class: 'dan-o' },
        L.slice(0, FACES).map(i =>
          h('button', {
            type: 'button',
            class: 'chan-dung',
            'data-person': i,
            title: CAST[i].short,
            'aria-label': CAST[i].name,
            html: portrait(app.looks(i), { size: 40, vui: W.p[i].mood / 45 }),
          }),
        ),
        rest > 0 && h('button', { type: 'button', class: 'link', onclick: () => on.everyone(k) }, `và ${rest} người nữa`),
      ),
    );
  }
  function land(k) {
    const now = lots.word(k),
      { dat } = REGION[k];
    if (now)
      return block(
        lots.head(k),
        h(
          'button',
          { type: 'button', class: 'the-dat xong', onclick: () => on.lot(k) },
          h('b', {}, now),
          h('span', {}, lots.note(k)),
        ),
      );
    if (!lots.free(k)) return null;
    return block(
      'Đất trống',
      h(
        'button',
        { type: 'button', class: 'the-dat', onclick: () => on.lot(k) },
        h('b', {}, dat.ten),
        h('span', {}, lots.hint(k)),
      ),
    );
  }
  /* Nhà đất của bạn và nhà đất đang bán ở vùng này */
  function homes(k) {
    if (app.mode !== 'choi') return null;
    const { property: E } = app,
      card = (id, cls) =>
        h(
          'button',
          { type: 'button', class: 'the-dat ' + cls, onclick: () => on.home(id) },
          h('b', {}, E.title(id)),
          h('span', {}, E.note(id)),
        ),
      mine = E.mine(k),
      sale = E.sale(k),
      soon = E.hidden(k);
    return [
      mine.length > 0 && block('Của bạn', ...mine.map(id => card(id, 'xong'))),
      (sale.length > 0 || soon) &&
        block(
          'Nhà đất đang bán',
          ...sale.map(id => card(id, 'rao')),
          soon && h('p', { class: 'nho' }, 'Đi hết vùng này thì có người bán cho bạn một miếng đất.'),
        ),
    ];
  }
  function shops() {
    const L = shopSpots(app),
      home = homeSpot();
    return block(
      'Quán xá',
      h(
        'ul',
        {},
        L.map(o =>
          h(
            'li',
            {},
            h(
              'button',
              { type: 'button', class: o.mo ? '' : 'nghi', onclick: () => on.go(o.x, o.z) },
              h('i', {}, o.so),
              h('span', {}, o.ten),
              !o.mo && h('small', {}, 'đóng cửa'),
            ),
          ),
        ),
        h(
          'li',
          {},
          h('button', { type: 'button', onclick: () => on.go(home.x, home.z) }, h('i', {}), h('span', {}, 'Nhà bà Sáu')),
        ),
      ),
    );
  }
  function work(k) {
    const { jobs: J } = app,
      L = app.mode === 'choi' ? J.list(k) : [];
    if (!L.length) return null;
    return block(
      'Việc làm',
      ...L.map(w =>
        h(
          'button',
          { type: 'button', class: 'viec cong' + (w.state === 'mo' ? '' : ' nghi'), onclick: () => on.go(w.at.x, w.at.z) },
          h('b', {}, w.ten),
          h('span', {}, `${J.pay(w)}. ${J.when(w)}`),
        ),
      ),
    );
  }
  function one(k, marks, here) {
    const V = REGION[k],
      left = 16 - X.count(k),
      L = marks.filter(m => regionAt(m.x, m.z) === k),
      view = pictures.front(k);
    view.className = 'anh-vung';
    view.setAttribute('role', 'img');
    view.setAttribute('aria-label', `${V.ten} nhìn từ dưới đất`);
    el.replaceChildren(
      ...[
        view,
        h('p', { class: 'ta-vung' }, V.ta),
        here !== k &&
          app.mode === 'choi' &&
          h(
            'button',
            { type: 'button', class: 'nut chinh rong', onclick: () => on.ride(k) },
            (k === 'pho' ? 'Về ' : 'Tới ') + V.ten,
            h('small', {}, app.travel.price(k)),
          ),
        left > 0 && h('p', { class: 'nho' }, `Còn ${left} ô chưa đi tới, có thể còn chuyện khác.`),
        L.length > 0 &&
          block(
            'Đang có chuyện',
            ...L.map(m => {
              const b = h(
                'button',
                { type: 'button', class: 'viec' + (m.main ? ' chinh' : ''), onclick: () => on.go(m.x, m.z, m.c) },
                h('b', {}, m.title),
                m.c.s?.ta && h('span', {}, m.c.s.ta),
              );
              b.onpointerenter = b.onfocus = () => on.pick(m.c);
              b.onpointerleave = b.onblur = () => on.pick(null);
              return b;
            }),
          ),
        work(k),
        land(k),
        homes(k),
        k === 'pho' && shops(),
        people(k),
      ]
        .flat()
        .filter(Boolean),
    );
    el.scrollTop = 0;
  }
  S.show = (k, marks) => {
    const p = app.walker.p;
    if (k) one(k, marks, app.mode === 'choi' ? regionAt(p.x, p.z) : '');
    else whole(marks);
  };
  return S;
}
