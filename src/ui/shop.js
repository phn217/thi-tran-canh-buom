// Cửa hàng: bấm một món thì mặc thử ngay, ưng thì mua. Người bán đứng cạnh nói đôi câu. Hàng và lời nói ở data/clothes.js.
import { h } from './dom.js';
import { portrait } from './face.js';
import { garment } from './garments.js';
import { keepFocus, rack } from './rack.js';
import { CUTS, DRAWERS, DYES } from '../../data/clothes.js';
import { CAST } from '../../data/residents.js';
import { bizName, cap, low, tien } from '../sim/text.js';
import { ME } from '../world/util.js';

const HAIR = [
  { k: 'toc', ten: 'Cắt tóc' },
  { k: 'nhuom', ten: 'Nhuộm' },
];

export function createShop(app) {
  return i => {
    const { shops: M, game: G } = app,
      keys = M.keys(i),
      goods = M.goods(keys),
      tabs = [...(keys.includes('toc') ? HAIR : []), ...DRAWERS.filter(d => goods.some(o => d.cho.includes(o.cho)))];
    if (!tabs.length) return;
    let tab = tabs[0].k,
      pick = null, // món đang thử: { id, ten, gia, look, buy, had }
      line = M.says(keys, 'moi', i);

    /* ---------- Từng món ---------- */
    const hairs = what => {
      const now = M.look()[what === 'toc' ? 'toc' : 'mautoc'],
        { gia } = what === 'toc' ? CUTS : DYES;
      return Object.entries(what === 'toc' ? CUTS.kieu : DYES.mau).map(([v, ten]) => {
        const hair = what === 'toc' ? { toc: v } : { mautoc: v };
        return {
          id: `${what}.${v}`,
          ten,
          gia: M.price(gia, i),
          had: v === now,
          hair: true,
          look: () => M.look(null, hair),
          hinh: portrait({ ...M.look(null, hair), non: '' }, { vui: 0.6 }),
          cau: what === 'toc' ? 'Cắt kiểu này' : 'Nhuộm màu này',
          buy: () => M.hair(what, v, i),
        };
      });
    };
    const things = d =>
      goods
        .filter(o => d.cho.includes(o.cho))
        .map(o => ({
          id: o.id,
          ten: o.ten,
          gia: M.price(o.gia, i),
          had: M.own(o.id),
          look: () => M.look(o.id),
          hinh: garment(o, M.look()),
          cau: 'Mua ' + low(o.ten),
          buy: () => M.buy(o.id, i),
        }));
    const list = () => (HAIR.some(t => t.k === tab) ? hairs(tab) : things(DRAWERS.find(d => d.k === tab)));

    function attempt(o) {
      pick = pick?.id === o.id ? null : o;
      app.people.dress(ME, pick ? pick.look() : M.look());
      if (pick) {
        line = M.says(keys, 'thu', i);
        app.frame.cheer();
      }
      keepFocus(draw);
    }
    function buy() {
      if (!pick.buy()) return;
      pick = null;
      line = M.says(keys, 'cam', i);
      app.frame.cheer();
      keepFocus(draw);
    }

    /* ---------- Phần ở đáy: mua hay không ---------- */
    function foot() {
      if (!pick) return h('div', { class: 'chan' }, h('p', { class: 'nho' }, 'Bấm một món để thử.'));
      const short = pick.gia - G.money,
        wear = pick.had && !pick.hair;
      return h(
        'div',
        { class: 'chan' },
        h(
          'button',
          {
            type: 'button',
            class: 'nut chinh rong to',
            'data-o': 'mua',
            disabled: pick.had ? pick.hair : short > 0,
            onclick: wear
              ? () => {
                  M.wear(pick.id);
                  pick = null;
                  keepFocus(draw);
                }
              : buy,
          },
          wear ? 'Mặc luôn' : `${pick.cau}, ${tien(pick.gia)}`,
        ),
        h(
          'p',
          { class: 'nho' + (!pick.had && short > 0 ? ' chua-duoc' : '') },
          pick.had
            ? pick.hair
              ? 'Tóc bạn đang vậy.'
              : 'Món này của bạn rồi.'
            : short > 0
              ? `Bạn còn thiếu ${tien(short)}.`
              : `Xong thì bạn còn ${tien(-short)}.`,
        ),
      );
    }
    function draw() {
      const { S } = app.game,
        biz = S.b[S.p[i]?.boss],
        less = M.off100(i),
        shop = biz && keys.includes(biz.k) ? cap(bizName(biz)) : `Đồ của ${CAST[i].short}`;
      app.panel.open(
        'cua-hang',
        shop,
        rack({
          tabs,
          tab,
          turn: k => {
            tab = k;
            keepFocus(draw);
          },
          cards: list().map(o => ({
            id: o.id,
            ten: o.ten,
            note: o.had ? (o.hair ? 'Đang để' : 'Của bạn') : tien(o.gia),
            hinh: o.hinh,
            on: pick?.id === o.id,
            cua: o.had,
            run: () => attempt(o),
          })),
          top: h('p', { class: 'loi', 'aria-live': 'polite' }, h('b', {}, CAST[i].short), line),
        }),
        {
          hinh: portrait(app.looks(i), { size: 46, vui: 0.8 }),
          sub: `Bạn có ${tien(app.game.money)}${less ? `, được bớt ${less}%` : ''}`,
          chan: foot(),
          xong: () => {
            app.dress();
            app.frame.back();
          },
        },
      );
    }
    draw();
    app.frame.mirror();
  };
}
