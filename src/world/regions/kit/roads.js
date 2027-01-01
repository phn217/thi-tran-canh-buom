// Đường nhựa, đường đất, đường gạch, vỉa hè, đường ray, vạch qua đường.
import * as THREE from 'three';
import { canvasTexture, drawTile } from '../../build.js';
import { floor, lane } from '../../ground.js';

let paving = null;
const tiles = () =>
  (paving ??= new THREE.MeshLambertMaterial({
    map: canvasTexture(256, 256, x => drawTile(x, 256, ['#e3dccb', '#c4d2c9', '#dcc7ae', '#c9866a']), true),
  }));

export function roadKit(K) {
  const { S, rnd, pick, cx, cz, scene } = K,
    strips = [];
  /* Vỉa hè, sân lát gạch bông */
  K.pave = (u0, u1, v0, v1, y = 0.15) => {
    const s = [cx + Math.min(u0, u1), cx + Math.max(u0, u1), cz + Math.min(v0, v1), cz + Math.max(v0, v1)];
    strips.push([...s, y]);
    lane(...s);
    floor(...s, y);
  };
  /* Trục 'x' thì chạy ngang từ a tới b ở v = c, trục 'z' thì chạy dọc ở u = c */
  const strip = (axis, a, b, c, w, kind) => {
    const X = axis === 'x';
    X ? lane(cx + a, cx + b, cz + c - w, cz + c + w, kind) : lane(cx + c - w, cx + c + w, cz + a, cz + b, kind);
    K.at(0, 0, 0, 0, false);
    /* l dọc theo đường, h cao, d ngang đường; p vị trí dọc đường, y độ cao, o lệch ngang */
    return (l, h, d, col, p, y, o) => (X ? S.box(l, h, d, col, p, y, c + o) : S.box(d, h, l, col, c + o, y, p));
  };
  /* Đường nhựa. side: có vỉa hè bên âm, bên dương */
  K.road = (axis, a, b, c = 0, side = [1, 1]) => {
    const len = b - a,
      mid = (a + b) / 2,
      put = strip(axis, a, b, c, 1, 'nhua');
    put(len, axis === 'x' ? 0.012 : 0.013, 2, '#838b88', mid, 0.094, 0);
    for (let p = a + 0.4; p < b - 0.4; p += 0.9) put(0.42, 0.003, 0.045, '#e9e4d2', p + 0.2, 0.108, 0);
    for (let k = 0; k < len / 3; k++)
      put(
        0.3 + rnd(),
        0.0006,
        0.2 + rnd() * 0.3,
        pick(['#7a827f', '#8c9490', '#7d8582']),
        a + 0.5 + rnd() * (len - 1),
        0.1064,
        (rnd() - 0.5) * 1.5,
      );
    [-1, 1].forEach((s, i) => {
      if (!side[i]) return;
      put(len, 0.052, 0.05, '#c9c3b2', mid, 0.1, s * 1.025);
      axis === 'x' ? K.pave(a, b, c + s, c + s * 1.9) : K.pave(c + s, c + s * 1.9, a, b);
      put(len, 0.049, 0.9, '#cfc8b6', mid, 0.1, s * 1.45);
    });
  };
  /* Đường đất, hoặc đường gạch nghiêng nếu có màu brick */
  K.dirt = (axis, a, b, c = 0, w = 1.7, col = '#d2bd8f', brick) => {
    const len = b - a,
      mid = (a + b) / 2,
      put = strip(axis, a, b, c, w / 2, brick ? 'gach' : 'dat');
    put(len, 0.02, w, col, mid, 0.09, 0);
    if (brick) for (let p = a + 0.2; p < b; p += 0.4) put(0.16, 0.003, w - 0.1, brick, p, 0.11, 0);
    else for (const s of [-0.42, 0.42]) put(len, 0.002, 0.22, '#c3ab79', mid, 0.11, s);
  };
  K.zebra = (u, v, axis) => {
    K.at(u, v, 0, 0, false);
    for (let k = 0; k < 7; k++) {
      const o = -0.78 + k * 0.26;
      axis === 'x' ? S.box(0.42, 0.003, 0.14, '#f0ecdf', 0, 0.109, o) : S.box(0.14, 0.003, 0.42, '#f0ecdf', o, 0.109, 0);
    }
  };
  /* Lối đi cong: mảng màu thì vẽ bằng K.patch, đây chỉ là khai báo cho người tìm đường */
  K.trail = (P, w) => {
    for (const [u, v] of P) lane(cx + u - w, cx + u + w, cz + v - w, cz + v + w, 'dat');
  };
  /* Đường ray chạy dọc ở u, từ v = a tới v = b */
  K.rail = (a, b, u) => {
    const len = b - a,
      mid = (a + b) / 2;
    K.at(0, 0, 0, 0, false);
    S.box(2.3, 0.06, len, '#b9b1a0', u, 0.07, mid);
    for (let v = a + 0.25; v < b; v += 0.5) S.box(1.6, 0.05, 0.2, '#6b5645', u, 0.12, v);
    for (const s of [-0.5, 0.5]) S.box(0.07, 0.07, len, '#8a8f90', u + s, 0.17, mid);
    floor(cx + u - 0.85, cx + u + 0.85, cz + a, cz + b, 0.17, 'soi');
  };

  return function finish() {
    if (!strips.length) return;
    const P = [],
      U = [],
      N = [],
      I = [],
      t = 0.46;
    strips.forEach(([x0, x1, z0, z1, y], k) => {
      P.push(x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z0);
      U.push(x0 / t, -z1 / t, x1 / t, -z1 / t, x1 / t, -z0 / t, x0 / t, -z0 / t);
      for (let q = 0; q < 4; q++) N.push(0, 1, 0);
      I.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setIndex(I);
    const m = new THREE.Mesh(g, tiles());
    m.receiveShadow = true;
    scene.add(m);
  };
}
