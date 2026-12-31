// Bốn con đường của Phố Cũ không chạy tiếp ra ngoài: cuối đường có ba cây cọc và hai bồn hoa.
import { mulberry } from '../../sim/rng.js';
import { Builder, MAT } from '../build.js';
import { HALF } from '../area.js';
import { disc, rect } from '../solid.js';

const BLOOMS = ['#d8377a', '#f2c14e', '#fbfdfc', '#e8743b'];

export function buildEdges(scene) {
  const S = new Builder(13),
    rnd = mulberry(612),
    end = HALF - 0.35;
  for (const r of [-12, 12])
    for (const [x, z, turned] of [
      [r, -end, false],
      [r, end, false],
      [-end, r, true],
      [end, r, true],
    ]) {
      const at = o => (turned ? [x, z + o] : [x + o, z]);
      for (const o of [-0.5, 0, 0.5]) {
        const [a, b] = at(o);
        S.at(a, 0.1, b);
        S.cyl(0.05, 0.06, 0.42, '#fbfdfc', 0, 0.21, 0, 9);
        S.cyl(0.055, 0.057, 0.09, '#c2452d', 0, 0.33, 0, 9);
        disc(a, b, 0.07, 0.5);
      }
      for (const o of [-1.15, 1.15]) {
        const [a, b] = at(o),
          [w, d] = turned ? [0.42, 0.8] : [0.8, 0.42];
        S.at(a, 0.1, b);
        S.box(w, 0.26, d, '#cfc9b8', 0, 0, 0);
        S.box(w - 0.08, 0.02, d - 0.08, '#8a6a48', 0, 0.26, 0);
        for (let k = 0; k < 7; k++) {
          const u = (rnd() - 0.5) * (w - 0.16),
            v = (rnd() - 0.5) * (d - 0.16);
          S.ball(0.09 + rnd() * 0.03, '#5d9c55', u, 0.31, v, 1, 0.8, 1, 0);
          S.ball(0.045, BLOOMS[Math.floor(rnd() * 4)], u + 0.03, 0.4, v, 1, 1, 1, 0);
        }
        rect(a - w / 2, a + w / 2, b - d / 2, b + d / 2, 0.4);
      }
    }
  scene.add(S.meshes(MAT.solid));
}
