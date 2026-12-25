// Hòa nhịp: đứng vào làm cùng mọi người. Danh sách việc nằm ở data/join.js.
import { JOIN } from '../../data/join.js';
import { R } from '../sim/rng.js';

export function createJoin(app) {
  const J = { on: null };
  let since = 0,
    seat = null;

  /* Chỗ đang đứng làm được việc gì */
  J.near = p => JOIN.find(j => app.game.h >= j.gio[0] && app.game.h < j.gio[1] && j.trong(p));
  J.start = j => {
    J.on = j;
    since = app.game.day * 24 + app.game.hour;
    seat = j.cho(app.walker.p);
    app.walker.sit(seat);
  };
  J.stop = () => {
    const j = J.on,
      G = app.game,
      spent = G.day * 24 + G.hour - since;
    J.on = null;
    if (app.walker.seat === seat) app.walker.stand();
    if (!j || spent < 0.5) return;
    const p = app.walker.p,
      near = app.crowd
        .near(p.x, p.z, 3.2)
        .slice(0, 4)
        .map(([i]) => i);
    const got = j.xong({ gan: near, gio: spent, r: R(G.seed, G.day, G.h, j.id) });
    G.act({ s: 'cung', txt: got.txt, fx: got.fx, ten: j.cau, tag: 'lam', w: 8 });
    app.hud.result({ fx: got.fx });
    app.hud.toast({ icon: 'tay', text: got.txt });
  };
  /* Bấm phím đi chỗ khác, hoặc hết giờ, thì thôi */
  J.step = () => {
    if (J.on && (app.walker.seat !== seat || (app.game.h >= J.on.gio[1] && !app.busy()))) J.stop();
  };
  return J;
}
