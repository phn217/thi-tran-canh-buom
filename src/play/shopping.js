// Mua sắm: ai đang bán, bán những gì, bớt cho bạn bao nhiêu, và những món trong tủ của bạn. Danh sách đồ ở data/clothes.js.
import { CLOTHES, CUTS, DYES, SELLERS } from '../../data/clothes.js';
import { REGION } from '../../data/regions.js';
import { CAST, byName } from '../../data/residents.js';
import { KINDS } from '../../data/shops.js';
import { bizName, low, said, tien } from '../sim/text.js';
import { regionAt } from '../world/area.js';
import { working } from '../world/crowd.js';
import { MUST, off, outfit, put } from './outfit.js';

const BIG = 500; // từ giá này trở lên thì ghi vào sổ, sau này quay lại lúc chưa mua được
/* Quý bạn tới mức nào thì bớt bao nhiêu phần */
const CUT = [
  [40, 0.15],
  [15, 0.08],
];
const five = v => Math.max(5, Math.round(v / 5) * 5);
export const discount = a => CUT.find(([least]) => a >= least)?.[1] || 0;

export function createShops(app) {
  const M = {};
  const me = () => app.game.me || {},
    state = () => app.game.S.me || {};

  /* ---------- Tủ đồ ---------- */
  M.own = id => !!state().tu?.[id];
  /* Những món của bạn, món mới mua đứng trước */
  M.mine = () =>
    Object.keys(state().tu || {})
      .filter(id => CLOTHES[id])
      .reverse()
      .sort((a, b) => state().tu[b] - state().tu[a])
      .map(id => CLOTHES[id]);
  /* Vẻ ngoài của bạn. more: thử thêm món này, chưa mua cũng được. hair: thử kiểu tóc, màu tóc */
  M.look = (more, hair) => {
    const { toc, nhuom } = state().f || {},
      m = me();
    return outfit(
      { ...m, toc: toc || m.toc || 'bob', mautoc: nhuom || m.mautoc || '#231a18', ...hair, mac: more ? put(m.mac, more) : m.mac },
      id => id === more || M.own(id),
    );
  };
  /* Đang mặc những món nào */
  M.wearing = () => {
    const on = me().mac || {},
      whole = on.bo && M.own(on.bo);
    return Object.entries(on)
      .filter(([slot, id]) => id && CLOTHES[id] && M.own(id) && !(whole && MUST.includes(slot)))
      .map(([, id]) => CLOTHES[id]);
  };
  function set(on) {
    app.game.me.mac = on;
    app.sound.play('ao');
    app.dress();
    app.save();
  }
  M.wear = id => set(put(me().mac, id));
  M.off = slot => set(off(me().mac, slot));
  /* Mặc lại món lúc mới tới ở riêng một chỗ */
  M.plain = slot => {
    const on = { ...me().mac };
    delete on[slot];
    if (MUST.includes(slot)) delete on.bo;
    set(on);
  };
  /* Mặc lại đúng bộ đồ lúc mới xuống xe */
  M.reset = () => set({});
  /* Phối đại một bộ từ những món đang có */
  M.mix = () => {
    const own = slot => M.mine().filter(o => o.cho === slot),
      { random } = app,
      any = L => L[Math.floor(random() * L.length)]?.id,
      on = {};
    for (const slot of ['non', 'kinh', 'co', 'lung', 'khoac']) if (random() < 0.55) on[slot] = any(own(slot));
    if (own('bo').length && random() < 0.4) on.bo = any(own('bo'));
    else for (const slot of MUST) if (random() < 0.85) on[slot] = any(own(slot));
    if (!on.non && random() < 0.5) on.non = '';
    for (const slot in on) if (on[slot] === undefined) delete on[slot];
    set(on);
  };

  /* ---------- Người bán ---------- */
  const open = k => app.game.S.b.find(b => b.k === k && b.open);
  /* Người này đang bán những gì: khóa trong SELLERS. Phố không còn tiệm may nào thì tạp hóa lấy đồ may sẵn về bán */
  M.keys = i => {
    const { S } = app.game,
      shop = working(S, i) ? S.b[S.p[i].boss] : null,
      L = [CAST[i].short, shop?.k].filter(k => SELLERS[k]);
    if (shop?.k === 'taphoa' && !open('may')) L.push('may');
    return L;
  };
  M.goods = keys => Object.values(CLOTHES).filter(o => keys.includes(o.ban));
  M.off100 = i => Math.round(discount(state().rel?.[i]?.a || 0) * 100);
  M.price = (gia, i) => five(gia * (1 - discount(state().rel?.[i]?.a || 0)));

  /* Mỗi chỗ bán một dòng, cho tủ đồ và ví tiền: { k, i, ten, note, vung, co: đi tới được không }. slots: chỉ lấy chỗ có bán đồ mặc ở đó */
  M.list = slots => {
    const { game, explore, crowd } = app,
      { S, h } = game,
      L = [];
    for (const k in SELLERS) {
      const goods = M.goods([k]).filter(o => !slots || slots.includes(o.cho)),
        what = k === 'toc' && !slots ? 'Cắt, nhuộm, nơ và tai mèo' : some(goods);
      if (!goods.length) continue;
      if (KINDS[k]) {
        const b = open(k);
        if (!b) continue;
        const [from, to] = KINDS[k].hrs,
          i = CAST.findIndex((c, i) => S.p[i] && S.p[i].boss === b.id && working(S, i) && !crowd.p[i]?.hide);
        L.push({
          k,
          i,
          vung: 'pho',
          ten: bizName(b)[0].toUpperCase() + bizName(b).slice(1),
          note: `${what}. ${i >= 0 ? `Tới ${to} giờ` : h < from ? `${from} giờ mới mở cửa` : `Đóng cửa rồi, mai ${from} giờ mở lại`}`,
          co: i >= 0,
        });
        continue;
      }
      const i = byName[k],
        vung = CAST[i].vung || 'pho';
      if (!explore.known.has(vung)) continue;
      const out = !crowd.p[i]?.hide;
      L.push({
        k,
        i,
        vung,
        ten: k,
        note: `${what}. Ở ${REGION[vung].ten}${out ? '' : ', giờ này không có ngoài đường'}`,
        co: out,
      });
    }
    return L.sort((a, b) => b.co - a.co);
  };
  /* Kể tên vài món, nhiều quá thì đếm */
  const some = L => (L.length > 3 ? `${L.length} món` : L.map((o, n) => (n ? low(o.ten) : o.ten)).join(', '));
  /* Tới gặp người bán, ở vùng khác thì đi xe tới đó trước */
  M.go = ({ i }) => {
    const { p } = app.walker,
      q = app.crowd.p[i],
      k = regionAt(q.x, q.z);
    app.panel.close();
    if (k !== regionAt(p.x, p.z) && app.explore.known.has(k)) app.travel.go(k, () => app.goMeet(i));
    else app.goMeet(i);
  };

  /* ---------- Mua ---------- */
  function pay(i, gia, fx, o) {
    const { S } = app.game,
      shop = working(S, i) ? S.b[S.p[i].boss] : null;
    app.game.act({
      s: 'mua',
      who: [i],
      w: 6,
      tag: 'tien',
      quiet: gia < BIG,
      ...o,
      fx: [
        ...fx,
        ['tien', 'bạn', -gia],
        ...(shop ? [['khach', shop.owner, Math.max(1, Math.round(gia / (KINDS[shop.k].price || 60)))]] : []),
        ['quy', i, 'bạn', 3],
      ],
    });
    app.sound.play('mua');
    app.crowd.moods(app.game.S);
  }
  const who = i => (/^(Bà|Ông|Cô|Chú|Thím|Dì|Bác|Chị|Anh) /.test(CAST[i].short) ? low(CAST[i].short) : CAST[i].short);
  /* Mua rồi mặc luôn. Trả về false nếu không đủ tiền */
  M.buy = (id, i) => {
    const o = CLOTHES[id],
      gia = M.price(o.gia, i);
    if (M.own(id) || gia > app.game.money) return false;
    pay(i, gia, [['tu', id]], { ten: 'Mua ' + low(o.ten), txt: `Bạn mua ${low(o.ten)} của ${who(i)}, hết ${tien(gia)}.` });
    M.wear(id);
    return true;
  };
  /* what: 'toc' là cắt kiểu khác, 'nhuom' là nhuộm màu khác */
  M.hair = (what, v, i) => {
    const gia = M.price(what === 'toc' ? CUTS.gia : DYES.gia, i);
    if (gia > app.game.money) return false;
    pay(i, gia, [['nho', what, v]], {
      txt:
        what === 'toc'
          ? `Bạn để ${who(i)} ${low(CUTS.kieu[v])}, hết ${tien(gia)}.`
          : `Bạn nhuộm tóc ${low(DYES.mau[v])} ở chỗ ${who(i)}, hết ${tien(gia)}.`,
    });
    app.dress();
    app.save();
    return true;
  };
  /* Người bán nói một câu */
  let last = '';
  M.says = (keys, kind, i) => {
    const all = keys.flatMap(k => SELLERS[k][kind]),
      L = all.length > 1 ? all.filter(t => t !== last) : all; // khỏi nói lại câu vừa nói
    last = L[Math.floor(app.random() * L.length)];
    return said(i, me(), last);
  };
  return M;
}
