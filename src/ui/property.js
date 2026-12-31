// Tờ giấy coi nhà đất: đang bán thì hỏi mua, của bạn rồi thì sơn, trang trí, cất thêm, ngủ lại, hoặc bán đi.
// Thử cái gì cũng thấy ngay ngoài cảnh thật. Giá và chữ ở data/property.js, việc làm thật sự ở src/play/property.js.
import { $, h, icon } from './dom.js';
import { portrait } from './face.js';
import { choice } from './choice.js';
import { keepFocus, rack } from './rack.js';
import { restRows } from './settings.js';
import { createCards } from './property/pictures.js';
import { DECOR, PAINT, PROPERTY, ROOFING, ROOFS, USES, WALLS } from '../../data/property.js';
import { REGION } from '../../data/regions.js';
import { byName } from '../../data/residents.js';
import { low, said, tien } from '../sim/text.js';

const PART = 0.57, // trên điện thoại, tờ giấy này che bấy nhiêu phần chiều cao
  SPAN = 4.7, // bề ngang phải thấy được
  TABS = [
    { k: 'o', ten: 'Ở' },
    { k: 't', ten: 'Sơn tường' },
    { k: 'm', ten: 'Lợp mái' },
    { k: 'do', ten: 'Trang trí' },
  ],
  HINT = { t: 'Bấm một màu để coi thử.', m: 'Bấm một kiểu mái để coi thử.', do: 'Bấm một món để coi thử.' };

export function createEstate(app) {
  let id = '',
    tab = 'o',
    pick = null, // đang thử: mã màu, mã món, hoặc mã thứ định cất
    ask = false, // đang hỏi lại trước khi bán
    cards = null;
  const btn = (text, onclick, cls = '', o = {}) => h('button', { type: 'button', class: 'nut ' + cls, onclick, ...o }, text);

  /* ---------- Máy quay ---------- */
  function shot() {
    const { at } = app.property,
      [x, y, z, wide = 38] = PROPERTY[id].may || [2.6, 2.4, 6],
      t = at(id, 0, -0.4);
    return {
      centre: at(id, 0, 0),
      at(to) {
        /* Màn hình đứng thì lùi ra một chút, rồi mở góc nhìn cho thấy đủ bề ngang */
        const { tall, cam } = app.cam,
          k = tall ? 1.2 : 1,
          eye = at(id, x * k, (z + 0.4) * k - 0.4),
          far = Math.hypot(x, y - 0.7, z + 0.4) * k;
        to.p.set(eye.x, 0.7 + (y - 0.7) * k, eye.z);
        to.t.set(t.x, 0.7, t.z);
        to.f = Math.max(wide, (Math.atan(SPAN / 2 / cam.aspect / far) * 360) / Math.PI);
      },
    };
  }

  /* ---------- Thử, rồi mới trả tiền ---------- */
  const TRY = {
    t: v => ({ look: { t: v } }),
    m: v => ({ look: { m: v } }),
    do: k => ({ bay: [...Object.keys(DECOR).filter(q => app.property.owns(id, q)), k] }),
  };
  const preview = (change = null, thin = false) => app.town.regions.estates.preview(id, change, thin);
  function attempt(v) {
    pick = pick === v ? null : v;
    preview(pick && TRY[tab](pick));
    keepFocus(draw);
  }
  /* Làm xong một việc thì vẽ lại, cảnh ngoài kia đã đổi thật rồi */
  const done = f => () => {
    preview();
    f();
    pick = null;
    ask = false;
    keepFocus(draw);
  };
  /* Nút trả tiền ở đáy, kèm một câu nói rõ xong thì còn bao nhiêu */
  function pay(text, gia, run) {
    const short = gia - app.game.money;
    return h(
      'div',
      { class: 'chan' },
      btn(`${text}, ${tien(gia)}`, done(run), 'chinh rong to', { 'data-o': 'mua', disabled: short > 0 }),
      h(
        'p',
        { class: 'nho' + (short > 0 ? ' chua-duoc' : '') },
        short > 0 ? `Bạn còn thiếu ${tien(short)}.` : `Xong thì bạn còn ${tien(-short)}.`,
      ),
    );
  }

  /* ---------- Bán lại ---------- */
  function selling() {
    const { property: E } = app,
      what = E.state(id) === 'nha' ? 'căn nhà này' : 'chỗ này';
    if (!ask)
      return h(
        'p',
        {},
        h(
          'button',
          {
            type: 'button',
            class: 'link',
            'data-o': 'ban',
            onclick: () => {
              ask = true;
              keepFocus(draw);
              $('#bang .hoi').scrollIntoView({ block: 'nearest' });
            },
          },
          `Bán lại ${what}`,
        ),
      );
    return h(
      'div',
      { class: 'hoi' },
      h('p', {}, `Bán đi thì bạn lấy về ${tien(E.worth(id))}. Màu sơn và đồ trang trí không lấy lại được.`),
      btn(
        'Bán',
        () => {
          preview();
          ask = false;
          E.sell(id);
          app.panel.close();
        },
        'hong',
        { 'data-o': 'ban' },
      ),
      btn('Giữ lại', () => {
        ask = false;
        keepFocus(draw);
      }),
    );
  }

  /* ---------- Từng tờ ---------- */
  /* Người bán đứng ra nói một câu */
  function seller() {
    const { chu, loi } = PROPERTY[id],
      i = byName[chu];
    return h(
      'div',
      { class: 'chu-dat' },
      h('button', {
        type: 'button',
        class: 'chan-dung',
        'data-person': i,
        'aria-label': chu,
        html: portrait(app.looks(i), { size: 46, vui: 0.7 }),
      }),
      h('p', {}, h('b', {}, chu), said(i, app.game.me, loi)),
    );
  }
  const uses = () =>
    choice(
      'Làm gì trên đất này',
      Object.entries(USES).map(([k, o]) => ({ id: k, ten: o.ngan || o.ten, note: tien(o.gia), anh: cards.use(k) })),
      k => {
        pick = k;
        preview({ kind: k, ten: app.game.me.ten.toLocaleUpperCase('vi'), chin: true }, true);
        keepFocus(draw);
      },
      pick,
    );
  function sale() {
    const { ten, ta, gia, nha, vung } = PROPERTY[id];
    open(
      ten,
      `${nha ? 'Nhà' : 'Đất'} đang bán ở ${REGION[vung].ten}`,
      [
        h('p', { class: 'lon' }, ta),
        seller(),
        nha
          ? h('p', {}, 'Mua rồi thì bạn ngủ ở đây, sơn lại tường, đổi mái, đặt đồ trước sân.')
          : h('section', {}, h('h3', {}, 'Mua rồi thì làm được'), uses()),
        !nha && pick && h('p', { 'aria-live': 'polite' }, USES[pick].ta),
      ],
      pay(nha ? 'Mua nhà' : 'Mua đất', gia, () => app.property.buy(id)),
    );
  }
  function empty() {
    const o = USES[pick];
    open(
      'Miếng đất của bạn',
      `Ở ${REGION[PROPERTY[id].vung].ten}, còn để trống`,
      [uses(), h('p', { 'aria-live': 'polite' }, o ? o.ta : 'Chọn một thứ để coi thử ngay trên đất.'), selling()],
      o ? pay(o.nut, o.gia, () => app.property.build(id, pick)) : null,
    );
  }
  /* Vườn rau, quán nước, phòng trọ, hoặc đang cất dở */
  function running() {
    const { property: E } = app,
      k = E.state(id),
      here = E.here(id),
      o = USES[k],
      foot = E.ripe(id) && here ? btn('Hái rau', () => (app.panel.close(), E.harvest(id)), 'chinh rong to') : !here && go();
    open(
      k === 'dang' ? `Đang làm ${low(E.title(id))}` : E.title(id),
      `Của bạn, ở ${REGION[PROPERTY[id].vung].ten}`,
      [
        h('p', { class: 'lon' }, o ? o.ta : E.note(id).replace('Đang làm', 'Thợ đang làm') + '.'),
        h('p', {}, o ? E.note(id) + '.' : 'Ai quý bạn thì ghé phụ một tay.'),
        k !== 'dang' && selling(),
      ],
      foot && h('div', { class: 'chan' }, foot),
    );
  }
  const go = () =>
    btn(
      'Đi tới',
      () => {
        app.panel.close();
        app.property.go(id);
      },
      'chinh rong to',
    );

  /* Căn nhà của bạn */
  function goods() {
    const { property: E } = app,
      look = E.look(id),
      make = (k, ten, hinh, had, note) => ({ id: k, ten, hinh, note, cua: had, on: pick === k, run: () => attempt(k) });
    if (tab === 't')
      return Object.entries(WALLS).map(([k, [ten]]) =>
        make(k, ten, cards.wall(look, k), k === look.t, k === look.t ? 'Đang sơn' : ''),
      );
    if (tab === 'm')
      return Object.entries(ROOFS).map(([k, [ten]]) =>
        make(k, ten, cards.roof(look, k), k === look.m, k === look.m ? 'Đang lợp' : ''),
      );
    return Object.entries(DECOR).map(([k, o]) => {
      const had = E.owns(id, k);
      return had === undefined
        ? make(k, o.ten, cards.thing(k), false, tien(o.gia))
        : {
            ...make(k, o.ten, cards.thing(k), true, had ? 'Đang bày' : 'Đã cất'),
            on: !!had,
            run: done(() => E.toggle(id, k)),
          };
    });
  }
  function living() {
    const { property: E } = app,
      here = E.here(id);
    return h(
      'div',
      { class: 'o-nha' },
      h(
        'p',
        { class: 'lon' },
        here ? 'Cửa của bạn, chìa khóa của bạn. Vô nghỉ một chút đi.' : 'Bạn đang ở xa. Về tới nhà thì nghỉ, ngủ lại được.',
      ),
      here && restRows(app, id),
      h(
        'p',
        { class: 'nho' },
        E.home() === id ? 'Tối nào bạn cũng về đây ngủ.' : 'Ngủ ở đây một đêm thì từ đó về sau, tối bạn về đây.',
      ),
      selling(),
    );
  }
  function home() {
    const { property: E } = app,
      own = tab === 'o',
      foot = own
        ? !E.here(id) && h('div', { class: 'chan' }, go())
        : !pick
          ? h('div', { class: 'chan' }, h('p', { class: 'nho' }, HINT[tab]))
          : tab === 't'
            ? pay('Sơn màu này', PAINT, () => E.paint(id, pick))
            : tab === 'm'
              ? pay('Lợp mái này', ROOFING, () => E.reroof(id, pick))
              : pay('Mua ' + low(DECOR[pick].ten), DECOR[pick].gia, () => E.decorate(id, pick));
    paper(
      E.title(id),
      `Của bạn, ở ${REGION[PROPERTY[id].vung].ten}`,
      rack({
        tabs: TABS,
        tab,
        turn: k => {
          tab = k;
          pick = null;
          ask = false;
          preview();
          keepFocus(draw);
        },
        cards: own ? [] : goods(),
        more: own && living(),
      }),
      foot,
    );
  }

  /* ---------- Mở ra ---------- */
  function paper(title, sub, body, chan) {
    app.panel.open('nha-dat', title, body, {
      sub,
      hinh: icon('nha', 26),
      chan: chan || null,
      xong: () => {
        preview();
        app.frame.back();
      },
    });
  }
  const open = (title, sub, kids, chan) => paper(title, sub, h('div', { class: 'giay' }, kids), chan);
  function draw() {
    const k = app.property.state(id);
    if (k === 'ban') sale();
    else if (k === 'trong') empty();
    else if (k === 'nha') home();
    else running();
  }
  return which => {
    if (app.mode !== 'choi') return;
    if (id) preview();
    app.town.regions.build(PROPERTY[which].vung);
    cards ??= createCards(app);
    app.property.heard(which);
    id = which;
    tab = 'o';
    pick = null;
    ask = false;
    draw();
    app.frame.show(shot(), { part: PART });
  };
}
