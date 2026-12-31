// Nhà phố: mỗi căn một kiểu, có đủ mặt trước, mặt sau và mặt bên. 15 căn đầu là mặt bằng buôn bán.
import * as THREE from 'three';
import { LOTS } from '../../data/shops.js';
import { mulberry } from '../sim/rng.js';
import { canvasTexture } from './build.js';
import { CLOTH, houseParts } from './houseparts.js';
import { HOUSES, heightOf, local, FLOOR0 as F0, DEPTH as D, FLOOR1 as F1 } from './map.js';
import { walled } from './solid.js';
import { GY, REC } from './shopfit.js';

const WALLS = ['#f0c65a', '#7fc4bc', '#f3e3c3', '#e9a77c', '#a8cfe0', '#f5efe2', '#9ccf9f', '#eab8b0', '#d9d2c0', '#e2b04a'];
const SHUT = ['#0f5a55', '#2b6f8f', '#7a4a2b', '#3f7d4e'];
const ROOFS = ['#b4452e', '#b4452e', '#9c3b28', '#5f8580'];

const STRIPE = [
  ['#c2452d', '#f5efe2'],
  ['#2f8a7f', '#f5efe2'],
  ['#e0a93a', '#fff6de'],
  ['#2f6fa8', '#f5efe2'],
];

/* Tầng trệt: gian bán hàng, hoặc cửa nhà có bậc thềm, chậu cây, dép */
function groundFloor(kit, house, plates) {
  const { S, rnd, pick, chance, pot, shutters, awning } = kit;
  const { h, w, m, shop, sh, trim, wall } = house;
  if (shop) {
    S.box(w - 0.02, F0, D - REC, wall, 0, 0, -REC - (D - REC) / 2);
    for (const s of [-1, 1]) S.box(0.05, F0, REC, wall, s * (m - 0.035), 0, -REC / 2);
    S.box(w - 0.1, F0 - 0.1, 0.02, '#fbf3dd', 0, 0.02, -REC + 0.015);
    S.box(w - 0.1, 0.012, REC, '#cdb79a', 0, 0, -REC / 2);
    for (let a = 0; a < 6; a++)
      for (let b = 0; b < 4; b++)
        if ((a + b) % 2)
          S.box((w - 0.1) / 6, 0.004, REC / 4, '#e6d6bb', -m + 0.05 + ((w - 0.1) * (a + 0.5)) / 6, 0.012, (-REC * (b + 0.5)) / 4);
    awning(w - 0.04, F0 - 0.1, 0.6, pick(STRIPE), 0.26);
  } else {
    S.box(w - 0.02, F0, D, wall, 0, 0, -D / 2);
    S.box(w, 0.16, 0.03, '#a9a294', 0, 0, 0.005);
    S.box(w * 0.5, 0.05, 0.24, '#c9c1ae', -m * 0.32, 0, 0.12);
    const dx = -m * 0.32,
      dc = pick(['#7a4a2b', '#0f5a55', '#2b6f8f', '#8c3b26', '#5b6664']);
    S.box(0.56, 0.98, 0.04, trim, dx, 0.05, 0.01);
    for (const s of [-1, 1]) {
      S.box(0.24, 0.9, 0.03, dc, dx + s * 0.125, 0.05, 0.035);
      for (const [y, k] of [
        [0.12, 0.3],
        [0.5, 0.36],
      ])
        S.box(0.15, k, 0.012, '#ffffff', dx + s * 0.125, y, 0.052);
      S.box(0.17, 0.3, 0.014, dc, dx + s * 0.125, 0.15, 0.056);
      S.box(0.17, 0.32, 0.014, dc, dx + s * 0.125, 0.52, 0.056);
    }
    shutters(m * 0.5, 0.5, 0.012, 0.22, 0.4, sh);
    if (chance(0.55)) {
      S.add(new THREE.BoxGeometry(w - 0.04, 0.04, 0.5), pick(ROOFS), 0, F0 - 0.13, 0.22, 0.3);
      for (let k = 0; k < 7; k++) S.box(0.025, 0.02, 0.5, '#8d3a28', -m + (w * (k + 0.5)) / 7, F0 - 0.115, 0.22, 0.3);
    } else awning(w - 0.06, F0 - 0.14, 0.46, pick(STRIPE), 0.3);
    for (let k = 0; k < 2 + rnd() * 2; k++) pot(m * (0.2 + k * 0.26) + (rnd() - 0.5) * 0.05, 0.1, 0, 0.9 + rnd() * 0.3);
    for (let k = 0; k < 3; k++) {
      const c = pick(CLOTH);
      for (const s of [0, 0.05])
        S.box(0.035, 0.015, 0.08, c, dx - 0.16 + k * 0.15 + s, 0.052, 0.18 + rnd() * 0.03, 0, rnd() * 0.4);
    } // dép trước cửa
    plates.push([h, h.id - LOTS + 1, dx + 0.36]);
  }
}

/* Các tầng trên: ban công, cửa sổ, tường gạch bông gió */
function upperFloors(kit, house) {
  const { S, G, rnd, chance, pot, shutters, railing, laundry } = kit;
  const { w, m, H, floors, shop, sh, trim, iron, wall } = house;
  if (floors > 1) S.box(w - 0.02, H - F0, D, wall, 0, F0, -D / 2);
  for (let f = 1; f < floors; f++) {
    const y = F0 + (f - 1) * F1,
      low = shop && f === 1;
    S.box(w + 0.01, 0.05, D + 0.05, trim, 0, y - 0.02, -D / 2);
    const style = low ? 1 : Math.floor(rnd() * 4);
    if (style === 0 || style === 3) {
      // ban công
      S.box(w - 0.06, 0.05, 0.4, trim, 0, y - 0.02, 0.18);
      railing(w - 0.08, y + 0.03, 0.36, style ? sh : iron, style === 3);
      G.box(0.42, 0.82, 0.03, '#8fb0b0', -m * 0.3, y + 0.04, 0.01);
      S.box(0.46, 0.03, 0.05, trim, -m * 0.3, y + 0.86, 0.015);
      for (const s of [-1, 1]) S.box(0.02, 0.82, 0.035, sh, -m * 0.3 + s * 0.2, y + 0.04, 0.02);
      S.box(0.02, 0.82, 0.035, sh, -m * 0.3, y + 0.04, 0.02);
      shutters(m * 0.48, y + 0.38, 0.012, 0.2, 0.42, sh);
      if (chance(0.7)) pot(m * 0.7, 0.26, y + 0.03, 0.85);
      if (chance(0.5)) pot(-m * 0.72, 0.27, y + 0.03, 0.8);
      if (chance(0.35)) laundry(-m + 0.15, m * 0.3, y + 0.8, 0.3);
    } else if (style === 1) {
      const n = w > 1.6 ? 2 : 1,
        up = low ? 0.5 : 0.3;
      for (let k = 0; k < n; k++) shutters(n === 1 ? 0 : (k - 0.5) * w * 0.5, y + up, 0.012, 0.24, low ? 0.44 : 0.5, sh);
    } else {
      // tường gạch bông gió
      shutters(-m * 0.42, y + 0.34, 0.012, 0.22, 0.46, sh);
      for (let a = 0; a < 3; a++)
        for (let b = 0; b < 4; b++) {
          S.box(0.13, 0.13, 0.03, trim, m * 0.3 + (a - 0.6) * 0.15, y + 0.28 + b * 0.15, 0.01);
          G.box(0.07, 0.07, 0.034, '#7f9c9a', m * 0.3 + (a - 0.6) * 0.15, y + 0.31 + b * 0.15, 0.012);
        }
    }
    if (chance(0.4)) {
      S.box(0.3, 0.2, 0.16, '#e8ecea', m * 0.55, y + 0.06, 0.1);
      S.cyl(0.07, 0.07, 0.02, '#9aa8a5', m * 0.55, y + 0.16, 0.185, 10, Math.PI / 2);
    }
  }
}

/* Mái ngói, hoặc sân thượng có bồn nước, giàn che, dây phơi */
function roof(kit, house) {
  const { S, rnd, pick, chance, pot, laundry } = kit;
  const { w, m, H, floors, trim, wall } = house;
  const t = rnd(),
    top = H;
  S.box(w + 0.02, 0.07, D + 0.08, trim, 0, top, -D / 2);
  if (floors === 1 || t < 0.36) {
    const c = pick(ROOFS);
    S.gable(D + 0.24, 0.55, w + 0.06, c, 0, top + 0.06, -D / 2, Math.PI / 2);
    for (const s of [-1, 1])
      for (let k = 0; k < 7; k++)
        S.box(
          0.03,
          0.03,
          D * 0.56,
          '#8d3a28',
          -m + (w * (k + 0.5)) / 7,
          top + 0.29,
          -D / 2 + s * (D * 0.27),
          s * Math.atan2(0.55, D / 2 + 0.12),
        );
    S.box(w + 0.08, 0.05, 0.08, trim, 0, top + 0.58, -D / 2);
  } else {
    S.box(w - 0.02, 0.24, 0.05, wall, 0, top + 0.05, -0.03);
    S.box(w - 0.02, 0.24, 0.05, wall, 0, top + 0.05, -D + 0.03);
    for (const s of [-1, 1]) S.box(0.05, 0.24, D - 0.06, wall, s * (m - 0.035), top + 0.05, -D / 2);
    S.box(w, 0.03, 0.08, trim, 0, top + 0.28, -0.03);
    if (chance(0.75)) {
      const z = -D * 0.72;
      for (const [a, b] of [
        [-0.18, -0.12],
        [0.18, -0.12],
        [-0.18, 0.12],
        [0.18, 0.12],
      ])
        S.box(0.03, 0.3, 0.03, '#6f7875', -m * 0.2 + a, top + 0.05, z + b);
      S.cyl(0.19, 0.19, 0.52, '#d5dee0', -m * 0.2, top + 0.55, z, 14, 0, Math.PI / 2);
      for (const s of [-0.16, 0, 0.16]) S.cyl(0.197, 0.197, 0.02, '#aab6b8', -m * 0.2 + s, top + 0.55, z, 14, 0, Math.PI / 2);
    }
    if (chance(0.55)) {
      for (const s of [-1, 1]) S.box(0.025, 0.75, 0.025, '#6f7875', s * m * 0.8, top + 0.05, -D * 0.4);
      laundry(-m * 0.8, m * 0.8, top + 0.78, -D * 0.4);
    }
    if (chance(0.45)) {
      for (const [a, b] of [
        [-1, 0.3],
        [1, 0.3],
        [-1, 0.62],
        [1, 0.62],
      ])
        S.box(0.035, 0.8, 0.035, '#8a9896', a * m * 0.84, top + 0.05, -D * b);
      S.add(
        new THREE.BoxGeometry(w * 0.95, 0.03, D * 0.46),
        pick(['#8a9896', '#5f8580', '#b9654a']),
        0,
        top + 0.88,
        -D * 0.46,
        0.08,
      );
    }
    for (let k = 0; k < 2 + rnd() * 3; k++) pot(-m * 0.75 + k * 0.3, -0.2, top + 0.07, 1.1);
  }
}

/* Mặt sau: cửa bếp, lu nước, ống nước, dây phơi */
function backSide(kit, house) {
  const { S, G, pick, chance, pot, laundry } = kit;
  const { w, m, H, floors, sh, trim } = house;
  const b = -D - 0.006;
  S.box(0.42, 0.86, 0.03, trim, m * 0.4, 0.02, b);
  S.box(0.36, 0.82, 0.035, sh, m * 0.4, 0.02, b - 0.004);
  S.box(0.02, 0.02, 0.03, '#f2c14e', m * 0.28, 0.42, b - 0.02);
  G.box(0.36, 0.32, 0.03, '#9fc0c0', -m * 0.35, 0.56, b);
  for (let k = 0; k < 5; k++) S.box(0.012, 0.34, 0.03, '#5b6664', -m * 0.35 - 0.15 + k * 0.075, 0.55, b - 0.015);
  S.add(new THREE.BoxGeometry(w - 0.1, 0.03, 0.42), pick(['#8a9896', '#b9654a']), 0, F0 - 0.2, b - 0.18, -0.24);
  S.cyl(0.025, 0.025, H, '#d9dcd6', m - 0.1, H / 2, b - 0.02, 6);
  if (chance(0.7)) {
    S.ball(0.15, '#8c5a3c', -m * 0.78, 0.15, b - 0.22, 1, 1.05, 1);
    S.cyl(0.1, 0.1, 0.03, '#d9d2c0', -m * 0.78, 0.31, b - 0.22, 10);
  }
  if (chance(0.6)) laundry(-m * 0.7, m * 0.2, 0.98, b - 0.36);
  if (chance(0.5)) pot(m * 0.82, b - 0.15, 0, 1.2);
  for (let f = 1; f < floors; f++) {
    const y = F0 + (f - 1) * F1;
    for (const s of [-1, 1]) {
      G.box(0.26, 0.4, 0.03, '#8fb0b0', s * m * 0.42, y + 0.36, b);
      S.box(0.32, 0.03, 0.06, trim, s * m * 0.42, y + 0.32, b - 0.01);
      S.box(0.3, 0.02, 0.1, sh, s * m * 0.42, y + 0.78, b - 0.04);
    }
    if (chance(0.4)) {
      S.box(0.28, 0.19, 0.15, '#e8ecea', 0, y + 0.1, b - 0.08);
      S.cyl(0.065, 0.065, 0.02, '#9aa8a5', 0, y + 0.2, b - 0.16, 10, Math.PI / 2);
    }
  }
}

/* Mặt bên để trống thì có cửa sổ và dây leo */
function freeSides(kit, house) {
  const { S, G, rnd, pick, chance } = kit;
  const { m, H, floors, shop, sh, trim, open } = house;
  open.forEach((ok, k) => {
    if (!ok) return;
    const s = k ? 1 : -1,
      x = s * (m - 0.005);
    for (let f = 0; f < floors; f++) {
      const y = f ? F0 + (f - 1) * F1 : 0;
      for (const z of [-0.62, -1.9]) {
        if (!f && shop && z > -1) continue;
        G.box(0.03, 0.4, 0.3, '#8fb0b0', x, y + 0.42, z);
        S.box(0.05, 0.03, 0.36, trim, x, y + 0.38, z);
        S.box(0.05, 0.03, 0.36, trim, x, y + 0.83, z);
        S.box(0.035, 0.4, 0.02, sh, x + s * 0.005, y + 0.42, z);
        S.box(0.035, 0.02, 0.3, sh, x + s * 0.005, y + 0.62, z);
      }
      if (f) S.box(0.03, 0.05, D, trim, x + s * 0.005, y - 0.02, -D / 2);
    }
    if (chance(0.6))
      for (let i = 0; i < 26; i++) {
        const t = rnd();
        S.ball(
          0.07 + rnd() * 0.06,
          pick(['#4c8c5a', '#5d9c55', '#3f7a55']),
          x + s * 0.02,
          0.1 + t * H * 0.6,
          -1.3 + (rnd() - 0.5) * (0.9 - t * 0.5),
          0.4,
          1,
          1,
          0,
        );
      }
    S.box(0.035, 0.14, D, '#a9a294', x, 0, -D / 2);
  });
}

/* Bảng số nhà màu xanh cạnh cửa */
function numberPlates(plates, scene) {
  const atlas = canvasTexture(512, 256, (x, W, H2) => {
    x.fillStyle = '#1f5fa0';
    x.fillRect(0, 0, W, H2);
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    for (let i = 0; i < 32; i++) {
      const a = (i % 8) * 64,
        b = (i >> 3) * 64;
      x.strokeStyle = '#fff';
      x.lineWidth = 3;
      x.strokeRect(a + 5, b + 5, 54, 54);
      x.fillStyle = '#fff';
      x.font = '800 34px "Be Vietnam Pro"';
      x.fillText(i + 1, a + 32, b + 35);
    }
  });
  const P = { pos: [], nor: [], uv: [], idx: [] };
  plates.forEach(([h, n, x], k) => {
    if (n > 32) return;
    const s = 0.075,
      i = n - 1,
      u = (i % 8) / 8,
      v = 1 - (i >> 3) / 4,
      nx = Math.sin(h.ry),
      nz = Math.cos(h.ry);
    for (const [a, b, c, d] of [
      [-1, -1, 0, 1],
      [1, -1, 1, 1],
      [1, 1, 1, 0],
      [-1, 1, 0, 0],
    ]) {
      const p = local(h, x + a * s, 0.03);
      P.pos.push(p.x, GY + 0.86 + b * s, p.z);
      P.nor.push(nx, 0, nz);
      P.uv.push(u + c / 8, v - d / 4);
    }
    P.idx.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3);
  });
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.Float32BufferAttribute(P.pos, 3));
  pg.setAttribute('normal', new THREE.Float32BufferAttribute(P.nor, 3));
  pg.setAttribute('uv', new THREE.Float32BufferAttribute(P.uv, 2));
  pg.setIndex(P.idx);
  scene.add(new THREE.Mesh(pg, new THREE.MeshLambertMaterial({ map: atlas })));
}

/* list: những căn cần dựng. seed: dãy số ngẫu nhiên cho màu tường, cửa, chậu cây */
export function buildHouses(S, G, scene, list = HOUSES, seed = 21) {
  const kit = houseParts(S, G, mulberry(seed));
  const { pick } = kit;
  const plates = [];
  let last = '',
    before = '';
  for (const h of list) {
    let wall;
    do wall = pick(WALLS);
    while (wall === last || wall === before);
    before = last;
    last = wall;
    const { w, floors } = h,
      m = w / 2,
      H = heightOf(h),
      shop = h.id < LOTS,
      sh = pick(SHUT),
      trim = '#f3efe4',
      iron = pick(['#2f4a48', '#5b6664', '#f3efe4']);
    S.at(h.x, GY, h.z, h.ry);
    G.at(h.x, GY, h.z, h.ry, false);
    const open = [-1, 1].map(s => {
      const p = local(h, s * (m + 0.3), -1.2);
      return !walled(p.x, p.z);
    }); // mặt bên nào không bị nhà khác che
    const house = { h, w, m, H, floors, shop, sh, trim, iron, wall, open };
    groundFloor(kit, house, plates);
    upperFloors(kit, house);
    roof(kit, house);
    backSide(kit, house);
    freeSides(kit, house);
  }
  numberPlates(plates, scene);
}
