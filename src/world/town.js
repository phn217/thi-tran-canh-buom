// Ráp cả thị trấn lại thành một cảnh.
import * as THREE from 'three';
import { Builder, MAT, make } from './build.js';
import { buildHouses } from './houses.js';
import { buildLots } from './shopfit.js';
import { buildStreet } from './street.js';
import { buildPlaces } from './places.js';
import { buildSky } from './sky.js';
import { buildLife } from './life.js';
import { POND, local, HOUSES } from './map.js';
import { TAGS, rect, roof } from './solid.js';
import { createRegions } from './regions.js';
import { buildEdges } from './regions/edges.js';

export function createTown() {
  const scene = new THREE.Scene(),
    S = new Builder(13),
    G = new Builder(13),
    L = new Builder(); // khối thường, ô cửa, bóng đèn
  S.at(0, 0, 0, 0, false);
  S.box(43, 1.05, 43, '#8a5f45', 0, -1.1, 0);
  S.box(43, 0.15, 43, '#b5cd93', 0, -0.05, 0);
  buildHouses(S, G, scene);
  buildStreet(S, G, L, scene);
  const places = buildPlaces(S, G, L, scene),
    shops = buildLots(scene);
  scene.add(S.meshes(MAT.solid), G.meshes(MAT.glow, false), L.meshes(MAT.lamp, false));
  const still = [...scene.children], // nhà cửa, cây cối của Phố Cũ
    life = buildLife(scene);
  buildEdges(scene);
  const sky = buildSky(scene),
    regions = createRegions(scene, places.garden);
  regions.build('pho');
  regions.list.pho.also = still;

  /* Rạp cưới và đêm hội, chỉ hiện khi tới ngày */
  const extra = (fn, m = MAT.solid) => {
    const o = make(fn).mesh(m);
    o.visible = false;
    scene.add(o);
    return o;
  };
  const rap = extra(s => {
    s.at(0, 0.1, 5.4, Math.PI / 2, false);
    for (const a of [-1.8, 0, 1.8])
      for (const b of [-0.95, 0.95]) {
        s.box(0.06, 1.5, 0.06, '#f5efe2', a, 0, b);
        s.ball(0.1, '#f7d3e0', a, 1.4, b, 1, 1, 1, 1);
        s.ball(0.07, '#ffffff', a + 0.08, 1.5, b, 1, 1, 1, 1);
      }
    s.gable(2.4, 0.6, 4.1, '#f0a3bf', 0, 1.5, 0, Math.PI / 2);
    for (let k = 0; k < 12; k++)
      for (const b of [-1.12, 1.12]) s.box(0.34, 0.2, 0.02, k % 2 ? '#ffffff' : '#f0a3bf', -1.87 + k * 0.34, 1.32, b);
    for (const a of [-1.15, -0.05, 1.05]) {
      s.cyl(0.3, 0.3, 0.03, '#ffffff', a, 0.34, 0, 16);
      s.cyl(0.03, 0.03, 0.34, '#8a9896', a, 0.17, 0, 6);
      for (let k = 0; k < 5; k++)
        s.cyl(
          0.05,
          0.05,
          0.03,
          ['#c98a5a', '#5fa650', '#e9d070', '#f5efe2', '#d94f3a'][k],
          a + Math.cos(k * 1.257) * 0.17,
          0.37,
          Math.sin(k * 1.257) * 0.17,
          8,
        );
      for (const b of [-0.5, 0.5]) for (const q of [-0.2, 0.2]) s.box(0.17, 0.18, 0.17, '#c2452d', a + q, 0, b);
    }
    s.box(0.06, 1.7, 2, '#c2452d', -2.1, 0, 0);
    s.box(0.07, 0.5, 1.3, '#f2c14e', -2.09, 0.9, 0);
  });
  const hoi = extra(
    s => {
      s.at(POND.x, 0.1, POND.z, 0, false);
      const col = ['#ff9f43', '#ff6b6b', '#ffd166', '#ffb08f'];
      for (let k = 0; k < 18; k++) {
        const a = (k / 18) * 6.283;
        s.ball(0.09, col[k % 4], Math.cos(a) * 2.62, 1.3 + Math.sin(k * 2) * 0.12, Math.sin(a) * 2.62, 1, 1.25, 1, 1);
        s.box(0.02, 1.25, 0.02, '#8a7358', Math.cos(a) * 2.62, 0, Math.sin(a) * 2.62);
      }
      for (let k = 0; k < 26; k++) {
        const a = k * 2.4,
          r = 0.3 + (k % 9) * 0.21;
        s.box(0.1, 0.09, 0.1, col[(k + 1) % 4], Math.cos(a) * r, 0.1, Math.sin(a) * r);
      }
    },
    new THREE.MeshBasicMaterial({ vertexColors: true }),
  );
  rect(-0.34, 0.34, 3.7, 7.1, 0.4, 'rap');
  roof(-1.22, 1.22, 3.35, 7.45, 1.42, 2.2, 'rap');

  let look = null,
    time = 0;
  /* Chỉ thay phần nhìn thấy: quán nào mở, sạp nào bày, rạp cưới, lễ hội. Màn kết gọi hai lần mỗi khung hình */
  function swap(o, flowers) {
    rap.visible = !!o.tent;
    hoi.visible = !!o.fest;
    places.stalls.forEach((m, i) => {
      m.visible = o.stalls[i];
    });
    o.lots.forEach((l, i) => shops.apply(shops.lots[i], l));
    life.flowers(flowers);
  }
  /* Bày thị trấn theo một thế giới: quán xá, thời tiết, và chỗ nào đi không qua được */
  function apply(o) {
    look = o;
    swap(o, true);
    sky.setWeather(o.w);
    sky.setTown(o);
    TAGS.rap = !!o.tent;
    const v = [];
    o.lots.forEach((l, i) => {
      shops.tags(l, i, TAGS);
      if (l.st === 'open' && ['pho', 'com', 'banhmi'].includes(l.k)) {
        const p = local(HOUSES[i], l.k === 'pho' ? 0.14 : -0.1, -0.1);
        v.push({ x: p.x, y: l.k === 'pho' ? 0.92 : 0.56, z: p.z });
      }
    });
    life.vents(v);
  }
  return {
    scene,
    sky,
    life,
    apply,
    swap,
    get look() {
      return look;
    },
    regions,
    setHour: (h, w) => sky.setHour(h, w),
    setMode: sky.setMode,
    focus: sky.focus,
    /* Vùng nào hiện, vùng nào ẩn. Có thay đổi thì xếp lại đèn đường */
    view(...o) {
      if (regions.view(...o)) sky.relight(regions.lamps());
    },
    step(dt, hour, me, cam) {
      time += dt;
      life.step(dt, hour, me, regions.shown);
      sky.step(dt, cam);
      places.flag.rotation.y = Math.sin(time * 1.4) * 0.18;
    },
  };
}
