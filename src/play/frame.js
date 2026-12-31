// Đưa máy quay tới một chỗ cần xem trong lúc một tờ giấy đang mở, chừa phần màn hình bị giấy che, rồi trả máy quay về chỗ cũ.
// Dùng cho lúc chọn xây gì, thay đồ, coi nhà, đi làm.
import { clear, fenced, leafy } from '../world/solid.js';

const TRY = [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1, 1.6, -1.6, 2.3, -2.3, 3.14]; // lệch đi bấy nhiêu nếu góc muốn đứng bị vướng

export function createFrame(app) {
  const F = { on: false };
  let back = null, // đang nhìn từ trên thì nhớ chỗ cũ để bay về
    cover = 0,
    low = false;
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
    F.size();
    cam.go('canh', sec, shot);
  };
  /*
   * Đứng cách p một quãng far mà nhìn vào p, p đi đâu thì máy theo tới đó. turn: hướng muốn đứng.
   * Hướng đó vướng tường, vướng cây thì nhích qua chỗ thoáng nhất. high: máy cao bao nhiêu, look: nhìn vào chỗ cao bao nhiêu
   */
  F.around = (p, { turn = p.a + 0.7, far = 2.6, high = 1.05, look = 0.46, wide = 36 } = {}) => {
    const reach = far * (app.cam.tall ? 1.28 : 1),
      eye = { x: p.x, y: p.y + 0.6, z: p.z };
    let best = turn,
      room = 1,
      score = -9;
    for (const off of TRY) {
      const a = turn + off,
        q = { x: p.x + Math.sin(a) * reach, y: p.y + high, z: p.z + Math.cos(a) * reach },
        d = Math.hypot(q.x - eye.x, q.y - eye.y, q.z - eye.z),
        free = clear(eye, { x: (q.x - eye.x) / d, y: (q.y - eye.y) / d, z: (q.z - eye.z) / d }, d) / d,
        v = free - Math.abs(off) * 0.12 - (leafy(q.x, q.y, q.z) ? 0.5 : 0) - (fenced(p, q) ? 0.3 : 0);
      if (v > score) [best, room, score] = [a, free, v];
    }
    const shot = {
      centre: p,
      turn: best,
      at(to) {
        const d = reach * Math.max(0.5, room - 0.04);
        to.p.set(p.x + Math.sin(shot.turn) * d, p.y + high, p.z + Math.cos(shot.turn) * d);
        to.t.set(p.x, p.y + look, p.z);
        to.f = wide;
      },
    };
    return shot;
  };
  F.back = (sec = 0.9) => {
    if (!F.on) return;
    F.on = app.posing = false;
    app.cam.room = { x: 0, y: 0 };
    if (back && app.view.high) app.cam.go('tren', sec, back);
    else app.cam.go('pho', sec);
    back = null;
  };
  return F;
}
