// Đi nhanh giữa những vùng đã tìm ra: nhờ Lượm chở, xuống Xóm Chài thì đi đò của chú Sáu. Có xe riêng thì tự chạy, khỏi tốn tiền.
import { REGION } from '../../data/regions.js';
import { place, regionAt } from '../world/area.js';
import { collide } from '../world/solid.js';
import { tien } from '../sim/text.js';

const FARE = 10, // nghìn đồng
  MINUTES = 10;

export function createTravel(app) {
  const T = {};
  const own = () => app.walker.bike;
  T.price = () => (own() ? 'đi xe của bạn' : app.game.money < FARE ? 'khỏi trả tiền' : tien(FARE));
  const word = k => {
    const { di, ten } = REGION[k];
    return own() ? di.replace(/^.* chở bạn/, 'Bạn chạy xe').replace(' bằng đò', '') : di || ten;
  };
  /* then: làm gì khi tới nơi */
  T.go = async (k, then) => {
    const { game: G, walker, cam } = app,
      [u, v, a] = REGION[k].toi,
      at = place(k, u, v);
    app.panel.close();
    if (app.view.high) app.view.down(0);
    walker.halt();
    walker.stand();
    await app.fade(true, word(k));
    if (!own() && G.money >= FARE) G.act({ s: 'xe', fx: [['tien', 'bạn', -FARE]], txt: word(k) + '.', w: 3, quiet: true });
    app.town.regions.build(k);
    walker.place(at.x, at.z, a);
    cam.yaw = a;
    cam.first = false;
    await app.clock.pass(MINUTES);
    app.crowd.go(app.game.S);
    app.save();
    await app.fade(false);
    then?.();
  };
  /* Đi tới một chỗ trong vùng k: cùng vùng thì đi bộ, khác vùng thì đi xe tới đó rồi đi bộ tiếp. Vùng chưa tới thì phải đi bộ */
  app.goPlace = (k, at) => {
    const { p } = app.walker,
      walk = () => app.walker.goTo(collide({ x: at.x, z: at.z }, 0.16));
    app.panel.close();
    if (k !== regionAt(p.x, p.z) && app.explore.known.has(k)) {
      T.go(k, walk);
      return;
    }
    app.view.down();
    walk();
  };
  return T;
}
