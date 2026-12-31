// Tìm đường đi bộ giữa hai chỗ bất kỳ trong thung lũng: vòng qua nhà, ao, sông, và thích đi trên đường hơn là băng ruộng.
import { WORLD } from './area.js';
import { paved } from './ground.js';
import { blocked } from './solid.js';
import { TAGS } from './tags.js';

const STEP = 0.5, // chia mặt đất thành ô nửa đơn vị
  N = Math.round((WORLD * 2) / STEP),
  BODY = 0.17;
const cost = new Float32Array(N * N), // 0 chưa xem, -1 là không đi được
  far = new Float32Array(N * N),
  from = new Int32Array(N * N),
  seen = new Uint32Array(N * N);
let run = 0,
  sign = '';

const pos = i => (i + 0.5) * STEP - WORLD;
const cell = v => Math.max(0, Math.min(N - 1, Math.floor((v + WORLD) / STEP)));

/* Công trình mới xây, rạp cưới dựng lên: xem lại từ đầu chỗ nào đi được */
function refresh() {
  const now = Object.keys(TAGS)
    .filter(k => TAGS[k])
    .join();
  if (now === sign) return;
  sign = now;
  cost.fill(0);
  next = 0;
}
export const forget = () => {
  sign = null;
};
/* Coi trước vài trăm ô mỗi khung hình, để lần dò đường đầu tiên khỏi bị khựng */
let next = 0;
export function warm(n = 260) {
  refresh();
  for (; n > 0 && next < cost.length; next++)
    if (!cost[next]) {
      price(next);
      n--;
    }
}
function price(k) {
  if (cost[k]) return cost[k];
  const x = pos(k % N),
    z = pos(Math.floor(k / N));
  return (cost[k] = blocked(x, z, BODY) ? -1 : paved(x, z) ? 1 : 1.55);
}

/* Đống xếp theo quãng đường ngắn nhất lên trước */
class Heap {
  constructor() {
    this.k = [];
    this.v = [];
  }
  push(k, v) {
    let i = this.k.length;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.v[p] <= v) break;
      this.k[i] = this.k[p];
      this.v[i] = this.v[p];
      i = p;
    }
    this.k[i] = k;
    this.v[i] = v;
  }
  pop() {
    const top = this.k[0],
      k = this.k.pop(),
      v = this.v.pop(),
      n = this.k.length;
    if (!n) return top;
    let i = 0;
    for (;;) {
      let c = i * 2 + 1;
      if (c >= n) break;
      if (c + 1 < n && this.v[c + 1] < this.v[c]) c++;
      if (this.v[c] >= v) break;
      this.k[i] = this.k[c];
      this.v[i] = this.v[c];
      i = c;
    }
    this.k[i] = k;
    this.v[i] = v;
    return top;
  }
}

/* Ô đi được gần điểm p nhất */
function foot(p) {
  const i = cell(p.x),
    j = cell(p.z);
  for (let r = 0; r < 8; r++) {
    let best = -1,
      d = Infinity;
    for (let a = -r; a <= r; a++)
      for (let b = -r; b <= r; b++) {
        if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue;
        const u = i + a,
          v = j + b;
        if (u < 0 || v < 0 || u >= N || v >= N || price(v * N + u) < 0) continue;
        const e = Math.hypot(pos(u) - p.x, pos(v) - p.z);
        if (e < d) {
          d = e;
          best = v * N + u;
        }
      }
    if (best >= 0) return best;
  }
  return -1;
}

/* Đi thẳng từ a tới b có vướng gì không, và có đỡ tốn sức hơn đi vòng không */
function straight(a, b) {
  const l = Math.hypot(b.x - a.x, b.z - a.z),
    n = Math.ceil(l / 0.3);
  let sum = 0;
  for (let k = 0; k <= n; k++) {
    const x = a.x + ((b.x - a.x) * k) / n,
      z = a.z + ((b.z - a.z) * k) / n;
    if (blocked(x, z, BODY)) return Infinity;
    sum += paved(x, z) ? 1 : 1.55;
  }
  return (sum / (n + 1)) * l;
}

const SIDE = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
  [1, 1, 1.414],
  [1, -1, 1.414],
  [-1, 1, 1.414],
  [-1, -1, 1.414],
];

/* Trả về các điểm phải đi qua, kết thúc ở q. Không có đường tới q thì dừng ở chỗ gần q nhất mà đi được. Khỏi phải đi đâu thì trả về null */
export function findPath(p, q) {
  refresh();
  const a = foot(p),
    b = foot(q);
  if (a < 0 || b < 0) return null;
  const bx = b % N,
    bz = Math.floor(b / N),
    left = k => {
      const dx = Math.abs((k % N) - bx),
        dz = Math.abs(Math.floor(k / N) - bz);
      return Math.max(dx, dz) + 0.414 * Math.min(dx, dz);
    },
    heap = new Heap();
  run++;
  seen[a] = run;
  far[a] = 0;
  from[a] = -1;
  heap.push(a, left(a));
  const done = new Set();
  let near = a; // ô gần đích nhất đã tới được
  while (heap.k.length) {
    const k = heap.pop();
    if (k === b) break;
    if (done.has(k)) continue;
    done.add(k);
    if (left(k) < left(near)) near = k;
    const i = k % N,
      j = Math.floor(k / N);
    for (const [u, v, l] of SIDE) {
      const x = i + u,
        z = j + v;
      if (x < 0 || z < 0 || x >= N || z >= N) continue;
      const t = z * N + x,
        c = price(t);
      if (c < 0 || (u && v && (price(j * N + x) < 0 || price(z * N + i) < 0))) continue;
      const g = far[k] + c * l;
      if (seen[t] === run && far[t] <= g) continue;
      seen[t] = run;
      far[t] = g;
      from[t] = k;
      heap.push(t, g + left(t));
    }
  }
  const there = seen[b] === run,
    line = [];
  for (let k = there ? b : near; k >= 0; k = from[k]) line.push({ x: pos(k % N), z: pos(Math.floor(k / N)), g: far[k] * STEP });
  line.reverse();
  /* Bỏ bớt điểm thừa: nối thẳng được thì nối, miễn là không băng ruộng nhiều hơn */
  const out = [];
  let i = 0,
    here = { x: p.x, z: p.z };
  while (i < line.length - 1) {
    let best = i + 1;
    for (let k = i + 2; k < Math.min(line.length, i + 60); k += k - i < 8 ? 1 : 4)
      if (straight(here, line[k]) <= (line[k].g - line[i].g) * 1.02 + 0.25) best = k;
    i = best;
    here = { x: line[i].x, z: line[i].z };
    out.push(here);
  }
  if (there && !blocked(q.x, q.z, 0.1)) {
    out.pop();
    out.push({ x: q.x, z: q.z });
  }
  return out.length ? out : null;
}
export const lengthOf = (p, L) =>
  L.reduce((s, q, i) => s + Math.hypot(q.x - (i ? L[i - 1] : p).x, q.z - (i ? L[i - 1] : p).z), 0);
