// Tám vùng quanh Phố Cũ: dựng dần từng vùng, bày công trình đã xây, và cho hiện hay ẩn theo cách đang nhìn.
import * as THREE from 'three';
import { REGION } from '../../data/regions.js';
import { HALF, REGIONS, centre, regionAt } from './area.js';
import { createEstates } from './estates.js';
import { lamps } from './street.js';
import { ORCHARD } from './places/fields.js';
import { TAGS, withTag } from './tags.js';
import { smooth } from './util.js';
import { ghost } from './regions/ghost.js';
import { createKit } from './regions/kit.js';
import { site } from './regions/site.js';
import { buildSong } from './regions/song.js';
import { buildChe } from './regions/che.js';
import { buildGa } from './regions/ga.js';
import { buildHome, buildMoi } from './regions/moi.js';
import { HOMES } from './regions/plots.js';
import { PROPS } from './regions/props.js';
import { buildTre } from './regions/tre.js';
import { buildGom } from './regions/gom.js';
import { buildSen } from './regions/sen.js';
import { buildBien } from './regions/bien.js';
import { phoLots } from './regions/lots/pho.js';
import { songLots } from './regions/lots/song.js';
import { cheLots } from './regions/lots/che.js';
import { gaLots } from './regions/lots/ga.js';
import { moiLots } from './regions/lots/moi.js';
import { treLots } from './regions/lots/tre.js';
import { gomLots } from './regions/lots/gom.js';
import { senLots } from './regions/lots/sen.js';
import { bienLots } from './regions/lots/bien.js';

/* Hàm dựng vùng, số ngẫu nhiên riêng của vùng, và các cách dùng lô đất trống */
const PLAN = {
  pho: [null, 11, phoLots],
  song: [buildSong, 101, songLots],
  che: [buildChe, 201, cheLots],
  ga: [buildGa, 301, gaLots],
  moi: [buildMoi, 401, moiLots],
  tre: [buildTre, 501, treLots],
  gom: [buildGom, 601, gomLots],
  sen: [buildSen, 701, senLots],
  bien: [buildBien, 801, bienLots],
};
const DEEP = 16; // vùng chưa mở thì chìm xuống dưới sa bàn bấy nhiêu
const NEAR = 20; // dưới phố, vùng nào xa hơn số này thì vẽ đơn giản hơn và khỏi đổ bóng

export function createRegions(scene, garden) {
  const list = {}, // mã vùng: { g: nhóm đồ vật, lots: { cách dùng: nhóm }, homes: [] }
    R = { list };
  let lots = {},
    homes = 0,
    seen = '';

  const inside = (key, seed, parent, fn) => {
    const g = new THREE.Group(),
      K = createKit(g, key, seed);
    fn(K);
    K.done();
    parent.add(g);
    return g;
  };
  const estates = createEstates(list, inside);
  R.estates = estates;
  /* ---------- Dựng ---------- */
  R.build = key => {
    if (list[key]) return;
    const [fn, seed] = PLAN[key],
      g = new THREE.Group();
    list[key] = { g, lots: {}, homes: [], props: {} };
    if (fn) inside(key, seed, g, fn);
    scene.add(g);
    furnish(key);
    estates.build(key);
    seen = '';
  };
  /* Dựng thêm một vùng, vùng gần chỗ (x, z) nhất trước. Hết vùng để dựng thì trả về false */
  R.next = (x = 0, z = 0) => {
    const far = k => Math.hypot(centre(k).x - x, centre(k).z - z),
      left = REGIONS.filter(k => !list[k]).sort((a, b) => far(a) - far(b));
    if (left.length) R.build(left[0]);
    return left.length > 1;
  };
  R.all = () => {
    while (R.next());
  };
  R.ready = key => !!list[key];
  /* Dấu cho biết vùng này đang có những gì, để bản đồ biết lúc nào phải chụp lại */
  R.mark = key => (lots[key] || 'trong') + (key === 'moi' ? homes : '') + estates.mark(key);

  /* ---------- Lô đất và nhà mới ---------- */
  const tag = (key, use) => `lot.${key}.${use}`;
  function lot(key, use) {
    const o = list[key],
      { dat } = REGION[key];
    return (o.lots[use] ??= withTag(tag(key, use), () =>
      inside(key, PLAN[key][1] + 1, o.g, K => {
        if (use === 'dang') site(K, dat);
        else PLAN[key][2][use](K);
        if (use === 'trong' && key !== 'song') K.notice(dat); // Bến Sông đã có tấm bảng lớn
      }),
    ));
  }
  function furnish(key) {
    const o = list[key],
      use = lots[key] || 'trong';
    lot(key, use);
    for (const k in o.lots) {
      o.lots[k].visible = k === use;
      TAGS[tag(key, k)] = k === use;
    }
    if (key === 'pho') {
      garden.visible = TAGS[ORCHARD] = use === 'trong' || use === 'yen';
    }
    if (key === 'moi') {
      while (o.homes.length < homes) {
        const n = o.homes.length;
        o.homes.push(withTag(`nha.${n}`, () => inside('moi', 430 + n, o.g, K => buildHome(K, HOMES[n]))));
      }
      o.homes.forEach((h, n) => {
        h.visible = TAGS[`nha.${n}`] = n < homes;
      });
    }
  }
  /* now: mã vùng tới cách đang dùng lô đất ('dang' là đang xây dở). n: số căn nhà mới ở Xóm Mới */
  R.set = (now, n = 0) => {
    if (n === homes && REGIONS.every(k => now[k] === lots[k])) return;
    lots = { ...now };
    homes = Math.min(n, HOMES.length);
    for (const k in list) furnish(k);
    seen = '';
  };
  /* Nhà đất của bạn và những chỗ đang bán, xem src/world/estates.js */
  R.own = states => {
    if (estates.set(states)) seen = '';
  };
  /* Bản xem trước của một công trình, trong mờ hoặc y như thật. Không truyền use thì trả lô đất về như cũ */
  R.preview = (key, use, thin = true) => {
    R.build(key);
    for (const k in list[key].lots) ghost(list[key].lots[k], false);
    furnish(key);
    if (!use) return;
    const o = lot(key, use),
      real = lots[key] || 'trong';
    TAGS[tag(key, use)] = use === real;
    list[key].lots[real].visible = false;
    o.visible = true;
    if (key === 'pho') garden.visible = use === 'yen';
    if (use !== real && thin) ghost(o, true);
  };

  /* Món đồ chỉ có mặt trong lúc diễn một tình huống. Trả về nhóm hình của món đó */
  R.prop = (name, on) => {
    const [key, fn] = PROPS[name],
      had = list[key]?.props[name];
    if (!on && !had) return null;
    R.build(key);
    const { g, props } = list[key];
    props[name] ??= withTag('vat.' + name, () => inside(key, 900, g, fn));
    props[name].visible = TAGS['vat.' + name] = on;
    return props[name];
  };

  /* Màn kết vẽ hai thị trấn cạnh nhau: bên không có bạn thì lô đất nào cũng còn trống, Xóm Mới chưa có nhà */
  R.bare = on => {
    for (const key in list) {
      const o = list[key],
        use = lots[key] || 'trong';
      if (use !== 'trong') {
        if (on && !o.lots.trong) {
          lot(key, 'trong');
          TAGS[tag(key, 'trong')] = false;
        }
        o.lots[use].visible = !on;
        if (o.lots.trong) o.lots.trong.visible = on;
        if (key === 'pho') garden.visible = on || use === 'yen';
      }
      o.homes.forEach((h, n) => {
        h.visible = !on && n < homes;
      });
    }
    estates.bare(on);
  };

  /* ---------- Hiện hay ẩn ---------- */
  const dist = (key, x, z) => {
    const c = centre(key);
    return Math.hypot(Math.max(0, Math.abs(x - c.x) - HALF), Math.max(0, Math.abs(z - c.z) - HALF));
  };
  /* fine: tre, chè, mía vẽ kỹ hay đơn giản. cast: có đổ bóng không. Công trình đang xem trước thì để yên, xem src/world/regions/ghost.js */
  function detail(o, fine, cast) {
    if (o.fine === fine && o.cast === cast) return;
    Object.assign(o, { fine, cast });
    for (const g of [o.g, ...(o.also || [])])
      g.traverse(m => {
        if (!m.isMesh || (m.userData.real && m.material !== m.userData.real)) return;
        const { shapes } = m.userData;
        if (shapes) m.geometry = shapes[+fine];
        m.userData.shade ??= m.castShadow;
        m.castShadow = cast && m.userData.shade;
      });
  }
  /*
   * street: 1 là đứng dưới phố, 0 là nhìn từ trên. known: những vùng đã mở. x, z: chỗ đang đứng. reach: thấy xa tới đâu.
   * Dưới phố thì vùng nào ở gần cũng thấy. Bay lên cao thì vùng chưa mở chìm dần xuống dưới sa bàn.
   */
  R.view = (street, known, x, z, reach) => {
    let now = '';
    for (const k in list) {
      const { g } = list[k],
        open = k === 'pho' || known.has(k);
      g.visible = open ? street < 0.5 || dist(k, x, z) < reach : street > 0.02 && dist(k, x, z) < reach;
      g.position.y = open ? 0 : (smooth(Math.min(1, street)) - 1) * DEEP;
      if (g.visible) now += k;
      const high = street < 0.5,
        near = dist(k, x, z) < NEAR;
      detail(list[k], !high && near, high || near);
    }
    if (now === seen) return false;
    seen = now;
    return true;
  };
  /* Người đứng ở đây có thấy được không */
  R.shown = (x, z) => {
    const k = regionAt(x, z);
    return k === 'pho' || (!!list[k]?.g.visible && list[k].g.position.y > -0.05);
  };
  R.lamps = () => lamps().filter(l => !l.key || l.key === 'pho' || list[l.key]?.g.visible);
  return R;
}
