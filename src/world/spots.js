// Ở mỗi nơi thì đứng, ngồi chỗ nào, quay mặt về đâu.
import { POND, houseOf, local, STALLS, GATE, XE_OM } from './map.js';
import { place } from './area.js';
import { outingSpot, villageSpot } from './villages.js';
import { isOut } from '../sim/outing.js';

// Trả về { x, z, a: hướng nhìn, sit: độ cao ghế, act: dáng, hide: đã vào trong nhà, via: các điểm phải đi qua }
const h01 = (a, b) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
const OWNER = { pho: [-0.18, -0.24], com: [-0.12, -0.36] }; // chủ quán đứng né tủ kính ra cho thấy mặt
/* Đi làm ngoài thị trấn: vô ga, ra bến sông, lên xưởng chè, xuống hai xóm giữa đồng */
const OUT = [
  [-41.2, 0.7],
  [41.2, -0.7],
  [0.7, -41.4],
  [-0.7, 30.4],
  [0.7, 34.6],
];
export const SITTING = ['pho', 'com', 'caphe', 'che', 'trasua'];

export const TABLES = [
  [-0.47, 0.5],
  [0.47, 0.5],
];

const SEATS = [
  [-0.76, 0.5, Math.PI / 2],
  [-0.18, 0.5, -Math.PI / 2],
  [0.76, 0.5, -Math.PI / 2],
  [0.18, 0.5, Math.PI / 2],
  [-0.47, 0.8, Math.PI],
  [0.47, 0.8, Math.PI],
];

const BENCH = [-Math.PI / 2, Math.PI / 2, -Math.PI * 0.75, Math.PI * 0.25];

export const BENCHES = BENCH.map(t => ({
  x: POND.x + Math.cos(t) * 3,
  z: POND.z + Math.sin(t) * 3,
  a: Math.atan2(-Math.cos(t), -Math.sin(t)),
}));

export function spot(pl, slot = 0, { role = '', kind = '', inside = false } = {}) {
  const j = (k, s) => (h01(slot + 1, k) - 0.5) * s,
    c = pl[0];
  if (c === 'v') return villageSpot(pl, slot);
  if (isOut(pl)) return outingSpot(pl);
  if (pl.startsWith('s|')) {
    // chỗ vừa diễn một tình huống trong vùng: 's|song|5.2|14.7|-1.57'
    const [, k, u, v, a] = pl.split('|');
    return { ...place(k, +u, +v), a: +a };
  }
  if (/^[hlf]\d/.test(pl)) {
    const H = c === 'f' ? houseOf(pl.slice(1)) : houseOf(pl),
      at = (x, z, a, o) => ({ ...local(H, x, z), a: H.ry + a, ...o }),
      m = H.w / 2;
    if (inside || c === 'h') return at(0, 0.1, 0, { hide: true });
    if (c === 'f')
      return slot === 0
        ? at(m * 0.55, 0.34, -0.25, { sit: 0.2 })
        : slot === 1
          ? at(-m * 0.45, 0.62, 0.4, { act: 'quet' })
          : at([-0.1, 0.75, -0.8][slot % 3] * m, 0.7 + (slot % 2) * 0.16, Math.PI + j(1, 1.4));
    if (role === 'chu') return at(...(OWNER[kind] || [m * 0.34, -0.3]), 0, { act: 'ban' });
    if (role === 'lam') return at([-0.62, -0.05, 0.7][slot % 3] * m, 0.16, [0.3, 0, -0.3][slot % 3], { act: 'ban' });
    if (SITTING.includes(kind) && slot < 6) {
      const [x, z, a] = SEATS[slot];
      return at(x * Math.min(1, m / 0.82), z, a, { sit: 0.15, act: 'an' });
    }
    if (kind === 'toc' && slot === 0) return at(-0.28, 0.42, 0, { sit: 0.24 });
    if (kind === 'net' && slot < 3)
      return at([-0.42, 0.42, 0][slot] * Math.min(1, m / 0.82), 0.42, Math.PI, { sit: 0.18, act: 'go' });
    const k = slot % 6,
      back = slot > 5 ? 1 : 0; // người thứ bảy trở đi đứng hàng sau
    return at(
      [-0.35, 0.3, -0.7, 0.68, -0.02, 0.45][k] * m + back * 0.16,
      [0.5, 0.52, 0.66, 0.72, 0.82, 0.9][k] + back * 0.42,
      Math.PI + j(1, 0.7),
    );
  }
  if (pl === 'cho') {
    const k = slot % 24;
    if (k % 3 !== 2) {
      const q = Math.floor(k / 3) * 2 + (k % 3),
        x = STALLS[(q * 2) % 5] + [-0.26, 0.28, 0.02, -0.4][Math.floor(q / 5)],
        z = 9.62 + Math.floor(q / 5) * 0.3 + j(2, 0.1);
      return { x, z, a: Math.PI + j(1, 0.8) };
    }
    const q = Math.floor(k / 3);
    return q % 2
      ? { x: STALLS[(q >> 1) % 5] + j(1, 0.5), z: 2.22 + j(2, 0.16), a: j(3, 0.8) }
      : { x: -8.1 + q * 0.72, z: 6 + (q % 4 ? 0.12 : -0.12), a: q % 4 ? 0 : Math.PI };
  }
  if (pl === 'sap')
    return {
      x: STALLS[slot % 5] + (role === 'lam' ? 0.3 : -0.12),
      z: 8.5,
      a: 0,
      act: 'ban',
      via: [
        [-2.55, 10.5],
        [-2.55, 8.5],
      ],
    };
  if (pl === 'ao') {
    if (slot < 8) {
      const b = BENCHES[slot % 4],
        s = slot < 4 ? 0.2 : -0.2;
      return { x: b.x + Math.cos(b.a) * s, z: b.z - Math.sin(b.a) * s, a: b.a, sit: 0.19 };
    }
    const t = [-0.45, 2.5, 0.35, 3.5, 1.2, -2, 2, -1.1][slot % 8] + j(1, 0.12),
      r = 2.78 + (slot % 3) * 0.2,
      x = POND.x + Math.cos(t) * r,
      z = POND.z + Math.sin(t) * r;
    return { x, z, a: face(x, z, POND.x, POND.z) + j(2, 0.8) };
  }
  if (pl === 'dinh') {
    const via = [
      [7.72, 1.45],
      [7.72, 2.9],
    ];
    if (slot < 2) return { x: 7.62 + (slot ? 0.52 : 0), z: 3.35, a: slot ? -Math.PI / 2 : Math.PI / 2, sit: 0.16, via };
    return {
      x: [7.55, 7.95, 7.6, 7.9][slot % 4],
      z: 3.95 + ((Math.floor((slot - 2) / 4) * 0.55) % 2.3) + j(1, 0.2),
      a: slot < 5 ? Math.PI + j(1, 0.8) : j(3, 6),
      via,
      act: slot === 5 ? 'quet' : undefined,
    };
  }
  if (pl === 'hoi') {
    const t = slot * 2.4,
      r = 2.75 + (slot % 5) * 0.26;
    let x = POND.x + Math.cos(t) * r,
      z = POND.z + Math.sin(t) * r;
    if (x > 7.9 && z < 6.4) x = 7.85;
    return { x, z: Math.min(10.6, z), a: face(x, z, POND.x, POND.z) + j(1, 0.7), act: slot % 3 ? undefined : 'vui' };
  }
  if (pl === 'rap') {
    const a = slot % 2 ? 1 : -1,
      k = slot >> 1;
    return k < 6
      ? { x: a * 0.5, z: 4 + k * 0.56, a: (-a * Math.PI) / 2, sit: 0.18, act: 'an' }
      : { x: a * (1.2 + (slot % 3) * 0.24), z: 3.7 + ((slot * 0.61) % 3.7), a: (-a * Math.PI) / 2 + j(1, 0.8) };
  }
  if (pl === 'truong') {
    const via = [
      [13.1, GATE.z],
      [14, GATE.z],
    ];
    return inside
      ? { x: 15.8, z: GATE.z, a: Math.PI / 2, hide: true, via }
      : {
          x: 14.15 + (slot % 3) * 0.5 + j(1, 0.3),
          z: -9.2 + ((slot * 1.37) % 6),
          a: j(2, 6),
          act: slot % 3 ? undefined : 'vui',
          via,
        };
  }
  if (pl === 'ruong') {
    const f = [-17.2, -8.2, -3.9, 3.9, 8.2][slot % 5];
    return { x: f + j(1, 2.6), z: 15.2 + h01(slot, 5) * 4.4, a: j(2, 6), act: 'cay' };
  }
  if (pl === 'ben')
    return slot < 3
      ? { ...XE_OM[slot], sit: 0.3 }
      : { x: 2.9 + (slot % 3) * 0.5, z: 2.42 + (slot % 2) * 0.3, a: Math.PI + j(1, 1) };
  const e = OUT[slot % 5];
  return { x: e[0], z: e[1], a: 0, hide: true }; // 'ngoai'
}
