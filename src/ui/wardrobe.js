// Tủ đồ: bấm món nào thì mặc món đó liền, bấm lần nữa thì cởi ra. Kéo ngoài cảnh để xoay người.
import { h, icon } from './dom.js';
import { garment } from './garments.js';
import { keepFocus, rack, sellers } from './rack.js';
import { DRAWERS } from '../../data/clothes.js';
import { START } from '../play/outfit.js';
import { low } from '../sim/text.js';

/* Món lúc mới xuống xe, luôn có trong tủ */
const FIRST = {
  ao: { ten: 'Áo lúc mới tới', mac: me => ({ ao: me.ao }) },
  quan: { ten: 'Quần lúc mới tới', mac: me => ({ quan: me.quan }) },
  non: { ten: 'Nón lúc mới tới', mac: me => ({ non: me.non }) },
};

export function createWardrobe(app) {
  let tab = DRAWERS[0].k;

  function cards({ cho }) {
    const { shops: M, game: G } = app,
      on = M.wearing(),
      look = M.look(),
      act = f => () => {
        f();
        app.frame.cheer();
        keepFocus(draw);
      };
    const own = M.mine()
      .filter(o => cho.includes(o.cho))
      .map(o => {
        const worn = on.includes(o);
        return {
          id: o.id,
          ten: o.ten,
          note: worn ? 'Đang mặc' : '',
          hinh: garment(o, look),
          on: worn,
          run: act(() => (worn ? M.off(o.cho) : M.wear(o.id))),
        };
      });
    const first = cho
      .filter(slot => FIRST[slot] && (slot !== 'non' || G.me.non))
      .map(slot => {
        const worn =
          slot === 'non' ? G.me.mac?.non === undefined : !on.some(o => o.cho === slot || (o.cho === 'bo' && slot !== 'non'));
        return {
          id: 'dau.' + slot,
          ten: FIRST[slot].ten,
          note: worn ? 'Đang mặc' : '',
          hinh: garment({ cho: slot, mac: FIRST[slot].mac({ ...START, ...G.me }) }, look),
          on: worn,
          run: act(() => (worn && slot === 'non' ? M.off('non') : M.plain(slot))),
        };
      });
    return [...own, ...first];
  }

  function draw() {
    const { shops: M } = app,
      drawer = DRAWERS.find(d => d.k === tab),
      L = cards(drawer),
      any = M.mine().length > 0;
    app.panel.open(
      'tu-do',
      'Tủ đồ',
      rack({
        tabs: DRAWERS,
        tab,
        turn: k => {
          tab = k;
          keepFocus(draw);
        },
        cards: L,
        top: !L.some(o => !o.id.startsWith('dau.')) && h('p', { class: 'mo' }, `Bạn chưa có ${low(drawer.ten)} nào khác.`),
        more: sellers(app, 'Mua ở đâu', M.list(drawer.cho)),
      }),
      {
        hinh: icon('ao', 26),
        sub: app.frame.hint(),
        chan:
          any &&
          h(
            'div',
            { class: 'chan' },
            h(
              'div',
              { class: 'nut-nhom' },
              h(
                'button',
                {
                  type: 'button',
                  class: 'nut chinh',
                  'data-o': 'phoi',
                  onclick: () => {
                    M.mix();
                    app.frame.cheer();
                    keepFocus(draw);
                  },
                },
                'Phối đại một bộ',
              ),
              h(
                'button',
                {
                  type: 'button',
                  class: 'nut',
                  'data-o': 'cu',
                  onclick: () => {
                    M.reset();
                    keepFocus(draw);
                  },
                },
                'Mặc lại đồ cũ',
              ),
            ),
          ),
        xong: () => app.frame.back(),
      },
    );
  }
  return () => {
    if (app.mode !== 'choi') return;
    draw();
    app.frame.mirror();
  };
}
