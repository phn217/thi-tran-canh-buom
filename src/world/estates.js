// Nhà và đất mua bán được: bày ra đúng cái đang có ở từng chỗ, và cho xem thử màu sơn, đồ trang trí, thứ định cất.
//
// Mỗi chỗ một trạng thái, soạn ở src/play/property.js:
//   kind  an (đất chưa ai rao), ban (đang bán), trong (của bạn, còn trống), dang (đang cất), nha, vuon, quan, tro
//   look  căn nhà trông ra sao { w, cao, t, m }. bay: những món trang trí đang bày. chin: rau đã tới lứa. ten: tên bạn, viết hoa
//   cat   lúc kind là dang thì đang cất cái gì
import { PROPERTY } from '../../data/property.js';
import { ghost } from './regions/ghost.js';
import { DECORATE } from './property/decor.js';
import { board, building, house, path, stakes } from './property/house.js';
import { BUILD } from './property/uses.js';
import { createYard } from './property/yard.js';
import { TAGS, withTag } from './tags.js';

const SEED = 1000,
  MINE = ['#0b4541', '#f2c14e'];

/* Những phần phải bày ra ở một chỗ: [mã phần, công tắc, hàm vẽ]. Hai phần chung công tắc thì chiếm cùng một chỗ, ví dụ hai màu tường */
function pieces(id, { kind, look, bay = [], chin, ten = '', cat }) {
  const L = [],
    home = () => {
      L.push([`nha.${look.t}.${look.m}`, 'nha', Y => house(Y, look)], ['loi', 'loi', path]);
      for (const k of bay) L.push(['do.' + k, 'do.' + k, Y => DECORATE[k](Y, look.cao)]);
    };
  if (kind === 'ban') {
    if (PROPERTY[id].nha) home();
    else L.push(['coc', 'coc', stakes]);
    L.push(['rao', 'bang', Y => board(Y, PROPERTY[id].nha ? 'BÁN NHÀ' : 'BÁN ĐẤT')]);
  } else if (kind === 'trong') {
    L.push(['coc', 'coc', stakes], ['chu.' + ten, 'bang', Y => board(Y, 'ĐẤT CỦA ' + ten, 1, MINE)]);
  } else if (kind === 'nha') {
    home();
    L.push(['chu.' + ten, 'ten', Y => board(Y, 'NHÀ ' + ten, 0.74, MINE)]);
  } else if (kind === 'dang' && cat === 'vuon') L.push(['vuon.moi', 'vuon', Y => BUILD.vuon(Y, { moi: true })]);
  else if (kind === 'dang') L.push(['dang', 'dang', building]);
  else if (kind === 'vuon') L.push([`vuon.${chin ? 1 : 0}`, 'vuon', Y => BUILD.vuon(Y, { chin })]);
  else if (kind === 'quan') L.push(['quan.' + ten, 'quan', Y => BUILD.quan(Y, { ten })]);
  else if (kind === 'tro') L.push(['tro', 'tro', BUILD.tro]);
  return L;
}
const word = o => [o.kind, o.cat || '', o.look?.t, o.look?.m, o.bay || '', +!!o.chin, o.ten || ''].join('.');
const FIRST = id => (PROPERTY[id].nha ? { kind: 'ban', look: PROPERTY[id].nha } : { kind: 'an' });

/* list: các vùng đã dựng. inside: hàm dựng thêm một nhóm trong vùng, xem src/world/regions.js */
export function createEstates(list, inside) {
  const E = {},
    ids = Object.keys(PROPERTY),
    of = key => ids.filter(id => PROPERTY[id].vung === key),
    parts = {}, // mã chỗ: { mã phần: { g, tag } }
    laid = new Set(); // công tắc nào đã khai báo vật cản rồi
  let now = Object.fromEntries(ids.map(id => [id, FIRST(id)]));

  function part(id, [name, tag, draw]) {
    const mine = (parts[id] ??= {}),
      full = `nha.${id}.${tag}`;
    return (mine[name] ??= {
      tag: full,
      g: withTag(full, () => {
        const { vung, u, v, q } = PROPERTY[id],
          real = !laid.has(full);
        laid.add(full);
        TAGS[full] ??= false;
        return inside(vung, SEED + ids.indexOf(id), list[vung].g, K => draw(createYard(K, { u, v, q }, real)));
      }),
    });
  }
  /* Bày đúng những phần trong L ở chỗ id. Trả về những phần đó */
  function lay(id, L) {
    const on = new Set(L.map(p => part(id, p)));
    for (const p of Object.values(parts[id] || {})) p.g.visible = on.has(p);
    return on;
  }
  function settle(id) {
    const on = lay(id, pieces(id, now[id])),
      lit = new Set([...on].map(p => p.tag));
    for (const p of Object.values(parts[id] || {})) TAGS[p.tag] = lit.has(p.tag);
  }
  /* Vừa dựng xong một vùng */
  E.build = key => of(key).forEach(settle);
  /* states: { mã chỗ: trạng thái }. Trả về true nếu có gì khác đi */
  E.set = states => {
    let moved = false;
    for (const id of ids) {
      const o = states[id] || FIRST(id);
      if (word(o) === word(now[id])) continue;
      now[id] = o;
      moved = true;
      if (list[PROPERTY[id].vung]) settle(id);
    }
    return moved;
  };
  /* Dấu để bản đồ biết lúc nào phải chụp lại một vùng */
  E.mark = key =>
    of(key)
      .map(id => word(now[id]))
      .join('');

  /*
   * Xem thử: change là những gì khác với lúc này, ví dụ { look: { t: 'hong' } } hoặc { kind: 'quan' }. thin: vẽ trong mờ.
   * Không truyền change thì trả về như thật. Đồ xem thử không cản đường ai
   */
  let trying = '';
  E.preview = (id, change = null, thin = false) => {
    if (trying) {
      for (const p of Object.values(parts[trying] || {})) ghost(p.g, false);
      const was = trying;
      trying = '';
      settle(was);
    }
    if (!change || !list[PROPERTY[id].vung]) return;
    trying = id;
    const real = now[id],
      on = lay(id, pieces(id, { ...real, ...change, look: { ...real.look, ...change.look } }));
    if (thin) for (const p of on) ghost(p.g, true);
  };
  /* Màn kết: thị trấn không có bạn thì nhà đất nào cũng còn đang bán như lúc đầu */
  E.bare = on => {
    for (const id of ids) {
      if (!list[PROPERTY[id].vung] || word(now[id]) === word(FIRST(id))) continue;
      if (on) lay(id, pieces(id, FIRST(id)));
      else settle(id);
    }
  };
  return E;
}
