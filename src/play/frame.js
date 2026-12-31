// Đưa máy quay tới một chỗ cần xem trong lúc một tờ giấy đang mở, chừa phần màn hình bị giấy che, rồi trả máy quay về chỗ cũ.
// Dùng cho lúc chọn xây gì, thay đồ, coi nhà, đi làm.
import { feel } from '../player/feel.js';
import { clear, fenced, leafy } from '../world/solid.js';
import { clamp, turn } from '../world/util.js';

const TRY = [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1, 1.6, -1.6, 2.3, -2.3, 3.14]; // lệch đi bấy nhiêu nếu góc muốn đứng bị vướng

export function createFrame(app) {
  const F = { on: false, mirrored: false }; // mirrored: đang soi gương, xoay người được
  let back = null, // đang nhìn từ trên thì nhớ chỗ cũ để bay về
    cover = 0,
    low = false,
    now = null, // cảnh đang ngắm
    glad = 0;
  /* Tờ giấy che bên phải trên máy tính, che bên dưới trên điện thoại. part: giấy che bao nhiêu phần chiều cao */
  F.size = () => {
    if (!F.on) return;
    const small = innerWidth <= 760,
      paper = Math.min(440, innerWidth - 20) + 24;
    if (low && app.cam.flat) app.cam.room = { x: 0.33, y: 0 };
    else if (low || small) app.cam.room = { x: 0, y: cover / 2 };
    else app.cam.room = { x: Math.min(0.3, paper / 2 / innerWidth), y: 0 };
  };
  /* shot.at(to): đặt máy ở to.p, nhìn vào to.t, góc mở to.f. shot.centre: chỗ đang xem, nếu ở xa chỗ bạn đứng. bottom: máy nào giấy cũng che ở dưới */
  F.show = (shot, { sec = 1.1, part = 0.6, bottom = false } = {}) => {
    const { cam, view } = app;
    if (!F.on && view.high) back = { p: cam.cam.position.clone(), t: cam.orbit.target.clone() };
    F.on = true;
    app.posing = true;
    cover = part;
    low = bottom;
    now = shot;
    F.size();
    cam.go('canh', sec, shot);
  };
  /*
   * Đứng cách p một quãng far mà nhìn vào p, p đi đâu thì máy theo tới đó. turn: hướng muốn đứng.
   * Hướng đó vướng tường, vướng cây thì nhích qua chỗ thoáng nhất. high: máy cao bao nhiêu, look: nhìn vào chỗ cao bao nhiêu
   */
  F.around = (p, { turn = p.a + 0.7, far = 2.6, high = 1.05, look = 0.46, wide = 36 } = {}) => {
    const reach = far * (app.cam.tall ? 1.28 : 1),
      spot = a => ({ x: p.x + Math.sin(a) * reach, y: p.y + high, z: p.z + Math.cos(a) * reach });
    /* Nhìn từ hướng a thì thoáng bao nhiêu phần, 1 là không vướng gì */
    const free = a => {
      const q = spot(a),
        eye = { x: p.x, y: p.y + 0.6, z: p.z },
        d = Math.hypot(q.x - eye.x, q.y - eye.y, q.z - eye.z);
      return clear(eye, { x: (q.x - eye.x) / d, y: (q.y - eye.y) / d, z: (q.z - eye.z) / d }, d) / d;
    };
    let best = turn,
      room = 1,
      score = -9;
    for (const off of TRY) {
      const a = turn + off,
        q = spot(a),
        v = free(a) - Math.abs(off) * 0.12 - (leafy(q.x, q.y, q.z) ? 0.5 : 0) - (fenced(p, q) ? 0.3 : 0);
      if (v > score) [best, score] = [a, v];
    }
    room = free(best);
    const shot = {
      centre: p,
      turn: best,
      near: 1, // kéo lại gần hay lùi ra
      at(to, dt = 0) {
        room += (free(shot.turn) - room) * Math.min(1, dt * 8);
        const d = reach * shot.near * Math.max(0.5, room - 0.04);
        to.p.set(p.x + Math.sin(shot.turn) * d, p.y + high, p.z + Math.cos(shot.turn) * d);
        to.t.set(p.x, p.y + look, p.z);
        to.f = wide;
      },
    };
    return shot;
  };
  /* Soi gương: nhìn thẳng vào mặt bạn, kéo thì xoay người. Đang ngồi hay đang làm gì dở thì đứng dậy, đang ôm đồ thì để tạm xuống */
  F.mirror = () => {
    if (F.mirrored) return;
    const { walker, join, input } = app,
      { p } = walker;
    if (join.on) join.stop();
    walker.halt();
    walker.stand();
    walker.hold(null);
    const shot = F.around(p, { turn: p.a, far: app.cam.tall ? 3.6 : 2.35, high: 0.74, look: 0.41, wide: 34 }); // màn hình đứng thì lùi ra cho thấy cả người
    F.show(shot, { sec: 0.9, part: 0.55 });
    F.mirrored = input.still = true;
    p.look = null;
  };
  F.hint = () => (innerWidth <= 760 ? 'Kéo phía trên để xoay người' : 'Kéo bên trái để xoay người');
  /* Vui một chút vì có đồ mới */
  F.cheer = () => {
    glad = 1.1;
    app.walker.p.act = 'vui';
  };
  F.step = (dt, I) => {
    if (glad > 0 && (glad -= dt) <= 0 && app.walker.p.act === 'vui') app.walker.p.act = 'dung';
    if (!F.mirrored) return;
    const { p } = app.walker;
    if (now.face === undefined) now.face = now.turn; // quay mặt về phía máy, rồi đứng yên cho người ta xoay
    p.a = turn(p.a, now.face, Math.min(1, dt * 7));
    p.dry = true; // soi gương thì khỏi che ô
    now.turn -= I.dx * feel.drag * 1.3 + I.spin * feel.keys * dt;
    now.near = clamp(now.near * (1 + (I.zoom - I.near * dt * 1.5) * 0.4), 0.5, 1.25);
  };
  F.back = (sec = 0.9) => {
    if (!F.on) return;
    F.on = app.posing = false;
    if (F.mirrored) {
      F.mirrored = app.input.still = app.walker.p.dry = false;
      app.errands.sync(); // ôm lại món đang chở
    }
    app.cam.room = { x: 0, y: 0 };
    if (back && app.view.high) app.cam.go('tren', sec, back);
    else app.cam.go('pho', sec);
    back = null;
  };
  return F;
}
