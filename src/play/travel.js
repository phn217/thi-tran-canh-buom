// Đi nhanh giữa những vùng đã tìm ra: nhờ Lượm chở, xuống Xóm Chài thì đi đò của chú Sáu. Có xe riêng thì tự chạy, khỏi tốn tiền.
import { REGION } from '../../data/regions.js';
import { place } from '../world/area.js';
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
  return T;
}
