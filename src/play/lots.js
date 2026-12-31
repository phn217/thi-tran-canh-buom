// Đất trống trong chín vùng: đang để không, đang làm dở, hay đã thành cái gì. Và ai vì vậy mà dọn tới Xóm Mới.
import { BUILDINGS } from '../../data/buildings.js';
import { REGION } from '../../data/regions.js';
import { CAST } from '../../data/residents.js';
import { arrivals, finished, households, useOf } from '../sim/growth.js';
import { helpful } from '../sim/outing.js';
import { low, tien } from '../sim/text.js';
import { REGIONS, place, tileKey, toTile } from '../world/area.js';

const NEAR = 1.6;
const NUMBER = ['Không', 'Một', 'Hai', 'Ba', 'Bốn', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười'];

export function createLots(app) {
  const L = {},
    of = k => app.game.S.me?.xay?.[k]; // { c: cách đã chọn, d: ngày xong }
  L.option = k => of(k) && BUILDINGS[k][of(k).c];
  /* Còn mấy ngày nữa thì xong, 0 là đã xong */
  L.left = k => Math.max(0, of(k).d - app.game.S.day);
  const quiet = k => of(k)?.c === 'yen';
  const seen = k => {
    const p = place(k, REGION[k].dat.u, REGION[k].dat.v);
    return app.explore.open.has(tileKey(Math.floor(toTile(p.x)), Math.floor(toTile(p.z))));
  };
  L.free = k => !of(k) && seen(k);

  /* ---------- Chữ ghi trên bản đồ ---------- */
  L.when = n => (n < 1 ? '' : n === 1 ? 'Sáng mai xong' : n === 2 ? 'Sáng mốt xong' : `Còn ${n} ngày nữa thì xong`);
  L.word = k => L.option(k)?.ten || '';
  L.head = k => (quiet(k) ? 'Bạn chọn để yên' : L.left(k) ? 'Đang xây' : 'Bạn đã xây');
  L.note = k => (quiet(k) || !L.left(k) ? L.option(k).gon : L.when(L.left(k)));
  L.hint = k => {
    const [a, b] = Object.values(BUILDINGS[k]);
    return `${a.ngan || a.ten}, ${low(b.ngan || b.ten)}, hoặc để yên`;
  };

  /* ---------- Chọn một cách ---------- */
  L.helpers = () => helpful(app.game.S).length; // ai quý bạn thì họ mới tới phụ
  /* Vì sao chưa làm được cách này, để trống là làm được */
  L.why = (k, c) => {
    const o = BUILDINGS[k][c],
      twin = REGIONS.find(q => q !== k && of(q)?.c === c && c !== 'yen'),
      short = o.gia * 1000 - app.game.money,
      n = L.helpers();
    if (twin) return `${REGION[twin].ten} đã có ${low(o.ten)} rồi.`;
    if (short > 0) return `Còn thiếu ${tien(short)}. Đi làm vài buổi rồi quay lại.`;
    if (n < o.phu) return `Cần ${o.phu} người phụ, mới có ${n}. Ai quý bạn thì họ mới tới phụ.`;
    return '';
  };
  L.start = (k, c) => {
    const o = BUILDINGS[k][c],
      { ten, dat } = REGION[k],
      txt = o.gia ? `Bạn góp ${tien(o.gia * 1000)} ${low(o.nut)} ở ${ten}.` : `Bạn chọn ${low(o.nut)}.`;
    app.game.act({ s: 'xay', c: `${k}.${c}`, fx: [['xay', k, c]], txt, ten: dat.ten, tag: 'lam', w: 34, thu: txt });
    L.show();
    app.hud.result({ fx: o.y.map(([who, , v]) => ['quy', who, 'bạn', v * 10]) });
    app.hud.toast({
      hinh: app.pictures.crop(k, 76),
      text: c === 'yen' ? `${dat.ten} sẽ để yên như vậy` : `Bắt đầu làm ${low(o.ten)}. ${L.when(o.lau)}`,
      kind: 'tien',
      sec: 6,
    });
    app.save();
  };

  /* ---------- Bày ra ngoài phố ---------- */
  L.show = () => {
    const { S } = app.game,
      now = Object.fromEntries(
        REGIONS.map(k => {
          const u = useOf(S, k);
          return [k, u === 'dang' && quiet(k) ? 'trong' : u];
        }),
      );
    app.town.regions.set(now, households(S).length);
  };
  /* Lô đất ở ngay cạnh bạn */
  L.near = p =>
    [...app.explore.known].find(k => {
      const [u, v] = REGION[k].dat.xem,
        q = place(k, u, v);
      return Math.hypot(q.x - p.x, q.z - p.z) < NEAR;
    });
  L.act = k =>
    L.free(k) ? 'Coi lô đất trống' : quiet(k) ? 'Coi lại chỗ này' : L.left(k) ? 'Coi thợ đang làm' : `Coi ${low(L.word(k))}`;
  /* Bấm trên bản đồ, hoặc bấm nút lúc đứng cạnh */
  L.visit = k => app.build(k);

  /* ---------- Buổi sáng: cái gì vừa xong, ai vừa dọn tới ---------- */
  L.morning = () => {
    const { S } = app.game,
      done = finished(S).filter(([, b]) => b.d === S.day),
      come = arrivals(S);
    for (const [k, b] of done) {
      const o = BUILDINGS[k][b.c];
      app.hud.toast({
        hinh: app.pictures.crop(k, 76),
        text: `${o.xong}, ở ${REGION[k].ten}. Bấm để coi`,
        kind: 'len',
        sec: 14,
        onclick: () => app.build(k),
      });
    }
    if (come.length)
      app.hud.toast({
        face: come[0],
        text: `${NUMBER[come.length] || come.length} người vừa dọn tới Xóm Mới, có ${CAST[come[0]].short}`,
        kind: 'len',
        sec: 12,
        onclick: () => (app.explore.known.has('moi') ? app.map('moi') : app.map()),
      });
    app.promote();
  };
  return L;
}
