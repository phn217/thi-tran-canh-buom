// Đường cong và hình khối dùng chung cho mọi vùng.
import * as THREE from 'three';

export const E = 21.5; // nửa bề ngang một vùng

/* Đường cong trơn đi qua các điểm */
export const smooth = (pts, n = 40) =>
  new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))).getPoints(n).map(p => [p.x, p.y]);

/* Dời cả đường cong sang bên một khoảng d */
export const offset = (P, d) =>
  P.map((p, i) => {
    const a = P[Math.max(0, i - 1)],
      b = P[Math.min(P.length - 1, i + 1)],
      x = b[0] - a[0],
      y = b[1] - a[1],
      l = Math.hypot(x, y) || 1;
    return [p[0] + (y / l) * d, p[1] - (x / l) * d];
  });
/* Dải có bề ngang 2w chạy theo đường cong */
export const ribbon = (P, w) => [...offset(P, w), ...offset(P, -w).reverse()];
export const distance = (P, u, v) => Math.min(...P.map(p => Math.hypot(p[0] - u, p[1] - v)));
/* Hình chữ nhật rộng w sâu d, giữa là [u, v] */
export const square = (u, v, w, d) => [
  [u - w / 2, v - d / 2],
  [u + w / 2, v - d / 2],
  [u + w / 2, v + d / 2],
  [u - w / 2, v + d / 2],
];
export const ring = (u, v, a, b, n = 24) =>
  Array.from({ length: n }, (_, k) => [u + Math.cos((k / n) * 6.2832) * a, v + Math.sin((k / n) * 6.2832) * b]);

/* Dòng sông chảy từ bắc xuống nam qua ba vùng phía đông: [z, bờ tây, bờ đông], tọa độ chung */
const RIVER = [
  [-70, 58.6, 65.6],
  [-52, 56.4, 63.6],
  [-36, 53.6, 62.2],
  [-21.5, 50.9, 61.2],
  [-8, 49.4, 60.6],
  [6, 49.1, 60.8],
  [21.5, 50.3, 62.4],
  [33, 51.3, 66],
];
const banks = [1, 2].map(k =>
  new THREE.SplineCurve(RIVER.map(r => new THREE.Vector2(r[k], r[0]))).getPoints(160).map(p => [p.x, p.y]),
);
/* side 0 là bờ tây, 1 là bờ đông. Đoạn từ z0 tới z1, tính theo tọa độ riêng của vùng có giữa ở (cx, cz) */
export function bank(side, cx, cz, z0, z1) {
  const P = banks[side],
    at = z => {
      let i = 0;
      while (i < P.length - 2 && P[i + 1][1] < z) i++;
      const [a, b] = [P[i], P[i + 1]],
        t = (z - a[1]) / (b[1] - a[1]);
      return [a[0] + (b[0] - a[0]) * t - cx, z - cz];
    };
  return [at(z0), ...P.filter(p => p[1] > z0 + 0.3 && p[1] < z1 - 0.3).map(p => [p[0] - cx, p[1] - cz]), at(z1)];
}

/* Tấm phẳng có viền là các điểm pts, dày depth */
export const slab = (pts, depth) =>
  new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))), {
    depth,
    bevelEnabled: false,
  }).rotateX(-Math.PI / 2);

/* Thân ghe, mũi hướng +z */
export const HULL = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, -1.25);
  s.quadraticCurveTo(0.46, -0.6, 0.38, 0.2);
  s.quadraticCurveTo(0.32, 0.85, 0, 1.25);
  s.quadraticCurveTo(-0.32, 0.85, -0.38, 0.2);
  s.quadraticCurveTo(-0.46, -0.6, 0, -1.25);
  return new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: false, curveSegments: 6 }).rotateX(-Math.PI / 2);
})();
/* Nửa ống nằm dọc theo z, lưng ở trên */
export const ARCH = new THREE.CylinderGeometry(1, 1, 1, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2);
/* Lu, khạp */
export const JAR = new THREE.LatheGeometry(
  [
    [0, 0],
    [0.1, 0],
    [0.17, 0.1],
    [0.18, 0.2],
    [0.13, 0.31],
    [0.1, 0.33],
    [0.12, 0.36],
    [0, 0.36],
  ].map(p => new THREE.Vector2(...p)),
  9,
);
export const CUBE = new THREE.BoxGeometry(1, 1, 1);

/* Mái ngói cong ở bốn góc, giống mái đình */
export function curvedRoof(w, d, h, lift) {
  const n = 12,
    P = [],
    I = [],
    top = d * 0.5;
  for (const s of [-1, 1]) {
    const o = P.length / 3;
    for (let a = 0; a <= n; a++)
      for (let b = 0; b <= 5; b++) {
        const u = (a / n) * 2 - 1,
          v = b / 5,
          e = v * v * Math.abs(u) ** 4 * lift;
        P.push(u * (w * 0.36 + w * 0.14 * v), h * (1 - v) ** 1.25 + e, s * v * top);
      }
    for (let a = 0; a < n; a++)
      for (let b = 0; b < 5; b++) {
        const i = o + a * 6 + b;
        s > 0 ? I.push(i, i + 1, i + 6, i + 1, i + 7, i + 6) : I.push(i, i + 6, i + 1, i + 1, i + 6, i + 7);
      }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  /* Thêm mặt dưới, để đứng dưới ngước lên vẫn thấy mái */
  const N = [...g.attributes.normal.array],
    k = P.length / 3,
    J = [];
  g.setAttribute('position', new THREE.Float32BufferAttribute([...P, ...P.map((v, i) => (i % 3 === 1 ? v - 0.03 : v))], 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute([...N, ...N.map(v => -v)], 3));
  for (let i = 0; i < I.length; i += 3) J.push(I[i] + k, I[i + 2] + k, I[i + 1] + k);
  g.setIndex([...I, ...J]);
  return g;
}

/* Đi dọc đường cong P, cứ mỗi bước step thì gọi fn(u, v, hướng) một lần */
export function along(P, step, fn) {
  let rest = 0;
  for (let i = 0; i < P.length - 1; i++) {
    const [a, b] = [P[i], P[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      ry = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (let s = rest; s < l; s += step) fn(a[0] + ((b[0] - a[0]) * s) / l, a[1] + ((b[1] - a[1]) * s) / l, ry);
    rest = (rest - l) % step;
    if (rest < 0) rest += step;
  }
}
