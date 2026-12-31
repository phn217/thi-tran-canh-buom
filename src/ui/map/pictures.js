// Ảnh cho bản đồ: mỗi vùng một tấm chụp thẳng từ trên xuống, và một tấm nhìn từ dưới đất.
// Chụp ngay trong trò chơi nên xây thêm gì là bản đồ có cái đó.
import * as THREE from 'three';
import { REGION } from '../../../data/regions.js';
import { HALF, centre } from '../../world/area.js';
import { drawTile } from '../../world/build.js';

const paper = (w, k) => Object.assign(document.createElement('canvas'), { width: w, height: k });

/* Viên gạch bông úp trên những ô chưa đi tới */
export const TILE_PICTURE = paper(96, 96);
drawTile(TILE_PICTURE.getContext('2d'), 96, ['#dfe9e4', '#c6d9d4', '#d9dcc3', '#d9c3b6']);

export function createPictures(app) {
  const P = {},
    { town } = app,
    side = app.touch ? 512 : 768,
    tops = {}, // mã vùng: { mark, canvas }
    fronts = {};

  /* Dọn cảnh rồi chụp: trời quang, buổi sáng. Khung hình kế tiếp của vòng lặp sẽ tự bày lại như cũ */
  function snap(k, { lens, high, hour, r, at }, w, h) {
    const { sky, regions, life } = town,
      hide = high ? [app.people.g, life.g] : [],
      { g } = regions.list[k];
    for (const o of hide) o.visible = false;
    g.visible = true;
    g.position.y = 0;
    sky.setWeather('nang');
    sky.setMode(high ? 0 : 1);
    sky.focus(at.x, at.z, r);
    sky.setHour(hour, 'nang');
    sky.step(0, lens);
    const out = app.loop.shoot(lens, w, h);
    for (const o of hide) o.visible = true;
    sky.setWeather(town.look?.w || 'nang');
    return out;
  }

  /* Tấm chụp từ trên. Có gì mới xây thì chụp lại */
  P.top = k => {
    const { regions } = town;
    regions.build(k);
    const mark = regions.mark(k);
    if (tops[k]?.mark === mark) return tops[k].canvas;
    const { x, z } = centre(k),
      lens = new THREE.OrthographicCamera(-HALF, HALF, HALF, -HALF, 1, 300);
    lens.up.set(0, 0, -1);
    lens.position.set(x, 120, z);
    lens.lookAt(x, 0, z);
    const canvas = snap(k, { lens, high: true, hour: 10, r: 34, at: { x, z } }, side, side);
    tops[k] = { mark, canvas };
    return canvas;
  };
  /* Đã có tấm mới nhất chưa. Bản đồ nhỏ hỏi trước, để mỗi lần chỉ chụp thêm một vùng */
  P.fresh = k => town.regions.ready(k) && tops[k]?.mark === town.regions.mark(k);
  P.old = k => tops[k]?.canvas;

  /* Tấm nhìn từ dưới đất */
  P.front = k => {
    const { regions } = town;
    regions.build(k);
    const mark = regions.mark(k);
    if (fronts[k]?.mark === mark) return fronts[k].canvas;
    const [from, to, fov] = REGION[k].mat,
      lens = new THREE.PerspectiveCamera(fov, 16 / 9, 0.05, 1600);
    lens.position.set(...from);
    lens.lookAt(...to);
    town.view(1, new Set([...app.explore.known, k]), from[0], from[2], 150);
    const at = { x: from[0] * 0.6 + to[0] * 0.4, z: from[2] * 0.6 + to[2] * 0.4 },
      canvas = snap(k, { lens, high: false, hour: 9, r: 20, at }, 640, 360);
    fronts[k] = { mark, canvas };
    return canvas;
  };
  /* Cắt một góc nhỏ của tấm ảnh: ô thứ c, r trong 4 x 4 ô. Không truyền thì thu nhỏ cả tấm */
  P.crop = (k, w, c = -1, r = -1) => {
    const o = paper(w, w),
      from = P.top(k),
      s = c < 0 ? side : side / 4;
    o.getContext('2d').drawImage(from, c < 0 ? 0 : c * s, r < 0 ? 0 : r * s, s, s, 0, 0, w, w);
    return o;
  };
  return P;
}
