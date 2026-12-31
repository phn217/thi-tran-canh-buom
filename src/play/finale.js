// Màn kết, phần hình: xe rời bến, ba mươi ngày trôi nhanh, rồi hai thị trấn đặt cạnh nhau trên một khung nhìn.
// Dựng người và đặt máy quay ở staging.js. Phần chữ và nút bấm ở src/ui/ending.js.
import * as THREE from 'three';
import { DAYS } from '../../data/ending.js';
import { People } from '../world/people.js';
import { Crowd } from '../world/crowd.js';
import { ME, smooth } from '../world/util.js';
import { news } from '../sim/text.js';
import { settle as withNewcomers } from '../sim/settle.js';
import { calm } from '../ui/dom.js';
import { createStaging } from './staging.js';
import { lookOf } from './shops.js';

const HOUR = 8; // so hai thị trấn vào tám giờ sáng, lúc phố đông nhất
const PAGE = 0.36; // mỗi ngày lật trong bao nhiêu giây
const HEAD = 46; // chuyện nặng từ mức này mới hiện lên lúc lịch lật
const FLY = 1.5; // bay từ chỗ này qua chỗ khác mất mấy giây

export function createFinale(app) {
  /*
   * two    đang tự vẽ, một hoặc hai thị trấn
   * cut    vạch chia ở đâu, 0 là chỉ thấy bên có bạn
   * apart  0 là hai nửa ghép thành một hình liền, 1 là mỗi nửa thấy trọn chỗ của mình
   */
  const F = { S: null, hour: HOUR, two: false, cut: 0, apart: 0, wide: 1, tall: 1, dt: 0, left: null },
    stage = createStaging(app);
  const waits = [],
    looks = {};
  let other = null,
    slide = null,
    move = null,
    hurry = false,
    spots = null;
  /* Chờ tới khi test() đúng, thử lại mỗi khung hình */
  const until = test => new Promise(done => waits.push({ test, done }));

  /* ---------- Xe rời bến: nhìn qua cửa kính sau, thị trấn nhỏ dần ---------- */
  F.depart = async () => {
    const G = app.game,
      { cam } = app;
    F.left = { day: G.day, hour: G.hour };
    F.S = G.S;
    F.hour = G.hour;
    hurry = calm.matches;
    if (hurry) {
      app.flow.driveOff(true);
      return;
    }
    stage.farewell();
    const bus = app.flow.driveOff();
    cam.go('canh', 0.01, {
      at: to => {
        const { x, z } = bus.position;
        to.p.set(x - 1.75, 1.5, z - 0.25);
        to.t.set(x - 8, 0.5, z + 1.15);
        to.f = cam.tall ? 60 : 46;
      },
    });
    await until(() => hurry || bus.position.x > 19);
  };

  /* ---------- Ba mươi ngày trôi ---------- */
  /* onday(ngày thứ mấy, chuyện đáng kể trong ngày hoặc null) */
  F.pass = async onday => {
    const { game: G, crowd, town } = app,
      { A, B } = G,
      last = F.left.day + DAYS;
    let shown = -9,
      dark = false;
    stage.release();
    if (!hurry) app.view.up(2.4, true);
    app.view.auto = true;
    for (let n = 1; n <= DAYS; n++) {
      if (hurry && !dark) {
        dark = true;
        await app.fade(true, 'Ba mươi ngày sau');
      }
      const d = F.left.day + n,
        S = morning(B, d);
      if (A.ready <= last) A.ensure(Math.min(last + 1, A.ready + 2));
      if (hurry) {
        await until(() => true);
        continue;
      }
      F.S = S;
      F.hour = HOUR;
      crowd.snap(S);
      town.apply(lookOf(S, B, d, HOUR, true));
      const e = B.events(d)
          .filter(e => e.w >= HEAD && e.t !== 'ban')
          .sort((x, y) => y.w - x.w)[0],
        tell = !!e && (n - shown > 2 || e.w > 75);
      if (tell) shown = n;
      onday(n, tell ? news(B, e).h : null);
      let t = 0;
      await until(() => hurry || (t += F.dt) > (tell ? PAGE * 2.6 : PAGE));
    }
    G.jump(last, HOUR);
    F.S = G.S;
    F.hour = HOUR;
    looks.a = lookOf(G.SA, A, last, HOUR, true);
    looks.b = lookOf(G.S, B, last, HOUR, true);
    twin();
    settle();
    if (dark) app.view.up(0, true);
    app.view.auto = F.two = true;
    if (dark) app.fade(false);
  };
  F.hurry = () => {
    hurry = true;
  };
  /* Thị trấn lúc tám giờ sáng ngày d. Vừa chạy hết ngày đó vừa chép lại, khỏi phải chạy hai lần */
  function morning(tl, d) {
    let copy = '';
    tl.ensure(d + 1, S => {
      if (S.day === d && S.hour === HOUR + 1) copy = JSON.stringify(S);
    });
    return withNewcomers(copy ? JSON.parse(copy) : tl.world(d, HOUR + 1));
  }
  /* Một trăm người thứ hai, sống ở thị trấn không có bạn */
  function twin() {
    if (other) return;
    other = new Crowd(new People(app.town.scene, { ...app.people.looks[ME] }));
    other.pace = app.crowd.pace;
  }
  function settle() {
    stage.release();
    app.crowd.snap(app.game.S);
    other.snap(app.game.SA);
  }

  /* ---------- Vẽ hai thị trấn vào hai nửa khung nhìn ---------- */
  const eye = new THREE.PerspectiveCamera(),
    from = { p: new THREE.Vector3(), q: new THREE.Quaternion(), t: 1 },
    turn = new THREE.Quaternion(),
    UP = new THREE.Vector3(0, 1, 0);
  /* Ống kính của bên không có bạn. Hai bên nhìn hai chỗ khác nhau thì nó đứng y như ống kính kia, nhưng ở chỗ của nó */
  function lens() {
    const { cam } = app.cam;
    eye.copy(cam, false);
    if (spots && spots.a !== spots.b) {
      const { a, b } = spots,
        th = a.a - b.a,
        c = Math.cos(th),
        s = Math.sin(th),
        dx = cam.position.x - b.x,
        dz = cam.position.z - b.z;
      eye.position.set(a.x + dx * c + dz * s, cam.position.y, a.z - dx * s + dz * c);
      eye.quaternion.premultiply(turn.setFromAxisAngle(UP, th));
    }
    if (from.t < 1) {
      // đang bay từ chỗ cũ sang
      const u = smooth(smooth(from.t));
      eye.position.lerp(from.p, 1 - u);
      eye.quaternion.slerp(from.q, 1 - u);
    }
    eye.updateMatrixWorld();
  }
  function side(k) {
    app.people.g.visible = k === 'b';
    other.P.g.visible = k === 'a';
    app.town.swap(looks[k], k === 'b');
    app.town.regions.bare(k === 'a');
  }
  F.draw = (R, wide, tall) => {
    const { scene } = app.town,
      w = Math.round(F.wide),
      h = Math.round(F.tall),
      y = tall - h,
      x = Math.round(w * F.cut);
    R.setScissorTest(true);
    if (x > 0) {
      side('a');
      R.setViewport(((x - w) / 2) * F.apart, y, w, h);
      R.setScissor(0, y, x, h);
      R.render(scene, eye);
    }
    if (x < w) {
      side('b');
      R.setViewport((x / 2) * F.apart, y, w, h);
      R.setScissor(x, y, w - x, h);
      R.render(scene, app.cam.cam);
    }
    R.setScissorTest(false);
    R.setViewport(0, 0, wide, tall);
  };
  /* Chừa chỗ cho tờ giấy: khung nhìn co lại còn w nhân h, trong sec giây */
  F.room = (w, h, sec = 0.7) => {
    slide = { from: [F.wide, F.tall], to: [w, h], t: 0, sec: calm.matches ? 0 : sec };
  };
  /* Đưa vạch chia tới chỗ to. Không có sec thì tới ngay */
  F.sweep = (to, sec = 0) => {
    move = { from: F.cut, to, t: 0, sec: calm.matches ? 0 : sec };
  };

  F.step = dt => {
    F.dt = dt;
    for (const w of [...waits])
      if (w.test()) {
        waits.splice(waits.indexOf(w), 1);
        w.done();
      }
    const ease = o => {
      o.t += dt;
      return o.sec ? smooth(Math.min(1, o.t / o.sec)) : 1;
    };
    if (slide) {
      const u = ease(slide);
      F.wide = slide.from[0] + (slide.to[0] - slide.from[0]) * u;
      F.tall = slide.from[1] + (slide.to[1] - slide.from[1]) * u;
      app.cam.size(F.wide, F.tall);
      if (u >= 1) slide = null;
    }
    if (move) {
      const u = ease(move);
      F.cut = move.from + (move.to - move.from) * u;
      if (u >= 1) move = null;
      F.oncut?.();
    }
    if (!F.two) return;
    const { crowd, people } = app;
    from.t = Math.min(1, from.t + dt / FLY);
    F.apart += ((spots?.near ? 1 : 0) - F.apart) * Math.min(1, dt * 5);
    lens();
    stage.unveil(crowd, app.cam.cam, spots?.b);
    if (!F.cut) return;
    stage.unveil(other, eye, spots?.a);
    other.step(dt, null);
    other.P.rain = people.rain;
    other.P.step(dt);
  };

  /* ---------- Đi xem ---------- */
  /* Ống kính bên kia bắt đầu bay từ chỗ nó đang đứng */
  function fly(to) {
    from.p.copy(eye.position);
    from.q.copy(eye.quaternion);
    from.t = calm.matches ? 1 : 0;
    spots = to;
  }
  /* Tới tận nơi xem một chỗ khác nhau. f là một mục trong src/sim/compare.js */
  F.visit = f => {
    if (f.vung || f.dat) {
      settle();
      const at = f.dat ? stage.estate(f.dat) : stage.region(f.vung, f.nha);
      fly({ a: at, b: at, near: true });
      return;
    }
    const { S, SA } = app.game,
      b = stage.place(f, S, false),
      a0 = stage.place(f, SA, true),
      a = Math.hypot(a0.x - b.x, a0.z - b.z) < 0.1 ? b : a0;
    settle();
    fly({ a, b, near: true });
    const shop = f.loai === 'quan',
      spread = shop ? [0, 0.42] : f.who.length > 1 ? [-0.62, -0.2, 0.2, 0.62] : [0.1];
    const toward = stage.look(a === b ? [b] : [b, a], shop ? 6.8 : 5.6, spread);
    stage.pose(app.crowd, f, f.vb, b, toward);
    stage.pose(other, f, f.va, a, toward);
  };
  /* Lùi ra xem cả thị trấn */
  F.whole = () => {
    settle();
    stage.free();
    fly(null);
    app.view.up(calm.matches ? 0 : FLY, true);
    app.view.auto = true;
  };
  F.group = () => {
    settle();
    fly(null);
    const at = stage.group();
    spots = { a: at, b: at, near: false };
  };

  /* ---------- Vào và ra ---------- */
  F.start = () => {
    F.wide = innerWidth;
    F.tall = innerHeight;
    app.cam.orbit.zoomToCursor = false; // khung nhìn bị chia đôi, phóng theo con trỏ sẽ lệch
  };
  /* Trả thị trấn lại như cũ */
  F.leave = () => {
    stage.release();
    stage.free();
    for (const p of app.crowd.p) p.veil = false;
    F.two = false;
    F.cut = F.apart = 0;
    app.cam.orbit.zoomToCursor = true;
    move = slide = spots = null;
    waits.length = 0;
    app.view.auto = false;
    app.people.g.visible = true;
    if (other) other.P.g.visible = false;
    app.town.life.flowers(true);
    app.town.regions.bare(false);
    app.loop.size();
  };
  return F;
}
