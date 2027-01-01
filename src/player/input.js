// Bàn phím, chuột và ngón tay. Khi đi dưới phố bằng màn hình cảm ứng: nửa trái là cần đi, nửa phải là xoay nhìn.
const HOLD = {
  // phím giữ
  KeyW: 'up',
  ArrowUp: 'up',
  KeyS: 'down',
  ArrowDown: 'down',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
  ShiftLeft: 'run',
  ShiftRight: 'run',
  KeyQ: 'turnL',
  KeyR: 'turnR',
  Equal: 'near',
  NumpadAdd: 'near',
  Minus: 'far',
  NumpadSubtract: 'far',
};
const PRESS = {
  // phím bấm một lần
  KeyE: 'act',
  Enter: 'act',
  Space: 'act',
  KeyV: 'view',
  KeyF: 'eye',
  KeyM: 'map',
  KeyN: 'book',
  KeyB: 'purse',
  KeyT: 'dress',
  KeyL: 'mute',
  Escape: 'esc',
};
for (let k = 1; k < 10; k++) PRESS['Digit' + k] = PRESS['Numpad' + k] = 'c' + k;

export const isTouch = matchMedia('(pointer: coarse)').matches || new URLSearchParams(location.search).has('touch');
const STICK = 54; // bán kính cần đi, tính bằng điểm ảnh

export function createInput(el, stick) {
  const down = new Set(),
    on = {},
    fingers = new Map();
  const I = {
    x: 0,
    y: 0,
    run: false,
    spin: 0,
    near: 0,
    dx: 0,
    dy: 0,
    zoom: 0,
    enabled: false,
    walk: false,
    still: false,
    busy: () => false,
  };
  // walk: đang đi dưới phố. still: đang soi gương, kéo chỗ nào cũng là xoay người
  let joy = null,
    pinch = 0,
    pair = false; // hai ngón vừa đặt xuống cùng lúc, chưa biết là chụm hay là vừa đi vừa nhìn
  I.on = (name, fn) => {
    on[name] = fn;
    return I;
  }; // 'key' nhận tên phím, 'tap' nhận chỗ vừa chạm và chạm bao lâu, 'hover' nhận chỗ chuột đang chỉ

  /* ---------- Bàn phím ---------- */
  const typing = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'range';
  addEventListener('keydown', e => {
    if (typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;
    const held = HOLD[e.code],
      press = PRESS[e.code];
    if (held) {
      down.add(held);
      if (I.enabled && e.code.startsWith('Arrow')) e.preventDefault();
    }
    if (!press || e.repeat) return;
    /* Enter và phím cách trên một nút đang chọn thì để nút đó tự xử lý */
    if (press === 'act' && e.code !== 'KeyE' && !I.busy() && e.target.closest?.('button, a, summary, label')) return;
    if (on.key?.(press) !== false && press === 'act') e.preventDefault();
  });
  addEventListener('keyup', e => {
    if (HOLD[e.code]) down.delete(HOLD[e.code]);
  });
  addEventListener('blur', () => {
    down.clear();
    fingers.clear();
    joy = null;
    stick.hide();
  });

  /* ---------- Chuột và ngón tay ---------- */
  el.addEventListener('pointerdown', e => {
    if (!I.enabled) return;
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      /* con trỏ giả khi chạy thử */
    }
    const o = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), far: 0 };
    const touch = e.pointerType === 'touch' || isTouch;
    if (I.walk && !I.still && touch && !joy && e.clientX < innerWidth * 0.45 && e.clientY > innerHeight * 0.3) joy = o;
    fingers.set(e.pointerId, o);
    pinch = 0;
    pair = !!joy && fingers.size === 2 && [...fingers.values()].every(q => o.t - q.t < 250);
  });
  /* Hai ngón chạy ngược chiều nhau, dọc theo đường nối giữa chúng, thì là đang chụm */
  function pinching() {
    const [a, b] = fingers.values(),
      ux = b.sx - a.sx,
      uy = b.sy - a.sy,
      along = q => ((q.x - q.sx) * ux + (q.y - q.sy) * uy) / (Math.hypot(ux, uy) || 1),
      p = along(a),
      k = along(b);
    return p * k < 0 && [p, k].every(v => Math.abs(v) > 5) && Math.abs(p) > a.far * 0.7 && Math.abs(k) > b.far * 0.7;
  }
  el.addEventListener('pointermove', e => {
    const o = fingers.get(e.pointerId);
    if (!o || !I.enabled) return;
    const dx = e.clientX - o.x,
      dy = e.clientY - o.y;
    o.x = e.clientX;
    o.y = e.clientY;
    o.far = Math.max(o.far, Math.hypot(o.x - o.sx, o.y - o.sy));
    if (!I.walk && !I.still) return; // nhìn từ trên thì máy quay tự lo phần kéo
    if (pair && pinching()) {
      joy = null;
      stick.hide();
      pair = false;
    }
    if (o.far > 40) pair = false;
    if (o === joy) {
      if (o.far < (pair ? 16 : 8)) return;
      const vx = o.x - o.sx,
        vy = o.y - o.sy,
        d = Math.hypot(vx, vy) || 1,
        k = Math.min(1, d / STICK);
      stick.show(o.sx, o.sy, (vx / d) * k * STICK, (vy / d) * k * STICK);
      o.jx = (vx / d) * k;
      o.jy = (-vy / d) * k;
      return;
    }
    const look = [...fingers.values()].filter(q => q !== joy);
    if (look.length > 1) {
      const d = Math.hypot(look[0].x - look[1].x, look[0].y - look[1].y);
      if (pinch) I.zoom += (pinch - d) * 0.012;
      pinch = d;
      for (const q of look) q.far = 99;
      return;
    }
    if (o.far > 5) {
      I.dx += dx;
      I.dy += dy;
    }
  });
  const up = e => {
    const o = fingers.get(e.pointerId);
    if (!o) return;
    fingers.delete(e.pointerId);
    if (o === joy) {
      joy = null;
      stick.hide();
    }
    pinch = 0;
    pair = false;
    if (e.type === 'pointerup' && I.enabled && o.far < 9) on.tap?.(o.x, o.y, performance.now() - o.t);
  };
  /* Chuột đi ngang một dấu chỉ đường thì dấu sáng viền lên */
  el.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse' && !e.buttons) on.hover?.(e.clientX, e.clientY);
  });
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  el.addEventListener(
    'wheel',
    e => {
      if (I.enabled) {
        e.preventDefault();
        if (I.walk || I.still) I.zoom += Math.sign(e.deltaY) * 0.28;
      }
    },
    { passive: false },
  );
  el.addEventListener('contextmenu', e => e.preventDefault());

  /* ---------- Đọc mỗi khung hình ---------- */
  const both = (a, b) => (down.has(a) ? 1 : 0) - (down.has(b) ? 1 : 0);
  I.read = () => {
    let x = both('right', 'left'),
      y = both('up', 'down'),
      run = down.has('run');
    if (joy?.jx !== undefined) {
      x = joy.jx;
      y = joy.jy;
      run = Math.hypot(x, y) > 0.96;
    }
    const d = Math.max(1, Math.hypot(x, y));
    return Object.assign(I, { x: x / d, y: y / d, run, spin: both('turnR', 'turnL'), near: both('near', 'far') });
  };
  I.clear = () => {
    down.clear();
    joy = null;
    stick.hide();
    I.dx = I.dy = I.zoom = 0;
  };
  return I;
}
