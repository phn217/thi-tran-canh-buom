// Cảnh xa quanh thung lũng: ruộng, rặng cây, khúc sông, biển và ba lớp đồi. Chỉ hiện khi đứng dưới phố.
import * as THREE from 'three';
import { mulberry } from '../../sim/rng.js';
import { SIZE, WORLD } from '../area.js';
import { Builder } from '../build.js';
import { trees } from '../street.js';
import { bank, slab } from './kit/shapes.js';

const GREENS = ['#8fbf4d', '#b9cf5a', '#d3c052', '#7fb045', '#9ac957'];
/* Ba lớp đồi, lớp sau cao và nhạt hơn: [xa bao nhiêu, thấp nhất, cao nhất, màu, bao nhiêu ngọn] */
const RANGES = [
  [150, 7, 15, ['#86b083', '#7ba97e', '#8fb78a'], 26],
  [205, 14, 27, ['#7fa89a', '#88b0a0'], 24],
  [262, 24, 46, ['#8fb0b4', '#9ab9ba'], 20],
];
const river = (x, z) => z < 0 && Math.abs(x - 61) < 10;
const seaside = (x, z) => x > 26 && z > 38;
const onRoad = (x, z, m) =>
  (z < 0 && Math.abs(x - SIZE) < m) || // đường lên phía bắc
  (x < 0 && Math.abs(z) < m) || // đường qua phía tây
  (z > 0 && Math.abs(x) < m) || // đường xuống phía nam
  Math.abs(x + 50) < m; // đường ray

export function buildFar(scene) {
  const rnd = mulberry(901),
    pick = a => a[Math.floor(rnd() * a.length)],
    F = new Builder(), // ruộng và cây
    H = new Builder(), // đồi
    T = trees(F, rnd),
    out = (x, z) => Math.max(Math.abs(x), Math.abs(z));
  F.at(0, 0, 0, 0, false);
  F.cyl(260, 260, 0.05, '#a9c47e', 0, -0.32, 0, 56);
  /* Biển ở phía đông nam, khúc sông ở phía bắc */
  F.box(420, 0.02, 420, '#5aa6ab', SIZE + 200, -0.2, SIZE + 214);
  F.add(slab([...bank(0, 0, 0, -69, -WORLD), ...bank(1, 0, 0, -69, -WORLD).reverse()], 0.03), '#5aa6ab', 0, -0.3, 0);
  F.box(8, 0.03, 190, '#5aa6ab', 62.5, -0.3, -163, 0, 0.02);
  for (let i = 0; i < 260; i++) {
    const a = rnd() * 6.283,
      r = 72 + rnd() * 110,
      x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    if (out(x, z) < 71 || seaside(x, z) || river(x, z)) continue;
    F.box(7 + rnd() * 12, 0.03, 7 + rnd() * 10, pick(GREENS), x, -0.28 + rnd() * 0.02, z);
  }
  /* Đường và đường ray chạy tiếp ra ngoài thung lũng */
  const road = (x, z, w, d, c = '#c9bfa2') => F.box(w, 0.05, d, c, x, -0.25, z);
  road(SIZE, -WORLD - 60, 2.4, 120, '#8d9491');
  road(-WORLD - 60, 0, 120, 2.2);
  road(0, WORLD + 60, 2.2, 120);
  for (const s of [-1, 1]) road(-50, s * (WORLD + 60), 2.4, 120, '#a39c8a');
  for (let i = 0; i < 230; i++) {
    const a = rnd() * 6.283,
      r = 68 + rnd() * 70,
      x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    if (out(x, z) < 67 || seaside(x, z) || river(x, z) || onRoad(x, z, 3)) continue;
    T.round(x, z, 1.6 + rnd() * 1.6, false);
  }
  /* Phía đông nam để trống cho biển */
  for (const [r0, h0, h1, colours, n] of RANGES)
    for (let i = 0; i < n; i++) {
      const a = 1.75 + (i / n) * 4.5,
        r = r0 + rnd() * 26,
        h = h0 + rnd() * (h1 - h0);
      H.at(Math.cos(a) * r, -1.5, Math.sin(a) * r, rnd() * 6, false);
      H.ball(1, pick(colours), 0, 0, 0, 20 + rnd() * 16, h, 15 + rnd() * 10, 2);
    }
  const land = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0 }),
    hills = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0, fog: false }),
    all = [F.mesh(land, false), H.mesh(hills, false)];
  for (const m of all) {
    m.receiveShadow = false;
    scene.add(m);
  }
  return {
    /* k từ 0 tới 1: 0 là ẩn hẳn */
    fade(k) {
      for (const m of [land, hills]) {
        m.opacity = k;
        m.transparent = k < 1;
      }
      for (const m of all) m.visible = k > 0.01;
    },
    /* Đồi chìm trong màu chân trời. Tự pha chứ không dùng sương, để máy yếu rút ngắn sương mà vẫn thấy đồi */
    haze(sky) {
      hills.color.setScalar(0.52);
      hills.emissive.copy(sky).multiplyScalar(0.48);
    },
  };
}
