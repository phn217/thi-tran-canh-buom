// Đồ đạc của từng loại quán, biển tên, cửa cuốn. Bày ra theo tình trạng của quán.
import * as THREE from 'three';
import { LOTS, KINDS } from '../../data/shops.js';
import { make, MAT } from './build.js';
import { CLOTH } from './houseparts.js';
import { FLOOR0 as F0, HOUSES, local } from './map.js';
import { disc, rect } from './solid.js';
import { TABLES, SITTING } from './spots.js';
import { signMat } from './signs.js';

export const GY = 0.15;
export const REC = 0.95; // bề sâu gian bán hàng

const table = (s, x, z, top = '#d5dee0', stool = '#2f6fa8') => {
  s.box(0.3, 0.02, 0.3, top, x, 0.19, z);
  for (const [a, b] of [
    [-0.12, -0.12],
    [0.12, -0.12],
    [-0.12, 0.12],
    [0.12, 0.12],
  ])
    s.box(0.02, 0.19, 0.02, '#8a9896', x + a, 0, z + b);
  s.cyl(0.022, 0.022, 0.07, '#c2452d', x - 0.05, 0.245, z, 8);
  s.cyl(0.02, 0.02, 0.05, '#f2c14e', x + 0.02, 0.235, z + 0.05, 8);
  s.box(0.06, 0.07, 0.05, '#ffffff', x + 0.06, 0.21, z - 0.06);
  for (const [a, b] of [
    [-0.29, 0],
    [0.29, 0],
    [0, 0.3],
  ]) {
    s.cyl(0.075, 0.09, 0.02, stool, x + a, 0.14, z + b, 8);
    s.cyl(0.075, 0.095, 0.13, stool, x + a, 0.065, z + b, 6);
  }
};

const shelf = (s, x, y, z, w, n, cols, h = 0.16) => {
  s.box(w, 0.02, 0.14, '#c9a26e', x, y, z);
  for (let k = 0; k < n; k++)
    s.box(
      (w / n) * 0.78,
      h * (0.7 + ((k * 37) % 5) * 0.08),
      0.1,
      cols[k % cols.length],
      x - w / 2 + (w * (k + 0.5)) / n,
      y + 0.02,
      z,
    );
};

const counter = (s, w, c, top = '#f3efe4', x = 0.3, z = -0.08) => {
  s.box(w, 0.4, 0.24, c, x, 0, z);
  s.box(w + 0.05, 0.03, 0.29, top, x, 0.4, z);
};

const FURN = {
  pho(s) {
    TABLES.forEach(t => table(s, ...t));
    counter(s, 0.72, '#e9e2d0', '#cfd8da');
    s.cyl(0.13, 0.13, 0.3, '#c3ccce', 0.14, 0.58, -0.1, 14);
    s.cyl(0.135, 0.135, 0.02, '#9aa8a5', 0.14, 0.74, -0.1, 14);
    s.box(0.34, 0.3, 0.2, '#d6e8ec', 0.48, 0.43, -0.08);
    s.box(0.3, 0.05, 0.16, '#c98a5a', 0.48, 0.46, -0.08);
    s.box(0.3, 0.05, 0.16, '#f5efe2', 0.48, 0.58, -0.08);
    shelf(s, -0.3, 0.62, -0.86, 0.8, 7, ['#ffffff', '#cfe0f0', '#ffffff'], 0.1);
    shelf(s, -0.3, 0.84, -0.86, 0.8, 7, ['#ffffff', '#f2c14e'], 0.1);
    s.box(0.36, 0.26, 0.02, '#c2452d', 0.42, 0.74, -0.92);
    s.box(0.3, 0.02, 0.022, '#fff4d0', 0.42, 0.9, -0.918);
    s.box(0.3, 0.02, 0.022, '#fff4d0', 0.42, 0.82, -0.918);
  },
  com(s) {
    TABLES.forEach(t => table(s, ...t, '#d5dee0', '#c2452d'));
    counter(s, 0.5, '#b4452e', '#ffe9b0', 0.46);
    s.box(0.42, 0.28, 0.22, '#d6e8ec', 0.46, 0.43, -0.08);
    for (let k = 0; k < 3; k++) s.box(0.1, 0.04, 0.16, ['#c98a5a', '#5fa650', '#e9d070'][k], 0.34 + k * 0.12, 0.45, -0.08);
    s.box(0.46, 0.3, 0.24, '#4a4f4e', -0.1, 0, -0.1);
    s.box(0.42, 0.02, 0.2, '#e8743b', -0.1, 0.3, -0.1);
    for (let k = 0; k < 4; k++) s.box(0.07, 0.02, 0.15, '#a5603a', -0.25 + k * 0.1, 0.325, -0.1);
    shelf(s, 0, 0.7, -0.86, 1.1, 9, ['#ffffff', '#e8ecea'], 0.1);
  },
  banhmi(s) {
    s.box(1, 0.44, 0.34, '#e07b2e', 0, 0, 0.02);
    s.box(0.96, 0.13, 0.3, '#d6e8ec', 0, 0.44, 0.02);
    s.box(1.02, 0.03, 0.36, '#ffffff', 0, 0.57, 0.02);
    for (let k = 0; k < 6; k++) s.ball(0.05, '#d9a45c', -0.38 + k * 0.15, 0.5, 0.02, 0.8, 0.7, 2.2);
    for (let k = 0; k < 4; k++) s.ball(0.05, '#cf9548', -0.42 + k * 0.12, 0.63, 0.02, 0.8, 0.7, 2.2);
    s.box(0.6, 0.8, 0.3, '#8a5a3c', -0.3, 0, -0.78);
    s.box(0.44, 0.2, 0.02, '#ff9f43', -0.3, 0.3, -0.62);
    shelf(s, 0.4, 0.6, -0.86, 0.5, 5, ['#d9a45c', '#c98a3f'], 0.12);
  },
  caphe(s) {
    TABLES.forEach(t => table(s, ...t, '#6b4a33', '#8a7358'));
    counter(s, 0.74, '#6b4a33', '#a5815c');
    for (let k = 0; k < 4; k++)
      s.cyl(0.035, 0.03, 0.1, ['#8c5a3c', '#3a2418', '#c98a5a', '#3a2418'][k], 0.08 + k * 0.13, 0.48, -0.06, 8);
    shelf(s, -0.2, 0.62, -0.86, 0.9, 8, ['#3a2418', '#8c5a3c', '#c98a5a', '#4c8c5a'], 0.13);
    s.box(0.09, 0.3, 0.03, '#c98a3f', 0.5, 0.66, -0.92);
    s.box(0.03, 0.26, 0.03, '#6b4a33', 0.5, 0.92, -0.92);
    s.ball(0.14, '#4c8c5a', -0.62, 0.34, -0.55);
    s.cyl(0.08, 0.06, 0.2, '#b4583c', -0.62, 0.1, -0.55);
  },
  trasua(s) {
    TABLES.forEach(t => table(s, ...t, '#ffffff', '#e36a9c'));
    counter(s, 1, '#f7d3e0', '#ffffff', 0.1);
    for (let k = 0; k < 5; k++) {
      s.cyl(0.035, 0.028, 0.11, ['#c98a5a', '#e9d070', '#9ccf9f', '#e9a7c0', '#8c5a3c'][k], -0.24 + k * 0.16, 0.49, -0.04, 8);
      s.box(0.008, 0.06, 0.008, '#24302f', -0.24 + k * 0.16, 0.54, -0.04);
    }
    s.box(0.9, 0.34, 0.02, '#24403d', 0, 0.72, -0.92);
    for (let k = 0; k < 4; k++) s.box(0.6 - (k % 2) * 0.16, 0.018, 0.022, '#e3efec', -0.06, 0.78 + k * 0.06, -0.918);
  },
  che(s) {
    TABLES.forEach(t => table(s, ...t, '#f5efe2', '#8c4f8a'));
    counter(s, 0.9, '#8c4f8a', '#ffe9f4', 0.16);
    for (let k = 0; k < 5; k++) {
      s.cyl(0.06, 0.06, 0.12, ['#5fa650', '#e9d070', '#c2574f', '#f5efe2', '#6b4a33'][k], -0.16 + k * 0.16, 0.49, -0.06, 10);
      s.cyl(0.062, 0.062, 0.015, '#d5dee0', -0.16 + k * 0.16, 0.555, -0.06, 10);
    }
    shelf(s, 0, 0.66, -0.86, 1, 9, ['#ffffff', '#ffe9f4'], 0.1);
  },
  taphoa(s) {
    const c = ['#d94f3a', '#e6b63c', '#2f6fa8', '#5fa650', '#e9e2d0', '#8c4f8a'];
    for (let y = 0; y < 5; y++) shelf(s, 0, 0.12 + y * 0.2, -0.86, 1.24, 10, c.slice(y % 3).concat(c), 0.15);
    counter(s, 0.5, '#0f5a55', '#ffe08a', 0.42);
    for (const [x, y, k] of [
      [-0.55, 0, 0],
      [-0.27, 0, 1],
      [-0.55, 0.2, 3],
      [-0.27, 0.2, 2],
    ])
      s.box(0.25, 0.19, 0.24, c[k], x, y, 0.1);
    for (let k = 0; k < 6; k++) s.box(0.08, 0.16, 0.02, c[k], -0.6 + k * 0.13, 0.92, -0.05);
    s.cyl(0.05, 0.05, 0.09, '#f2c14e', 0.3, 0.48, -0.06, 8);
    s.cyl(0.04, 0.04, 0.12, '#d94f3a', 0.54, 0.49, -0.06, 8);
  },
  thuoc(s) {
    s.box(1.2, 0.42, 0.24, '#ffffff', 0, 0, -0.1);
    s.box(1.24, 0.03, 0.28, '#d6e8ec', 0, 0.42, -0.1);
    s.box(1.16, 0.1, 0.02, '#2f8a57', 0, 0.2, 0.025);
    for (let y = 0; y < 4; y++)
      shelf(s, 0, 0.3 + y * 0.2, -0.86, 1.24, 14, ['#ffffff', '#9ccf9f', '#a8cfe0', '#ffffff', '#f2c14e'], 0.12);
    s.box(0.3, 0.1, 0.03, '#2f8a57', 0, 1.12, -0.9);
    s.box(0.1, 0.3, 0.03, '#2f8a57', 0, 1.02, -0.9);
  },
  toc(s) {
    s.cyl(0.1, 0.13, 0.05, '#8a9896', -0.28, 0.025, 0.42, 10);
    s.cyl(0.03, 0.03, 0.16, '#8a9896', -0.28, 0.12, 0.42, 8);
    s.box(0.26, 0.05, 0.26, '#c2452d', -0.28, 0.2, 0.42);
    s.box(0.26, 0.3, 0.05, '#c2452d', -0.28, 0.24, 0.3);
    s.box(0.9, 0.56, 0.02, '#cfe3ea', 0, 0.5, -0.92);
    s.box(0.96, 0.04, 0.16, '#e9e2d0', 0, 0.42, -0.84);
    for (let k = 0; k < 6; k++)
      s.cyl(0.02, 0.02, 0.09, ['#c2452d', '#f2c14e', '#2f6fa8'][k % 3], -0.36 + k * 0.14, 0.5, -0.82, 6);
    for (let k = 0; k < 6; k++)
      s.cyl(0.055, 0.055, 0.07, ['#c2452d', '#ffffff', '#2f6fa8'][k % 3], 0.66, 0.5 + k * 0.07, 0.06, 10);
  },
  may(s) {
    for (const [x, c] of [
      [-0.5, '#e8743b'],
      [-0.08, '#f2c14e'],
    ]) {
      s.cyl(0.02, 0.02, 0.3, '#6f7875', x, 0.15, 0.06, 6);
      s.cyl(0.07, 0.15, 0.42, c, x, 0.5, 0.06, 10);
      s.cyl(0.055, 0.07, 0.12, c, x, 0.76, 0.06, 10);
      s.ball(0.05, '#e9e2d0', x, 0.88, 0.06);
    }
    s.box(0.5, 0.03, 0.26, '#a5815c', 0.45, 0.34, -0.1);
    for (const x of [0.24, 0.66]) s.box(0.03, 0.34, 0.2, '#3a4a49', x, 0, -0.1);
    s.box(0.26, 0.05, 0.1, '#24302f', 0.46, 0.37, -0.1);
    s.box(0.06, 0.16, 0.08, '#24302f', 0.56, 0.4, -0.1);
    s.box(0.24, 0.05, 0.06, '#24302f', 0.46, 0.52, -0.1);
    for (let y = 0; y < 3; y++)
      for (let k = 0; k < 6; k++)
        s.cyl(0.045, 0.045, 0.3, CLOTH[(y * 2 + k) % 7], -0.42 + k * 0.17, 0.5 + y * 0.2, -0.84, 8, 0, (Math.PI / 2) * (y % 2));
  },
  suaxe(s) {
    const wheel = (x, y, z) => {
      s.add(new THREE.TorusGeometry(0.13, 0.035, 6, 14), '#24302f', x, y, z);
      s.cyl(0.03, 0.03, 0.05, '#9aa8a5', x, y, z, 8, Math.PI / 2);
    };
    wheel(-0.55, 0.17, 0.06);
    wheel(-0.45, 0.17, 0.12);
    wheel(0.62, 0.16, 0.08);
    wheel(-0.6, 0.8, -0.88);
    wheel(-0.25, 0.8, -0.88);
    s.box(0.5, 0.3, 0.02, '#6f7875', 0.35, 0.66, -0.92);
    for (let k = 0; k < 6; k++)
      s.box(0.02, 0.16 + (k % 3) * 0.04, 0.02, k % 2 ? '#c2452d' : '#d5dee0', 0.16 + k * 0.08, 0.7, -0.9);
    s.box(0.34, 0.2, 0.2, '#c2452d', 0.4, 0, -0.2);
    s.box(0.3, 0.02, 0.18, '#8c2f1d', 0.4, 0.2, -0.2);
    s.cyl(0.09, 0.09, 0.26, '#2f6fa8', -0.05, 0.13, -0.5, 10);
  },
  net(s) {
    for (const x of [-0.42, 0.42, 0]) {
      s.box(0.38, 0.3, 0.24, '#6b5a4a', x, 0, 0.06);
      s.box(0.28, 0.2, 0.03, '#24302f', x, 0.32, 0.02);
      s.box(0.24, 0.15, 0.034, '#7fd0ff', x, 0.345, 0.024);
      s.box(0.2, 0.015, 0.08, '#e8ecea', x, 0.3, 0.13);
      s.cyl(0.075, 0.09, 0.17, '#33507a', x, 0.085, 0.42, 8);
    }
    for (const x of [-0.4, 0, 0.4]) {
      s.box(0.38, 0.3, 0.2, '#6b5a4a', x, 0, -0.78);
      s.box(0.28, 0.2, 0.03, '#24302f', x, 0.32, -0.8);
      s.box(0.24, 0.15, 0.034, '#9ccf9f', x, 0.345, -0.796);
    }
    s.box(0.5, 0.3, 0.02, '#33507a', 0.3, 0.78, -0.92);
  },
  vatlieu(s) {
    for (let y = 0; y < 4; y++)
      for (let k = 0; k < 5 - y; k++)
        s.box(0.17, 0.1, 0.26, y % 2 ? '#b4583c' : '#a34d34', -0.62 + k * 0.18 + y * 0.09, y * 0.105, 0.1);
    for (let k = 0; k < 4; k++) s.box(0.4, 0.12, 0.28, k % 2 ? '#b9b6aa' : '#c9c6ba', 0.42, k * 0.125, 0.1);
    for (let k = 0; k < 6; k++) s.cyl(0.03, 0.03, 1, '#9aa8a5', -0.3 + k * 0.08, 0.5, -0.84, 8, 0.06);
    shelf(s, 0.4, 0.6, -0.86, 0.5, 5, ['#e6b63c', '#2f6fa8', '#c2452d'], 0.16);
  },
};

/* Mặt bằng: thay biển, kéo cửa, bày đồ theo tình trạng của quán */
export function buildLots(scene) {
  const furn = {};
  for (const k in FURN) furn[k] = make(FURN[k]).geometry();
  const door = make(s => {
      for (let k = 0; k < 13; k++) s.box(1, 0.094, 0.03 + (k % 2) * 0.015, k % 2 ? '#8d9896' : '#a3adab', 0, k * 0.094, -0.02);
      s.box(0.12, 0.03, 0.03, '#5b6664', 0, 0.1, 0.015);
    }).geometry(),
    blank = new THREE.BufferGeometry();
  const bulb = make(s => {
    s.box(0.9, 0.03, 0.05, '#fff3d0', 0, F0 - 0.09, -0.5);
  }).geometry();
  const lots = HOUSES.slice(0, LOTS).map((h, i) => {
    const g = new THREE.Group();
    g.position.set(h.x, GY, h.z);
    g.rotation.y = h.ry;
    scene.add(g);
    const m = h.w / 2,
      k = Math.min(1.05, m / 0.8);
    const add = (geo, mat, sh = true) => {
      const o = new THREE.Mesh(geo, mat);
      o.castShadow = o.receiveShadow = sh;
      g.add(o);
      return o;
    };
    const o = {
      door: add(door, MAT.solid),
      things: add(blank, MAT.solid),
      bulb: add(bulb, MAT.lamp, false),
      sign: add(new THREE.BoxGeometry(h.w - 0.1, 0.42, 0.05), MAT.solid),
      blade: add(new THREE.BoxGeometry(0.42, 0.42, 0.03), MAT.solid, false),
      paper: add(new THREE.PlaneGeometry(0.7, 0.24), MAT.solid, false),
      h,
    };
    o.door.scale.x = h.w - 0.12;
    o.things.scale.x = k;
    o.sign.position.set(0, F0 + 0.24, 0.05);
    o.blade.position.set(m - 0.05, F0 + 0.28, 0.42);
    o.blade.rotation.y = Math.PI / 2;
    o.paper.position.set(0, 0.66, 0.02);
    for (const [x, z] of TABLES) {
      const p = local(h, x * k, z);
      disc(p.x, p.z, 0.14, 0.2, 'ban' + i);
    }
    const a = local(h, -0.7 * k, 0),
      b = local(h, 0.7 * k, 0.26);
    rect(a.x, b.x, a.z, b.z, 0.5, 'do' + i);
    return o;
  });
  const wood = new THREE.MeshLambertMaterial({ color: '#8a5f45' }),
    boxes = new Map(),
    faces = f => boxes.get(f) || boxes.set(f, [wood, wood, wood, wood, f, wood]).get(f);
  return {
    lots,
    furn,
    apply(o, l) {
      const live = l.st === 'open',
        k = l.k && KINDS[l.k];
      o.door.visible = !live;
      o.things.visible = o.bulb.visible = live;
      if (live) o.things.geometry = furn[l.k];
      o.sign.visible = o.blade.visible = l.st !== 'rent';
      if (k) {
        const c = l.st === 'closed' ? ['#8d8f88', '#d5d8d2'] : k.col;
        o.sign.material = faces(signMat(l.sign, ...c));
        o.blade.material = signMat(k.sign, ...c, 256, 256);
      }
      o.paper.visible = l.st === 'closed' || l.st === 'rent';
      if (o.paper.visible)
        o.paper.material =
          l.st === 'rent' ? signMat('CHO THUÊ', '#fff4d0', '#b4452e') : signMat('NGHỈ BÁN', '#f5efe2', '#b4452e');
    },
    tags: (l, i, T) => {
      const live = l.st === 'open';
      T['ban' + i] = live && SITTING.includes(l.k);
      T['do' + i] = live && !SITTING.includes(l.k);
    },
  };
}
