// Hai cách nhìn: từ trên cao xoay tròn 360 độ, và đi dưới phố (sau lưng hoặc bằng mắt mình).
import { $, $$, show, icon } from '../ui/dom.js';
import { inOldTown } from '../world/area.js';
import { clamp } from '../world/util.js';
import { feel } from '../player/feel.js';

const SPEEDS = [
  [1, 'Giờ trôi thường'],
  [5, 'Giờ trôi nhanh'],
  [0, 'Giờ đứng yên'],
];

export function createView(app) {
  const bar = $('#tren'),
    C = app.cam,
    V = { high: true };
  let hold = '',
    left = 0,
    zoom = 0,
    pace = 0,
    auto = false;
  Object.defineProperty(V, 'auto', {
    get: () => auto,
    set: on => {
      auto = on;
      label();
    },
  });
  for (const b of $$('button', bar)) b.insertAdjacentHTML('afterbegin', icon(b.dataset.lam, 22));

  /* ---------- Đổi cách nhìn ---------- */
  V.up = (sec = 1.6, wide = false) => {
    const p = app.walker.p,
      k = wide ? 0 : inOldTown(p.x, p.z) ? 0.6 : 0.92, // ở Phố Cũ thì nhìn vào giữa thị trấn, ở vùng khác thì nhìn chỗ đang đứng
      t = { x: p.x * k, y: 0, z: p.z * k },
      a = wide ? -2.5 : C.yaw,
      d = C.tall ? 58 : 42;
    V.high = true;
    app.input.walk = false;
    app.input.clear();
    app.walker.halt();
    C.go('tren', sec, { t, p: { x: t.x - Math.sin(a) * d * 0.74, y: d * 0.6, z: t.z - Math.cos(a) * d * 0.74 } });
    document.body.classList.add('tren-cao');
    show(bar, app.mode !== 'mo-dau');
    pace = 0;
    label();
  };
  V.down = (sec = 1.5) => {
    if (!V.high) return;
    if (app.mode === 'ngam') {
      app.flow.form();
      return;
    }
    V.high = V.auto = false;
    app.input.walk = true;
    app.input.clear();
    C.yaw = app.walker.p.a;
    C.pitch = 0.2;
    C.go('pho', sec);
    document.body.classList.remove('tren-cao');
    show(bar, false);
  };
  V.toggle = () => {
    if (V.high) V.down();
    else V.up();
  };
  /* Nhìn bằng mắt mình, hoặc lùi ra sau lưng */
  V.eye = () => {
    if (V.high) return;
    C.first = !C.first;
    if (!C.first) C.dist = 2.6;
    document.body.classList.toggle('mat-minh', C.first);
  };
  Object.defineProperty(V, 'speed', { get: () => SPEEDS[pace][0] });

  /* ---------- Các nút trên thanh ---------- */
  const spin = { trai: -1, phai: 1 },
    move = { cong: -1, tru: 1 };
  function label() {
    $('[data-lam=gio] span', bar).textContent = SPEEDS[pace][1];
    $('[data-lam=xoay]', bar).setAttribute('aria-pressed', String(V.auto));
    $('[data-lam=xuong] span', bar).textContent = 'Xuống phố';
  }
  const press = k => {
    if (spin[k]) left = spin[k] * 0.4;
    if (move[k]) zoom = move[k] * 0.22;
  };
  bar.addEventListener('pointerdown', e => {
    const k = e.target.closest('button')?.dataset.lam;
    if (spin[k] || move[k]) {
      hold = k;
      press(k);
    }
  });
  for (const n of ['pointerup', 'pointercancel', 'blur'])
    addEventListener(n, () => {
      hold = '';
    });
  bar.addEventListener('click', e => {
    const b = e.target.closest('button'),
      k = b?.dataset.lam;
    if (!k) return;
    if (!e.detail) press(k);
    else b.blur(); // bấm bằng bàn phím thì xoay từng nấc
    if (k === 'xoay') V.auto = !V.auto;
    if (k === 'gio') pace = (pace + 1) % SPEEDS.length;
    if (k === 'xuong') V.down();
    label();
  });

  /* ---------- Mỗi khung hình ---------- */
  V.step = (dt, I) => {
    if (!V.high || C.mode !== 'tren' || C.moving) return;
    const O = C.orbit,
      cam = C.cam,
      off = cam.position.clone().sub(O.target);
    const turn = (spin[hold] || 0) + I.spin,
      rate = feel.step;
    let a = turn * rate * dt;
    if (!turn && left) {
      const s = Math.sign(left) * Math.min(Math.abs(left), rate * 1.4 * dt);
      a = s;
      left -= s;
    }
    if (a) {
      off.applyAxisAngle(cam.up, a);
      left = turn ? 0 : left;
    }
    const z = (move[hold] || 0) - I.near;
    let k = z * dt * 1.3;
    if (!z && zoom) {
      const s = Math.sign(zoom) * Math.min(Math.abs(zoom), dt * 1.2);
      k = s;
      zoom -= s;
    }
    if (k) off.setLength(clamp(off.length() * Math.exp(k), O.minDistance, O.maxDistance));
    if ((I.x || I.y) && app.mode !== 'mo-dau') {
      // phím đi thì trượt cả khung nhìn
      const L = Math.hypot(off.x, off.z) || 1,
        fx = -off.x / L,
        fz = -off.z / L,
        s = off.length() * 0.55 * dt;
      O.target.x += (fx * I.y - fz * I.x) * s;
      O.target.z += (fz * I.y + fx * I.x) * s;
      C.keep(O.target);
    }
    cam.position.copy(O.target).add(off);
    O.autoRotate = V.auto;
    O.autoRotateSpeed = 0.55;
  };
  return V;
}
