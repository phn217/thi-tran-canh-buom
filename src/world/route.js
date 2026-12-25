// Tìm đường đi theo mép đường, không băng ngang nhà người ta.
import { ROADS } from './map.js';

function road(p) {
  // con đường gần nhất
  let best = null;
  for (const L of ROADS) {
    const dz = Math.abs(p.z - L),
      dx = Math.abs(p.x - L);
    if (!best || dz < best.d) best = { ax: 'x', L, d: dz };
    if (dx < best.d) best = { ax: 'z', L, d: dx };
  }
  return best;
}

const pt = (x, z) => ({ x, z });

export function route(p, q, ox = 0.82, oz = 0.82) {
  if (Math.hypot(p.x - q.x, p.z - q.z) < 1.9) return [pt(q.x, q.z)];
  const pv = (p.via || []).map(v => pt(...v)).reverse(),
    qv = (q.via || []).map(v => pt(...v)),
    a = pv.length ? pv[pv.length - 1] : p,
    b = qv.length ? qv[0] : q,
    A = road(a),
    B = road(b),
    mid = [];
  const on = (r, s) => (r.ax === 'x' ? pt(s.x, r.L + oz) : pt(r.L + ox, s.z));
  mid.push(on(A, a));
  if (A.ax !== B.ax) mid.push(A.ax === 'x' ? pt(B.L + ox, A.L + oz) : pt(A.L + ox, B.L + oz));
  else if (A.L !== B.L) {
    const u = A.ax === 'x' ? [a.x, b.x] : [a.z, b.z],
      cost = r => Math.abs(u[0] - r) + Math.abs(u[1] - r),
      M = ROADS.reduce((m, r) => (cost(r) < cost(m) ? r : m));
    if (A.ax === 'x') mid.push(pt(M + ox, A.L + oz), pt(M + ox, B.L + oz));
    else mid.push(pt(A.L + ox, M + oz), pt(B.L + ox, M + oz));
  }
  mid.push(on(B, b));
  return [...pv, ...mid, ...qv, pt(q.x, q.z)];
}
