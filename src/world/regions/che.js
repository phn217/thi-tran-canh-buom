// Đồi Chè: ba ngọn đồi trồng chè theo đường đồng mức, bậc đá lên đỉnh, xưởng sao chè.
import * as THREE from 'three';
import { SIZE } from '../area.js';
import { MAT } from '../build.js';
import { hill } from '../ground.js';
import { E } from './kit/shapes.js';

/* u, v: tâm đồi. a, b: bề ngang, bề dọc. h: độ cao */
const HILLS = [
  { u: 0.5, v: -11.5, a: 20.4, b: 9.6, h: 4.3 },
  { u: 13.2, v: 11.6, a: 7.8, b: 8.6, h: 1.7 },
  { u: -14.6, v: 13.6, a: 6.4, b: 6.6, h: 1.1 },
];
/* Mặt đồi cao hơn mặt đất bao nhiêu */
export const lift = (u, v) => {
  let y = 0;
  for (const o of HILLS) {
    const r = ((u - o.u) / o.a) ** 2 + ((v - o.v) / o.b) ** 2;
    if (r < 1) y = Math.max(y, o.h * (1 - r) ** 1.55);
  }
  return y;
};
const LEAVES = ['#4f9a46', '#58a44c', '#468f40', '#62ad52'];
const bush = (d, k = 1) => new THREE.IcosahedronGeometry(1, d).scale(0.48 * k, 0.2 * k, 0.27 * k);
export const BUSH = [bush(1), bush(0, 1.08)]; // nhìn gần, và nhìn từ xa

export function buildChe(K) {
  K.slab();
  K.road('z', 0.95, E);
  K.dirt('x', -E, E, 0, 1.8);
  hill('che', (x, z) => lift(x - K.cx, z - K.cz));
  slopes(K);
  teaRows(K);
  steps(K);
  pines(K);
  workshop(K);
  const { T, rnd } = K;
  K.cottage(5.6, 4.2, -0.5, { mai: 'la' });
  K.cottage(-15.4, 4.6, 0.3);
  K.lamp(1.4, 8, -1, 0);
  K.lamp(1.4, 16, -1, 0);
  for (let k = 0; k < 5; k++) T.round(-3.6 - rnd() * 2, 10 + k * 2.2, 0.9 + rnd() * 0.4);
  T.bush(3, 8, 1.2);
  T.bush(3.4, 13, 1.1);
  T.bush(-2.8, 3.2, 1);
}

function slopes(K) {
  const n = 86,
    g = new THREE.PlaneGeometry(SIZE, SIZE, n, n).rotateX(-Math.PI / 2),
    p = g.attributes.position,
    col = [],
    low = new THREE.Color('#9cc070'),
    high = new THREE.Color('#7fae5a'),
    c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const y = lift(p.getX(i), p.getZ(i));
    p.setY(i, y > 0.005 ? y : -0.06);
    c.copy(low).lerp(high, Math.min(1, y / 3));
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, MAT.solid);
  m.position.set(K.cx, 0.1, K.cz);
  m.castShadow = m.receiveShadow = true;
  K.scene.add(m);
}

/* Hàng chè chạy vòng quanh đồi, chừa bậc đá và đường đi */
function teaRows(K) {
  const { rnd, pick } = K,
    out = [];
  HILLS.forEach((o, k) => {
    for (let r = k ? 0.24 : 0.2; r < 0.93; r += k ? 0.105 : 0.064) {
      const n = Math.round((2 * Math.PI * Math.sqrt((o.a ** 2 + o.b ** 2) / 2) * r) / 0.78);
      for (let i = 0; i < n; i++) {
        const t = (i / n) * 6.2832,
          u = o.u + o.a * r * Math.cos(t),
          v = o.v + o.b * r * Math.sin(t);
        if ((!k && Math.abs(u - 0.5) < 0.95 && v > o.v) || Math.abs(v) < 1.3 || (Math.abs(u) < 2.2 && v > 0)) continue;
        out.push({
          u,
          v,
          y: lift(u, v) + 0.17,
          a: -Math.atan2(o.b * Math.cos(t), -o.a * Math.sin(t)),
          s: 0.95 + rnd() * 0.12,
          c: pick(LEAVES),
        });
      }
    }
  });
  K.many(BUSH[0], out, BUSH[1]);
}

function steps(K) {
  for (let k = 0; k < 24; k++) {
    const v = -2.2 - k * 0.39;
    K.at(0.5, v, 0, lift(0.5, v) + 0.09, false);
    K.S.box(1.15, 0.12, 0.36, k % 2 ? '#cfc8b6' : '#c2baa6', 0, 0, 0);
  }
  K.deck([0.5, -2], [0.5, -11.4], 0.58, (t, u, v) => lift(0.5, v) + 0.21, false, 'gach');
  K.trail(
    Array.from({ length: 10 }, (_, k) => [0.5, -1.4 - k]),
    0.6,
  );
}

function pines(K) {
  const { rnd } = K;
  for (let k = 0; k < 9; k++) {
    const u = -15 + k * 3.9 + rnd() * 1.2;
    if (Math.abs(u) < 3) continue;
    const v = -18.6 - rnd() * 1.6;
    K.pine(u, v, 1.15 + rnd() * 0.5, 0.05 + lift(u, v));
  }
  for (const [u, v, s] of [
    [-19.6, -3.2, 1.3],
    [-17.6, -2.4, 1.1],
    [19.4, -3, 1.3],
    [20, -5, 1.1],
    [-5.4, 19, 1.3],
    [-7.2, 20, 1.1],
    [20, 20, 1.1],
    [5, 19.4, 1.2],
    [4.6, 5, 1.1],
    [-20, 4, 1.2],
  ])
    K.pine(u, v, s, 0.05 + lift(u, v));
}

/* Nhà dài, ống khói, nong chè phơi ngoài sân */
function workshop(K) {
  const { S, pick } = K;
  K.cottage(-6.6, 5, 0, { w: 5.4, d: 2.2, wall: '#e9d3a6' });
  K.at(-8.6, 4.4);
  S.box(0.42, 2.7, 0.42, '#a8583a', 0, 0, 0);
  S.box(0.5, 0.1, 0.5, '#8c4a30', 0, 2.7, 0);
  for (let a = 0; a < 5; a++)
    for (let b = 0; b < 3; b++) {
      const u = -9 + a * 1.15,
        v = 8.2 + b * 1.1;
      K.at(u, v);
      S.cyl(0.44, 0.44, 0.05, '#c9a26e', 0, 0.3, 0, 14);
      S.cyl(0.39, 0.39, 0.02, pick(['#6f8f4a', '#7f9c55', '#5d7f42']), 0, 0.33, 0, 14);
      for (const q of [-0.26, 0.26]) S.box(0.04, 0.28, 0.5, '#8a6a48', q, 0, 0);
      K.post(u, v, 0.4, 0.4);
    }
}
