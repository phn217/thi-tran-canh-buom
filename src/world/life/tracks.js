// Các vòng xe máy chạy quanh thung lũng. Mỗi vòng là vài ngã rẽ nối lại, xe chạy sát lề phải và bo cua.
import { SIZE } from '../area.js';

const LANE = 0.48; // cách tim đường bấy nhiêu
const R = SIZE;
/* Đi từ giữa Phố Cũ ra một góc thung lũng rồi vòng về, và các vòng nhỏ trong phố */
const LOOPS = [
  [
    [-12, -12],
    [12, -12],
    [12, 12],
    [-12, 12],
  ],
  [
    [0, 0],
    [R, 0],
    [R, -R],
    [0, -R],
  ],
  [
    [0, 0],
    [12, 0],
    [12, 12],
    [0, 12],
  ],
  [
    [0, 0],
    [R, 0],
    [R, R],
    [0, R],
  ],
  [
    [-12, 0],
    [0, 0],
    [0, -12],
    [-12, -12],
  ],
  [
    [0, 0],
    [-R, 0],
    [-R, R],
    [0, R],
  ],
  [
    [-12, 0],
    [12, 0],
    [12, -12],
    [-12, -12],
  ],
  [
    [0, 0],
    [-R, 0],
    [-R, -R],
    [0, -R],
  ],
  [
    [-R, -R],
    [R, -R],
    [R, R],
    [-R, R],
  ],
];

function lane(points) {
  const n = points.length,
    side = points.map(([x, z], i) => {
      const [a, b] = points[(i + 1) % n],
        l = Math.hypot(a - x, b - z);
      return { dx: (a - x) / l, dz: (b - z) / l };
    }),
    P = [];
  points.forEach(([x, z], i) => {
    const p = side[(i + n - 1) % n],
      q = side[i],
      /* Góc của làn xe: giao của hai mép phải */
      cx = x - (p.dz + q.dz) * LANE,
      cz = z + (p.dx + q.dx) * LANE,
      r = x === R && z === R ? 5 : 1.1; // góc đông nam có cây bàng ở giữa ngã rẽ nên bo rộng ra
    for (let k = 0; k <= 5; k++) {
      const t = k / 5,
        a = (1 - t) * (1 - t),
        b = t * t;
      P.push([cx - p.dx * r * a + q.dx * r * b, cz - p.dz * r * a + q.dz * r * b]);
    }
  });
  P.push(P[0]);
  const at = [0];
  for (let i = 1; i < P.length; i++) at.push(at[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return { P, at, long: at[at.length - 1] };
}
/* Mỗi vòng chạy được hai chiều */
export const TRACKS = LOOPS.flatMap(L => [lane(L), lane([...L].reverse())]);

/* Chỗ của chiếc xe đã chạy được quãng s trên vòng t: { x, z, a } */
export function spotOn(t, s) {
  s = ((s % t.long) + t.long) % t.long;
  let i = 1;
  while (t.at[i] < s) i++;
  const [a, b] = [t.P[i - 1], t.P[i]],
    k = (s - t.at[i - 1]) / (t.at[i] - t.at[i - 1] || 1);
  return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, a: Math.atan2(b[0] - a[0], b[1] - a[1]) };
}
