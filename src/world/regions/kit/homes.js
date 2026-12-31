// Nhà cửa ở các vùng: dãy nhà phố, nhà quê một tầng, tường rào.
import { buildHouses } from '../../houses.js';
import { DEPTH, heightOf, local } from '../../map.js';
import { eave, rect } from '../../solid.js';
import { JAR } from './shapes.js';

const REGION = 900; // số nhà từ đây trở đi là nhà ở các vùng, không gắn biển số
const ROOF = {
  ngoi: ['#b4452e', '#a8402b', '#9c3b28'],
  la: ['#c9a95c'],
  ton: ['#6f93a0', '#5f8580', '#8a9896', '#b9654a'],
};

export function homeKit(K, seed) {
  const { S, G, rnd, pick, cx, cz, scene } = K,
    houses = [];
  /* Dãy n căn nhà phố nhìn ra hướng ry. Dọc theo trục x thì v = c, dọc theo trục z thì u = c */
  K.row = (axis, a, b, n, c, ry, floors) => {
    const ws = Array.from({ length: n }, () => 1 + rnd() * 0.35),
      sum = ws.reduce((p, q) => p + q);
    let p = a;
    for (const w0 of ws) {
      const w = (w0 / sum) * (b - a),
        m = p + w / 2,
        h = {
          id: REGION,
          w,
          ry,
          floors: pick(floors),
          x: cx + (axis === 'x' ? m : c),
          z: cz + (axis === 'x' ? c : m),
        },
        q = local(h, -w / 2, 0),
        r = local(h, w / 2, -DEPTH);
      houses.push(h);
      rect(q.x, r.x, q.z, r.z, heightOf(h) + 0.3);
      eave(h);
      p += w;
    }
  };

  /*
   * Nhà quê một tầng, cửa nhìn ra +z.
   * w, d: bề ngang, bề sâu. mai: ngoi, la, ton. mau: màu mái, gan: màu gân mái. cao: sàn cao trên cọc bao nhiêu.
   * vat: có cản đường không, chỉ tắt khi vẽ thêm một màu khác của căn nhà đã có.
   */
  K.cottage = (u, v, ry = 0, { w = 3.2, d = 1.8, wall, mai = 'ngoi', cao = 0, mau, gan, vat = true } = {}) => {
    const paint = wall || pick(['#f0dfb8', '#e9d3a6', '#cfe0da', '#f3e3c3', '#e6c9a0']),
      cover = mau || pick(ROOF[mai]),
      h = 1.12,
      base = cao + (cao ? 0.05 : 0.1);
    K.at(u, v, ry);
    if (cao) stilts(w, d, cao);
    else S.box(w + 0.16, 0.1, d + 0.62, '#cfc8b6', 0, 0, 0.2);
    S.box(w, h, d, paint, 0, base, 0);
    S.box(w + 0.01, 0.16, d + 0.01, mai === 'la' ? '#a5815c' : '#b98a68', 0, base, 0);
    S.box(0.52, 0.86, 0.03, '#7a4a2b', 0, base, d / 2 + 0.005);
    K.glass(u, v, ry);
    for (const s of [-1, 1]) {
      S.box(0.02, 0.8, 0.035, '#5e3620', s * 0.02, base + 0.02, d / 2 + 0.012);
      G.box(0.4, 0.42, 0.03, '#9fc0c0', s * w * 0.31, base + 0.36, d / 2 + 0.003);
      G.box(0.03, 0.4, 0.4, '#9fc0c0', (s * w) / 2, base + 0.36, 0);
      S.box(0.48, 0.035, 0.05, '#f3efe4', s * w * 0.31, base + 0.32, d / 2 + 0.01);
      S.box(0.02, 0.42, 0.04, '#7a4a2b', s * w * 0.31, base + 0.36, d / 2 + 0.012);
      for (const x of [w / 2 - 0.08, 0.42]) S.cyl(0.035, 0.035, h - 0.08, '#8a6a48', s * x, base + h / 2 - 0.04, d / 2 + 0.42, 6);
    }
    cottageRoof(w, d, base + h, mai, cover, gan || { ton: '#dfe6e4', la: '#b8964c' }[mai] || '#8d3a28');
    if (!cao) S.add(JAR, '#8c5a3c', w / 2 + 0.24, 0, 0.1, 0, 0, 0, 1.2, 1.2, 1.2);
    if (!vat) return;
    const c = Math.abs(Math.cos(ry)),
      s = Math.abs(Math.sin(ry)),
      a = (c * w + s * d) / 2,
      b = (s * w + c * d) / 2;
    rect(cx + u - a, cx + u + a, cz + v - b, cz + v + b, 1.7);
  };
  function stilts(w, d, cao) {
    for (const a of [-w / 2 + 0.12, 0, w / 2 - 0.12])
      for (const b of [-d / 2 + 0.1, d / 2 - 0.1, d / 2 + 0.42]) S.cyl(0.05, 0.06, cao + 0.5, '#6b4a33', a, cao / 2 - 0.25, b, 6);
    S.box(w + 0.1, 0.07, d + 0.72, '#a5815c', 0, cao - 0.02, 0.26);
    for (let k = 0; k < 5; k++) S.box(0.5, 0.035, 0.1, '#8a6a48', w * 0.24, (cao * k) / 5, d / 2 + 0.62 + (4 - k) * 0.1);
  }
  function cottageRoof(w, d, top, mai, c, rib) {
    const hh = mai === 'la' ? 0.95 : 0.72;
    S.gable(d + 1.24, hh, w + 0.42, c, 0, top - 0.1, 0.06, Math.PI / 2);
    if (mai === 'la') {
      S.gable(d + 0.72, hh * 0.72, w + 0.5, rib, 0, top + 0.2, 0.06, Math.PI / 2);
      return;
    }
    const run = (d + 1.24) / 2,
      slope = Math.atan2(hh, run),
      n = Math.round(w / 0.3);
    for (const s of [-1, 1])
      for (let k = 0; k <= n; k++)
        S.box(
          0.03,
          0.03,
          Math.hypot(run, hh) * 0.98,
          rib,
          -w / 2 - 0.12 + ((w + 0.24) * k) / n,
          top - 0.1 + hh / 2,
          0.06 + (s * run) / 2,
          s * slope,
        );
    S.box(w + 0.46, 0.06, 0.12, mai === 'ton' ? c : '#e8dcc0', 0, top - 0.12 + hh, 0.06);
  }

  return function finish() {
    if (houses.length) buildHouses(S, G, scene, houses, seed);
  };
}
