// Chọn làm gì trên một lô đất trống: xem thử ngay trên cảnh thật, nghe bốn người nói ra nói vào, rồi mới quyết.
// Làm xong rồi thì tờ giấy này kể những chuyện xảy ra sau đó. Nội dung nằm ở data/buildings.js.
import { h, icon } from './dom.js';
import { portrait } from './face.js';
import { BUILDINGS } from '../../data/buildings.js';
import { REGION } from '../../data/regions.js';
import { byName } from '../../data/residents.js';
import { cap, low, tien } from '../sim/text.js';
import { centre } from '../world/area.js';

const PART = 0.62; // trên điện thoại, tờ giấy này che bấy nhiêu phần chiều cao

export function createBuild(app) {
  const pictures = {}; // ảnh của từng cách, chụp một lần
  let key = '';

  /* ---------- Máy quay ---------- */
  function shot(k, use) {
    const { x, z } = centre(k),
      { u, v, may, mayXay } = REGION[k].dat,
      [p, t, f] = (use === 'dang' && mayXay) || may;
    return {
      centre: { x: x + u, z: z + v },
      at(to) {
        const tall = app.cam.tall ? 1.25 : 1; // màn hình đứng thì lùi ra một chút cho thấy đủ bề ngang
        to.t.set(x + t[0], t[2], z + t[1]);
        to.p.set(x + t[0] + (p[0] - t[0]) * tall, t[2] + (p[2] - t[2]) * tall, z + t[1] + (p[1] - t[1]) * tall);
        to.f = f;
      },
    };
  }
  function picture(k, c) {
    const id = `${k}.${c}`;
    if (!pictures[id]) {
      const { regions } = app.town;
      regions.preview(k, c, false);
      pictures[id] = app.loop.still(shot(k), 320, 180);
    }
    return pictures[id];
  }

  /* ---------- Đang chọn ---------- */
  function choose(k) {
    const { lots, panel, town } = app,
      B = BUILDINGS[k],
      { dat, ten } = REGION[k],
      cards = {},
      tell = h(
        'div',
        { class: 'ke-ra', 'aria-live': 'polite' },
        h('p', { class: 'mo' }, 'Chọn một cách để xem thử ngay ngoài kia.'),
      ),
      foot = h('div', { class: 'chan', hidden: true });

    const list = (title, L, cls) =>
      h(
        'div',
        { class: cls },
        h('h3', {}, title),
        h(
          'ul',
          {},
          L.map(s => h('li', {}, s)),
        ),
      );
    function look(c) {
      const o = B[c],
        why = lots.why(k, c),
        left = app.game.money - o.gia * 1000;
      for (const q in cards) {
        cards[q].setAttribute('aria-checked', String(q === c));
        cards[q].tabIndex = q === c ? 0 : -1;
      }
      town.regions.preview(k, c);
      tell.replaceChildren(
        h('p', {}, o.ta),
        h('div', { class: 'hai-cot' }, list('Được', o.duoc, 'duoc'), list('Mất', o.mat, 'mat-di')),
        h(
          'ul',
          { class: 'y-kien' },
          o.y.map(([who, says, v]) =>
            h(
              'li',
              { class: v > 0 ? 'thuan' : 'chong' },
              h('button', {
                type: 'button',
                class: 'chan-dung',
                'data-person': byName[who],
                'aria-label': who,
                html: portrait(app.looks(byName[who]), { size: 40, vui: v > 0 ? 0.8 : -0.6, may: v > 0 ? 0 : 0.7 }),
              }),
              h('div', {}, h('b', {}, who, h('em', {}, v > 0 ? 'muốn' : 'không muốn')), h('p', {}, says)),
            ),
          ),
        ),
      );
      const days = o.lau === 1 ? 'một ngày' : `${o.lau} ngày`;
      foot.hidden = false;
      foot.replaceChildren(
        h(
          'button',
          {
            type: 'button',
            class: 'nut chinh rong to',
            disabled: !!why,
            onclick: () => {
              panel.close();
              lots.start(k, c);
            },
          },
          o.nut,
        ),
        h(
          'p',
          { class: 'nho' + (why ? ' chua-duoc' : '') },
          why ||
            (o.gia
              ? `Mất ${days}, cần ${o.phu} người phụ, đang có ${lots.helpers()}. Làm xong còn ${tien(left)}.`
              : `Bạn giữ ${tien(app.game.money)} cho lô đất khác.`),
        ),
      );
    }
    const pick = h('div', { class: 'ba-the', role: 'radiogroup', 'aria-label': 'Ba cách' });
    dat.chon.forEach((c, n) => {
      const o = B[c];
      cards[c] = h(
        'button',
        { type: 'button', role: 'radio', 'aria-checked': 'false', tabIndex: n ? -1 : 0, onclick: () => look(c) },
        h('img', { src: picture(k, c), alt: '' }),
        h('b', {}, o.ngan || o.ten),
        h('small', {}, o.gia ? tien(o.gia * 1000) : 'Không tốn gì'),
      );
      pick.append(cards[c]);
    });
    town.regions.preview(k);
    /* Mũi tên trái phải đổi cách */
    pick.onkeydown = e => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: 2, ArrowUp: 2 }[e.code];
      if (!step) return;
      e.preventDefault();
      e.stopPropagation();
      const c = dat.chon[(dat.chon.findIndex(q => cards[q] === document.activeElement) + step) % 3];
      look(c);
      cards[c].focus();
    };
    open(k, dat.ten, `Đất trống ở ${ten}`, [pick, tell], foot);
  }

  /* ---------- Đang làm, hoặc đã xong ---------- */
  function story(k) {
    const { lots } = app,
      o = lots.option(k),
      left = lots.left(k),
      quiet = lots.head(k) === 'Bạn chọn để yên',
      map = h('button', { type: 'button', class: 'nut chinh', onclick: () => app.map(k) }, 'Xem trên bản đồ');
    if (left) {
      open(
        k,
        quiet ? o.ten : `Đang làm ${low(o.ten)}`,
        `Ở ${REGION[k].ten}`,
        [
          h('p', { class: 'lon' }, o.ta),
          h(
            'p',
            {},
            quiet
              ? 'Vài bữa nữa quay lại, coi chỗ này khác đi ra sao.'
              : `${lots.when(left)}. Ai quý bạn thì đang ở đây phụ một tay.`,
          ),
        ],
        h('div', { class: 'chan' }, h('div', { class: 'nut-nhom' }, map)),
      );
      return;
    }
    open(
      k,
      o.xong,
      `Ở ${REGION[k].ten}`,
      [
        h(
          'ul',
          { class: 'doi-thay' },
          o.ke.map(([title, text]) => h('li', {}, h('b', {}, title), h('p', {}, text))),
        ),
        h('p', { class: 'nho' }, cap(low(o.gon)) + '.'),
      ],
      h('div', { class: 'chan' }, h('div', { class: 'nut-nhom' }, map)),
    );
  }

  function open(k, title, sub, body, foot) {
    key = k;
    app.panel.open('xay', title, h('div', { class: 'giay' }, body), {
      sub,
      hinh: icon('nha', 26),
      chan: foot,
      xong: () => {
        app.town.regions.preview(key);
        app.frame.back();
      },
    });
    app.frame.show(shot(k, app.lots.option(k) && app.lots.left(k) ? 'dang' : ''), { part: PART });
  }
  return k => {
    app.town.regions.build(k);
    if (app.lots.option(k)) story(k);
    else choose(k);
  };
}
