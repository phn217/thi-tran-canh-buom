// Thời gian: đồng hồ trôi khi bạn đi lại, sang giờ, nghỉ ngơi, và đêm về nhà bà Sáu ngủ tới sáng.
import { WAKE, SLEEP } from '../game.js';
import { regionAt } from '../world/area.js';
import { houseOf, local } from '../world/map.js';
import { DAYS } from '../../data/ending.js';

export const PACE = 22; // số giây thật cho một giờ ở thị trấn
const BIG = 44; // chuyện nặng từ mức này mới hiện mẩu tin

export function createClock(app) {
  const T = { sleeping: false };
  let fond = {}; // sáng nay mỗi người quý bạn tới đâu

  /* Giờ trôi nhanh hơn khi đang ngồi, hoặc khi nhìn từ trên và đã chọn tua */
  Object.defineProperty(T, 'speed', {
    get: () => (app.view.high && app.mode !== 'mo-dau' ? app.view.speed : app.walker.seat ? 3 : 1),
  });
  T.mark = () => {
    fond = Object.fromEntries(Object.entries(app.game.S.me?.rel || {}).map(([i, m]) => [i, m.a]));
  };
  /* Chỗ bạn đứng khi vừa bước ra khỏi cửa: nhà của bạn, hay nhà bà Sáu thì nhìn dọc con đường ra ngã tư */
  T.home = (id = app.property.home()) => (id ? app.property.door(id) : { ...local(houseOf('h1'), 0.55, 1), a: 0.3 });

  function goHome(id) {
    const at = T.home(id);
    app.town.regions.build(regionAt(at.x, at.z));
    app.walker.place(at.x, at.z, at.a);
    app.cam.yaw = at.a;
  }

  /* Ghi lại những chuyện có, hoặc không còn nữa, vì bạn */
  function echo(day, h, quiet) {
    const G = app.game;
    G.compare(day, h)
      .slice(0, 2)
      .forEach((x, k) => {
        const o = { day, h, side: x.side, text: G.text(x), id: x.e.id };
        G.echo.push(o);
        if (quiet || k || x.w < BIG) return;
        const text = x.side === 'a' ? 'Nếu bạn không tới: ' + o.text : 'Vì có bạn: ' + o.text;
        app.hud.toast({ icon: 'nhom', kind: 'vi', sec: 7, text, onclick: () => app.why(o.id, x.side === 'a' ? G.A : G.B) });
      });
  }

  /* Lúc bạn đang đọc thì tranh thủ chạy trước thị trấn không có bạn, để màn kết khỏi phải chờ. Thị trấn đó không bao giờ đổi */
  let idle = 0;
  function prepare(dt) {
    const { A, day } = app.game;
    idle = app.mode === 'choi' && app.busy() ? idle + dt : 0;
    if (idle < 1.5 || A.ready > day + DAYS) return;
    idle = 0;
    A.ensure(A.ready + 1);
  }

  /* Mỗi khung hình: đồng hồ nhích lên, trừ lúc đang nói chuyện hay mở sổ */
  T.step = dt => {
    const G = app.game;
    prepare(dt);
    if (T.sleeping || app.mode === 'ket' || app.busy()) return;
    if (app.mode === 'choi' && G.h >= SLEEP) {
      T.night();
      return;
    }
    const next = G.hour + (dt * T.speed) / PACE;
    if (Math.floor(next) > G.h) T.hour();
    else G.hour = next;
  };
  T.hour = (quiet = false) => {
    const G = app.game;
    G.next();
    if (app.mode === 'choi') echo(G.day, G.h, quiet);
    app.crowd.go(G.S);
    app.refresh();
    if (app.mode !== 'choi') return;
    app.story.hour();
    app.save();
    if (G.h === SLEEP - 1 && !quiet)
      app.hud.toast({
        icon: 'ngu',
        text: app.property.home()
          ? 'Chín giờ tối rồi. Mười giờ là bạn về nhà ngủ.'
          : 'Chín giờ tối rồi. Mười giờ bà Sáu khóa cửa.',
        sec: 6,
      });
  };
  /* Nghỉ trong nhà tới giờ h, 24 là ngủ tới sáng mai. id: nhà của bạn, để trống là nhà bà Sáu. Ngủ ở đâu thì từ đó về sau tối về đó */
  T.rest = async (h, id = '') => {
    const G = app.game;
    await app.fade(true, h < 24 ? `${h} giờ` : '');
    while (G.h < Math.min(h, SLEEP)) T.hour(true);
    if (h >= 24) {
      app.property.move(id);
      await T.night();
      return;
    }
    app.crowd.snap(G.S);
    goHome(id);
    await app.fade(false);
  };
  /* Một việc tốn bấy nhiêu phút. Từ một tiếng trở lên thì tối màn rồi sáng lại, dark là việc làm trong lúc màn đang tối */
  T.pass = async (min, dark) => {
    const G = app.game,
      long = min >= 60;
    if (long) await app.fade(true, min >= 120 ? 'Hai tiếng sau' : 'Một tiếng sau');
    dark?.();
    for (let left = min / 60; left > 0 && G.hour < 23.9; ) {
      const room = Math.floor(G.hour) + 1 - G.hour;
      if (left < room) {
        G.hour += left;
        break;
      }
      left -= room;
      T.hour(long);
    }
    if (long) {
      app.crowd.snap(G.S);
      await app.fade(false);
    }
  };
  T.night = async () => {
    const G = app.game,
      today = G.day;
    T.sleeping = true;
    app.walker.halt();
    app.walker.locked = true;
    await app.fade(true);
    await app.day.night(fond);
    app.sound.play('ngu');
    G.B.ensure(today + 2);
    for (let h = SLEEP + 1; h < 24; h++) echo(today, h, true);
    for (let h = 0; h <= WAKE; h++) echo(today + 1, h, true);
    G.jump(today + 1, WAKE);
    app.story.clear();
    app.crowd.snap(G.S);
    app.refresh();
    goHome();
    app.story.hour();
    T.mark();
    app.walker.locked = false;
    T.sleeping = false;
    app.save();
    await app.fade(false);
    app.day.morning();
    app.lots.morning();
    app.errands.morning();
    app.property.morning();
  };
  return T;
}
