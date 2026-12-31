// Máy quay: nhìn từ trên xoay tròn, đi theo sau lưng, nhìn bằng mắt mình, khung nói chuyện và cú bay giữa các kiểu.
import * as THREE from 'three';
import { OrbitControls } from '../../vendor/OrbitControls.js';
import { clear, fenced, leafy, lid } from '../world/solid.js';
import { HALF } from '../world/area.js';
import { clamp, wrap, smooth } from '../world/util.js';
import { feel } from './feel.js';

const V = () => new THREE.Vector3(),
  UP = new THREE.Vector3(0, 1, 0),
  tmp = V(),
  tmp2 = V(),
  dir = V();
const SIDES = [0.62, -0.62, 0.95, -0.95, 0.3, -0.3, 1.3, -1.3]; // các góc lệch để thử khi quay người đang nói
const NEAR = 1.1,
  FAR = 6.5; // đứng sau lưng gần nhất và xa nhất

export function createCamera(el) {
  const cam = new THREE.PerspectiveCamera(32, 1, 0.05, 1600),
    orbit = new OrbitControls(cam, el);
  Object.assign(orbit, {
    enableDamping: true,
    dampingFactor: 0.08,
    minDistance: 3.5,
    maxDistance: 74,
    minPolarAngle: 0.12,
    maxPolarAngle: 1.53,
    zoomToCursor: true,
    panSpeed: 0.9,
    rotateSpeed: feel.orbit,
    autoRotateSpeed: 0.55,
    screenSpacePanning: false,
  });
  orbit.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };

  /* mode: 'tren' từ trên cao, 'pho' dưới phố, 'noi' đang nói chuyện, 'canh' cảnh dựng riêng */
  const C = {
    cam,
    orbit,
    mode: 'tren',
    yaw: 0,
    pitch: 0.2,
    dist: 2.6,
    first: false,
    idle: 9,
    near: 1,
    low: 0,
    roof: 1,
    street: 0,
    tall: false,
    flat: false,
    aside: 0,
    lift: 0,
  };
  /* p: chỗ đặt máy, t: điểm nhìn vào, f: góc mở. Máy bay dần từ from tới to */
  const now = { p: V().set(26, 25, 34), t: V(), f: 32 },
    from = { p: V(), t: V(), f: 32 },
    to = { p: V(), t: V(), f: 32 };
  let k = 1,
    time = 1,
    talk = null,
    shot = null,
    land = null,
    wide = 1,
    high = 1;
  C.aim = now.t;
  C.room = { x: 0, y: 0 }; // tờ giấy đang mở che mất bao nhiêu phần màn hình, cảnh dạt đi bấy nhiêu
  cam.position.copy(now.p);
  orbit.update();

  C.size = (w, h) => {
    wide = w;
    high = h;
    cam.aspect = w / h;
    C.tall = h > w;
    C.flat = h <= 480 && w > h; // điện thoại xoay ngang
    cam.updateProjectionMatrix();
  };
  /* Điện thoại xoay ngang thì khung chữ nằm bên phải, nên lúc nói chuyện cả cảnh dạt qua trái. Đang mở giấy cũng vậy */
  function lean(dt) {
    const e = Math.min(1, dt * 6);
    C.aside += ((C.flat && C.mode === 'noi' ? 0.27 : C.room.x) - C.aside) * e;
    C.lift += (C.room.y - C.lift) * e;
    if (Math.max(C.aside, C.lift) > 0.004) cam.setViewOffset(wide, high, wide * C.aside, high * C.lift, wide, high);
    else if (cam.view?.enabled) cam.clearViewOffset();
  }
  /* Đang nhìn vào chỗ nào: cảnh dựng riêng thì tùy cảnh, dưới phố là quanh bạn (p), trên cao là chỗ máy quay ngắm */
  C.centre = p => (C.mode === 'canh' && shot.centre) || (C.street > 0.5 ? p : orbit.target);
  C.go = (mode, sec = 1, o = {}) => {
    from.p.copy(cam.position);
    from.t.copy(now.t);
    from.f = cam.fov;
    k = 0;
    time = Math.max(0.001, sec);
    C.mode = mode;
    orbit.enabled = false;
    if (mode === 'noi') {
      talk = o;
      talk.side = pickSide(o, C.side);
      C.side = Math.sign(talk.side);
    }
    if (mode === 'canh') shot = o;
    if (mode === 'tren') {
      if (o.t) orbit.target.set(o.t.x, o.t.y || 0, o.t.z);
      land = o.p ? V().set(o.p.x, o.p.y, o.p.z) : null;
    }
  };
  /* Đang nhìn từ trên: trượt tới một chỗ, giữ nguyên góc nhìn */
  C.focus = (x, y, z, d) => {
    const t = V().set(x, y, z),
      off = cam.position.clone().sub(orbit.target);
    if (d) off.setLength(d);
    C.go('tren', 0.9, { t, p: t.clone().add(off) });
  };
  Object.defineProperty(C, 'moving', { get: () => k < 1 });
  C.done = () => {
    k = 1;
  };

  /* ---------- Khung nói chuyện ---------- */
  /* Chỗ đặt máy khi nhìn người đang nói: từ phía bạn nhìn tới, lệch sang một bên.
     Người đang ngồi không quay cả người lại được, nên nếu bạn ở sau lưng thì máy vòng ra chỗ thấy mặt họ */
  function place(o, side) {
    const a = o.at(),
      b = o.me;
    let t = Math.atan2(b.x - a.x, b.z - a.z);
    if (a.sit) t = a.a + clamp(wrap(t - a.a), -0.95, 0.95);
    const nx = Math.sin(t),
      nz = Math.cos(t);
    const d = 1.32 + (o.wide || 0) * 0.8 + (C.tall ? 0.75 : 0),
      y = a.y + (o.h || 0.7) + 0.13;
    const x = a.x + nx * d + nz * side,
      z = a.z + nz * d - nx * side;
    dir.set(x - a.x, y - a.y - 0.7, z - a.z);
    const m = dir.length(),
      free = clear({ x: a.x, y: a.y + 0.7, z: a.z }, dir.divideScalar(m), m) / m;
    return { a, nx, nz, x, y, z, free };
  }
  /* Thử vài góc, lấy góc thoáng nhất: không vướng tường, cột, cây, hay người đứng cạnh */
  function pickSide(o, last = 1) {
    let best = SIDES[0],
      score = -9;
    for (const s of SIDES) {
      const q = place(o, s);
      let v = q.free - Math.abs(Math.abs(s) - 0.62) * 0.35;
      if (fenced(q.a, q)) v -= 0.6;
      if (leafy(q.x, q.y, q.z)) v -= 0.6;
      for (const p of o.others || []) if (between(p, q.a, q) < 0.2) v -= 0.4;
      if (s * last > 0) v += 0.1; // ngang nhau thì giữ bên cũ, đỡ giật
      if (v > score) {
        score = v;
        best = s;
      }
    }
    return best;
  }
  function frame(o) {
    const { a, nx, nz, x, y, z, free } = place(o, o.side),
      f = Math.max(0.42, free),
      near = clamp((0.8 - f) / 0.38, 0, 1), // vướng tường phải đứng gần thì ngẩng lên khuôn mặt và mở rộng góc
      s = Math.sign(o.side),
      h = o.h || 0.7;
    to.p.set(a.x + (x - a.x) * f, y, a.z + (z - a.z) * f);
    to.t.set(a.x + nz * 0.1 * s, a.y + h - (C.tall ? 0.3 : 0.12) * (1 - near * 0.8) - (o.wide || 0) * 0.06, a.z - nx * 0.1 * s);
    to.f = 40 + near * 14;
  }

  /* ---------- Đi theo dưới phố ---------- */
  function look(I, dt) {
    // kéo chuột hoặc ngón tay để nhìn quanh
    const s = feel.drag * (C.first ? 0.85 : 1);
    if (I.dx || I.dy || I.spin) C.idle = 0;
    C.yaw -= I.dx * s + (I.spin || 0) * dt * feel.keys;
    C.pitch = clamp(C.pitch + I.dy * s * 0.8, C.first ? -1.1 : -0.32, 1.25);
    if (I.zoom) {
      C.dist = clamp(C.dist * (1 + I.zoom * 0.5), NEAR, FAR);
      if (C.first && I.zoom > 0) C.first = false;
    }
    I.dx = I.dy = I.zoom = 0;
  }
  function follow(p, dt, I, moving) {
    if (I) look(I, dt);
    C.idle += dt;
    if (moving && C.idle > 1.1 && !C.first) {
      // lâu không kéo thì máy tự vòng về sau lưng, vòng từ từ cho khỏi chóng mặt
      const d = wrap(p.a - C.yaw),
        most = feel.swing * dt;
      if (Math.abs(d) < 2.5) C.yaw += clamp(d * dt * 1.2, -most, most);
      C.pitch += (0.2 - C.pitch) * Math.min(1, dt * 0.8);
    }
    const flat = Math.cos(C.pitch),
      eye = p.y + (p.sit ? 0.52 : 0.72);
    dir.set(-Math.sin(C.yaw) * flat, Math.sin(C.pitch), -Math.cos(C.yaw) * flat); // từ bạn lùi ra máy quay
    if (C.first) {
      C.near = 0;
      to.t.set(p.x - dir.x * 2, eye - dir.y * 2, p.z - dir.z * 2);
      to.p.set(p.x - dir.x * 0.04, eye, p.z - dir.z * 0.04);
      to.f = 66;
      return;
    }
    tmp.set(p.x - Math.cos(C.yaw) * 0.16, eye + 0.06, p.z + Math.sin(C.yaw) * 0.16);
    const free = clear({ x: p.x, y: eye, z: p.z }, dir, C.dist + 0.2) - 0.14,
      want = clamp(free, 0.32, C.dist) / C.dist;
    C.near += (want - C.near) * Math.min(1, dt * (want < C.near ? 16 : 3.5)); // vướng tường thì lại gần thật nhanh
    to.t.copy(tmp).addScaledVector(dir, -0.9);
    to.t.y += 0.02;
    to.p.copy(tmp).addScaledVector(dir, C.dist * C.near);
    to.p.y = Math.max(p.y + 0.16, to.p.y);
    to.f = 56;
    duck(eye, dt);
  }
  /* Mái che hay tán cây nằm giữa bạn và máy quay thì hạ máy xuống bên dưới */
  function duck(eye, dt) {
    let under = lid(tmp, to.p);
    if (under) {
      // hạ xuống rồi thì dò lại, biết đâu bên dưới còn một mái thấp hơn
      tmp2.copy(to.p).setY(under - 0.05);
      under = Math.min(under, lid(tmp, tmp2) || under);
    }
    if (under) C.roof += (under - C.roof) * (C.low < 0.05 ? 1 : Math.min(1, dt * 10));
    C.low += ((under ? 1 : 0) - C.low) * Math.min(1, dt * (under ? 14 : 4));
    if (C.low < 0.01) return;
    const e = smooth(C.low);
    to.p.y += (Math.min(to.p.y, C.roof - 0.05) - to.p.y) * e;
    to.t.y += (Math.max(to.t.y, eye - 0.06) - to.t.y) * e;
  }

  /* ---------- Nhìn từ trên ---------- */
  /* Những vùng đã mở nằm gọn trong khung nào thì máy quay đi trong khung đó, và mở càng nhiều thì lùi ra được càng xa */
  const box = { x0: -HALF, x1: HALF, z0: -HALF, z1: HALF };
  C.far = 74;
  C.bound = list => {
    box.x0 = Math.min(...list.map(c => c.x)) - HALF;
    box.x1 = Math.max(...list.map(c => c.x)) + HALF;
    box.z0 = Math.min(...list.map(c => c.z)) - HALF;
    box.z1 = Math.max(...list.map(c => c.z)) + HALF;
    C.far = 74 + (Math.max(box.x1 - box.x0, box.z1 - box.z0) - HALF * 2) * 1.5;
    orbit.maxDistance = C.far;
  };
  C.keep = t => t.set(clamp(t.x, box.x0 + 1.5, box.x1 - 1.5), clamp(t.y, 0, 3), clamp(t.z, box.z0 + 1.5, box.z1 - 1.5));

  /* ---------- Mỗi khung hình ---------- */
  function above(dt) {
    // đã ở trên cao: để người chơi tự xoay
    const t = orbit.target;
    orbit.enabled = true;
    orbit.rotateSpeed = feel.orbit;
    orbit.update(dt);
    C.keep(t);
    now.t.copy(t);
    C.street += (0 - C.street) * Math.min(1, dt * 5);
  }
  C.step = (dt, p, I, moving) => {
    lean(dt);
    if (C.mode === 'tren') {
      if (k >= 1) {
        above(dt);
        return;
      }
      to.t.copy(orbit.target);
      if (land) to.p.copy(land);
      to.f = C.tall ? 44 : 32;
    } else if (C.mode === 'pho') follow(p, dt, I, moving);
    else if (C.mode === 'noi') frame(talk);
    else shot.at(to, dt);

    if (k < 1) {
      // đang bay tới chỗ mới
      k = Math.min(1, k + dt / time);
      const e = smooth(smooth(k));
      now.p.lerpVectors(from.p, to.p, e);
      now.t.lerpVectors(from.t, to.t, e);
      now.f = from.f + (to.f - from.f) * e;
    } else {
      const e = C.mode === 'noi' ? 1 - Math.exp(-dt * 5) : 1;
      now.p.lerp(to.p, e);
      now.t.lerp(to.t, e);
      now.f += (to.f - now.f) * e;
    }
    C.street = clamp(1 - (now.p.y - 7) / 14, 0, 1); // 1 khi ở dưới phố, 0 khi ở trên cao
    cam.position.copy(now.p);
    cam.fov = now.f;
    cam.up.copy(UP);
    cam.lookAt(now.t);
    cam.updateProjectionMatrix();
    if (C.mode === 'tren' && k >= 1) orbit.update();
  };
  return C;
}

/* Từ điểm p tới đoạn thẳng a b (nhìn từ trên xuống) còn bao xa. Ở ngoài hai đầu đoạn thì coi như rất xa */
export function between(p, a, b) {
  const dx = b.x - a.x,
    dz = b.z - a.z,
    u = ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1);
  return u < 0.08 || u > 1.05 ? 9 : Math.hypot(a.x + dx * u - p.x, a.z + dz * u - p.z);
}
