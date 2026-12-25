// Dụng cụ dựng hình: gom thật nhiều khối nhỏ vào một mesh có màu theo đỉnh, nhờ vậy cả thị trấn chỉ tốn vài lượt vẽ.
import * as THREE from 'three';

const M = new THREE.Matrix4(),
  Q = new THREE.Matrix4(),
  E = new THREE.Euler(),
  V = new THREE.Vector3(),
  C = new THREE.Color();
const UNIT = new THREE.BoxGeometry(1, 1, 1),
  cache = new Map();
const geo = (key, make) => cache.get(key) || cache.set(key, make()).get(key);

export class Builder {
  /* cell > 0: chia khối theo ô đất, để máy khỏi vẽ những ô nằm sau lưng */
  constructor(cell = 0) {
    this.cell = cell;
    this.parts = new Map();
    this.base = new THREE.Matrix4();
    this.floor = -99;
    this.use('0');
  }
  use(key) {
    let b = this.parts.get(key);
    if (!b) this.parts.set(key, (b = { pos: [], nor: [], col: [], idx: [], n: 0 }));
    this.b = b;
    return this;
  }
  /* Đặt gốc tọa độ. shade: khối gần mặt đất sẽ tối đi một chút cho có chiều sâu */
  at(x, y, z, ry = 0, shade = true) {
    if (this.cell) this.use(x || z ? Math.round(x / this.cell) + ',' + Math.round(z / this.cell) : '0');
    this.base.makeRotationY(ry).setPosition(x, y, z);
    this.floor = shade ? y : -99;
    return this;
  }
  add(g, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    M.makeRotationFromEuler(E.set(rx, ry, rz))
      .scale(V.set(sx, sy, sz))
      .setPosition(x, y, z)
      .premultiply(this.base);
    const p = g.attributes.position,
      nn = g.attributes.normal,
      own = g.attributes.color,
      e = M.elements,
      b = this.b,
      start = b.n;
    C.set(color);
    const flip = sx * sy * sz < 0;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        py = e[1] * x + e[5] * y + e[9] * z + e[13];
      b.pos.push(e[0] * x + e[4] * y + e[8] * z + e[12], py, e[2] * x + e[6] * y + e[10] * z + e[14]);
      const u = nn.getX(i) / sx,
        v = nn.getY(i) / sy,
        w = nn.getZ(i) / sz;
      let nx = (e[0] / sx) * u + (e[4] / sy) * v + (e[8] / sz) * w,
        ny = (e[1] / sx) * u + (e[5] / sy) * v + (e[9] / sz) * w,
        nz = (e[2] / sx) * u + (e[6] / sy) * v + (e[10] / sz) * w;
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l;
      ny /= l;
      nz /= l;
      b.nor.push(nx, ny, nz);
      const k = this.floor > -99 && ny < 0.5 ? 0.8 + 0.2 * Math.min(1, Math.max(0, (py - this.floor) / 0.5)) : 1,
        s = own ? [own.getX(i), own.getY(i), own.getZ(i)] : [1, 1, 1];
      b.col.push(C.r * k * s[0], C.g * k * s[1], C.b * k * s[2]);
    }
    const ix = g.index;
    if (ix)
      for (let i = 0; i < ix.count; i += 3)
        b.idx.push(start + ix.getX(i), start + ix.getX(i + (flip ? 2 : 1)), start + ix.getX(i + (flip ? 1 : 2)));
    else for (let i = 0; i < p.count; i += 3) b.idx.push(start + i, start + i + (flip ? 2 : 1), start + i + (flip ? 1 : 2));
    b.n += p.count;
    return this;
  }
  /* Hộp: rộng, cao, sâu, màu, rồi vị trí tâm đáy */
  box(w, h, d, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    return this.add(UNIT, c, x, y + h / 2, z, rx, ry, rz, w, h, d);
  }
  cyl(r1, r2, h, c, x = 0, y = 0, z = 0, seg = 10, rx = 0, rz = 0) {
    return this.add(
      geo(`c${r1},${r2},${h},${seg}`, () => new THREE.CylinderGeometry(r1, r2, h, seg)),
      c,
      x,
      y,
      z,
      rx,
      0,
      rz,
    );
  }
  ball(r, c, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, d = 1) {
    return this.add(
      geo(`b${d}`, () => new THREE.IcosahedronGeometry(1, d)),
      c,
      x,
      y,
      z,
      0,
      0,
      0,
      r * sx,
      r * sy,
      r * sz,
    );
  }
  cone(r, h, c, x = 0, y = 0, z = 0, seg = 10, rx = 0, ry = 0, rz = 0) {
    return this.add(
      geo(`k${seg}`, () => new THREE.ConeGeometry(1, 1, seg)),
      c,
      x,
      y,
      z,
      rx,
      ry,
      rz,
      r,
      h,
      r,
    );
  }
  gable(w, h, d, c, x = 0, y = 0, z = 0, ry = 0) {
    return this.add(gable(w, h, d), c, x, y, z, 0, ry, 0);
  }
  geometry(b = this.b) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(b.col, 3));
    g.setIndex(b.n > 65535 ? new THREE.Uint32BufferAttribute(b.idx, 1) : new THREE.Uint16BufferAttribute(b.idx, 1));
    return g;
  }
  mesh(mat, shadow = true, b = this.b) {
    const m = new THREE.Mesh(this.geometry(b), mat);
    m.castShadow = m.receiveShadow = shadow;
    return m;
  }
  meshes(mat, shadow = true) {
    const g = new THREE.Group();
    for (const b of this.parts.values()) if (b.n) g.add(this.mesh(mat, shadow, b));
    this.parts.clear();
    return g;
  }
}
/* Mái dốc hai bên, sống mái chạy theo trục z */
export function gable(w, h, d) {
  return geo(`g${w.toFixed(2)},${h},${d.toFixed(2)}`, () => {
    const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]),
      g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
    g.translate(0, 0, -d / 2);
    return g;
  });
}
export const make = fn => {
  const b = new Builder();
  b.at(0, 0, 0, 0, false);
  fn(b);
  return b;
};

/* Vật liệu dùng chung */
export const MAT = {
  solid: new THREE.MeshLambertMaterial({ vertexColors: true }),
  glow: new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#ffc76b', emissiveIntensity: 0 }), // cửa sổ, sáng lên khi trời tối
  lamp: new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#ffd58a', emissiveIntensity: 0 }),
};
export function canvasTexture(w, h, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
/* Gạch bông: họa tiết chung của vỉa hè và nền sa bàn */
export function drawTile(x, s, [base, ring, dot, petal]) {
  const k = s / 512,
    disc = (cx, cy, r, f) => {
      x.fillStyle = f;
      x.beginPath();
      x.arc(cx * k, cy * k, r * k, 0, 7);
      x.fill();
    };
  x.fillStyle = base;
  x.fillRect(0, 0, s, s);
  for (const [a, b] of [
    [0, 0],
    [512, 0],
    [0, 512],
    [512, 512],
  ]) {
    disc(a, b, 200, ring);
    disc(a, b, 176, base);
    disc(a, b, 96, dot);
    disc(a, b, 70, base);
    disc(a, b, 26, petal);
  }
  x.save();
  x.translate(s / 2, s / 2);
  x.fillStyle = ring;
  for (let i = 0; i < 4; i++) {
    x.rotate(Math.PI / 2);
    x.beginPath();
    x.moveTo(0, 0);
    x.quadraticCurveTo(66 * k, -70 * k, 0, -168 * k);
    x.quadraticCurveTo(-66 * k, -70 * k, 0, 0);
    x.fill();
  }
  x.restore();
  disc(256, 256, 24, dot);
  x.strokeStyle = 'rgba(40,60,55,.22)';
  x.lineWidth = 5 * k;
  x.strokeRect(0, 0, s, s);
}
