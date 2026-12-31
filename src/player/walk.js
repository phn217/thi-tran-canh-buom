// Bước chân của bạn: đi, chạy, đạp xe, ngồi ghế, và tự đi tới chỗ vừa chạm.
import { groundY } from '../world/ground.js';
import { inOldTown } from '../world/area.js';
import { findPath } from '../world/path.js';
import { route } from '../world/route.js';
import { collide } from '../world/solid.js';
import { lit } from '../world/tags.js';
import { BENCHES } from '../world/spots.js';
import { ME, turn, wrap, clamp } from '../world/util.js';
import { feel } from './feel.js';

export const SPEED = { walk: 1.9, run: 3.7, ride: 5.2 };
const SEAT = 0.19; // chiều cao băng ghế

export function createWalker(people) {
  const p = people.p[ME],
    W = { p, vx: 0, vz: 0, path: null, then: null, locked: false, seat: null, bike: false, moved: 0, carry: null };
  p.mood = 0.35;

  W.place = (x, z, a) => {
    Object.assign(p, { x, z, a, y: groundY(x, z), v: 0, sit: 0, hide: false, snap: true, act: 'dung', item: null, ride: false });
    W.vx = W.vz = 0;
    W.path = W.seat = W.ring = null;
  };
  /* Ôm một món đồ (mã trong PROP của src/world/bodies.js), không truyền gì thì bỏ xuống */
  W.hold = (item = null) => {
    W.carry = item;
    if (!item && !W.seat) Object.assign(p, { act: 'dung', item: null });
  };
  /* Đang chở đồ thì hai tay ôm món đó, trừ lúc ngồi hay đang làm bộ gì khác */
  const IDLE = ['dung', 'nghe', 'noi', 'tay', 'khoanh', 'nghi', 'mang', 'gio'];
  function haul() {
    if (!W.carry || W.seat) return;
    const free = IDLE.includes(p.act);
    if (free) p.act = W.carry === 'gio' ? 'gio' : 'mang';
    p.item = free ? W.carry : null;
  }
  /* Tự đi tới t, dừng cách đó một khoảng stop, rồi gọi then. straight: cứ đi thẳng, khỏi tìm đường */
  W.goTo = (t, then, stop = 0, straight = false) => {
    W.stand();
    if (straight) {
      W.path = { pts: [t], k: 0, stop, stuck: 0 };
      W.then = then;
      return;
    }
    const near = inOldTown(p.x, p.z) && inOldTown(t.x, t.z); // trong Phố Cũ thì đi theo vỉa hè như cũ
    W.path = {
      pts: near ? route(p, t, p.x > 0 ? 1.42 : -1.42, p.z > 0 ? 1.42 : -1.42) : findPath(p, t) || [t], // không có đường thì cứ bước thẳng tới, vướng thì dừng
      k: 0,
      stop,
      stuck: 0,
    };
    W.then = then;
  };
  W.halt = () => {
    W.path = W.then = W.ring = null;
  };
  /* Ngồi ghế, hoặc đứng vào một chỗ để làm việc gì đó (b.sit = 0). b.y: đứng cao bao nhiêu, không ghi thì đứng trên mặt đất */
  W.sit = b => {
    W.halt();
    W.seat = b;
    Object.assign(p, {
      x: b.x,
      z: b.z,
      a: b.a,
      y: b.y ?? groundY(b.x, b.z),
      sit: b.sit ?? SEAT,
      v: 0,
      act: b.act || 'dung',
      item: b.item || null,
      ride: false,
    });
    W.vx = W.vz = 0;
  };
  W.stand = () => {
    const b = W.seat;
    if (!b) return;
    W.seat = null;
    Object.assign(p, { sit: 0, act: 'dung', item: null });
    if (b.sit === 0) return;
    p.x = b.x + Math.sin(b.a) * 0.34;
    p.z = b.z + Math.cos(b.a) * 0.34;
    collide(p);
  };
  W.bench = () => BENCHES.find(b => Math.hypot(b.x - p.x, b.z - p.z) < 0.8 && lit(b));

  /* Bước tới chỗ nói chuyện: đi vòng quanh điểm giữa nhóm người, dừng cách r, lệch mặt trước của họ không quá spread */
  W.faceTo = ({ x, z, a }, r = 0.9, spread = 9) => {
    W.ring = { x, z, a, r, spread, t: 0 };
  };
  function circle(dt) {
    const o = W.ring,
      a = Math.atan2(p.x - o.x, p.z - o.z),
      d = Math.hypot(p.x - o.x, p.z - o.z);
    const off = o.a === undefined ? 0 : wrap(o.a - a),
      da = off - clamp(off, -o.spread, o.spread),
      dr = o.r - d,
      left = Math.abs(da) * o.r + Math.abs(dr);
    o.t += dt;
    if (left < 0.02 || o.t > 2.4) {
      W.ring = null;
      p.v = 0;
      return;
    }
    const k = Math.min(1, (1.7 * dt) / left),
      b = a + da * k,
      e = d + dr * k;
    p.x = o.x + Math.sin(b) * e;
    p.z = o.z + Math.cos(b) * e;
    collide(p, 0.15);
    p.y = groundY(p.x, p.z);
    p.v = 1.5;
    p.a = turn(p.a, Math.atan2(o.x - p.x, o.z - p.z), Math.min(1, dt * 9));
  }
  /* Hướng cần đi tới điểm kế tiếp trên đường đã vạch */
  function follow(dt) {
    const w = W.path,
      t = w.pts[w.k],
      last = w.k === w.pts.length - 1,
      dx = t.x - p.x,
      dz = t.z - p.z,
      d = Math.hypot(dx, dz);
    if (d < (last ? Math.max(0.08, w.stop) : 0.3) || (last && w.stuck > 0.9)) {
      if (!last) {
        w.k++;
        return null;
      }
      const done = W.then;
      W.halt();
      done?.();
      return null;
    }
    w.stuck = p.v < 0.25 ? w.stuck + dt : 0;
    if (w.stuck > 0.7 && !last) {
      w.k++;
      w.stuck = 0;
    }
    const far = w.pts.length - w.k > 2 || d > 6; // đường còn xa thì tự chạy
    return {
      x: dx / d,
      z: dz / d,
      v: last ? Math.min(far ? SPEED.run : SPEED.walk * 1.25, 0.5 + d * 3) : far ? SPEED.run : SPEED.walk * 1.25,
    };
  }
  /* yaw: hướng máy quay, ix và iy: hướng đang bấm */
  W.step = (dt, ix, iy, run, yaw, crowd) => {
    haul();
    const push = W.locked ? 0 : Math.hypot(ix, iy);
    let go = null;
    if (push > 0.12) {
      W.halt();
      W.stand();
      const s = Math.sin(yaw),
        c = Math.cos(yaw),
        x = s * iy - c * ix,
        z = c * iy + s * ix,
        L = Math.hypot(x, z) || 1;
      go = { x: x / L, z: z / L, v: (run ? (W.bike ? SPEED.ride : SPEED.run) : SPEED.walk) * Math.min(1, push * 1.15) };
    } else if (W.path && !W.locked) go = follow(dt);
    if (go) go.v *= feel.pace;
    const k = 1 - Math.exp(-dt * (go ? (W.bike && run ? 4 : 11) : 15));
    W.vx += ((go ? go.x * go.v : 0) - W.vx) * k;
    W.vz += ((go ? go.z * go.v : 0) - W.vz) * k;
    if (W.seat) return;
    if (W.ring) {
      circle(dt);
      return;
    }
    const ox = p.x,
      oz = p.z;
    p.x += W.vx * dt;
    p.z += W.vz * dt;
    if (crowd)
      for (const q of people.p) {
        // chen vào đám đông thì bị đẩy nhẹ ra
        if (q === p || q.hide) continue;
        const dx = p.x - q.x,
          dz = p.z - q.z,
          d = Math.hypot(dx, dz),
          m = q.ride ? 0.34 : 0.24;
        if (d < m && d > 1e-4) {
          p.x += (dx / d) * (m - d) * 0.6;
          p.z += (dz / d) * (m - d) * 0.6;
        }
      }
    collide(p, 0.15);
    const speed = Math.hypot(p.x - ox, p.z - oz) / Math.max(dt, 1e-3);
    p.v += (Math.min(speed, Math.hypot(W.vx, W.vz)) - p.v) * Math.min(1, dt * 14);
    if (p.v < 0.05) p.v = 0;
    p.ride = W.bike && p.v > 2.6;
    W.moved += speed * dt;
    p.y += (groundY(p.x, p.z) - p.y) * Math.min(1, dt * 14);
    if (go && go.v > 0.1) p.a = turn(p.a, Math.atan2(go.x, go.z), Math.min(1, dt * feel.body));
  };
  return W;
}
