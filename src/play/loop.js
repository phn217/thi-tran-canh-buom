// Vòng lặp vẽ: mỗi khung hình cả thị trấn nhích một bước rồi vẽ lại. Máy yếu thì tự bớt nét và bớt bóng đổ.
import * as THREE from 'three';
import { anchor } from '../story/stage.js';
import { between } from '../player/camera.js';
import { warm } from '../world/path.js';
import { clamp } from '../world/util.js';
import { PACE } from './clock.js';

const NAME = 'thi-tran-canh-buom:hinh';
const LEVELS = [
  { net: 2, bong: 2048 },
  { net: 1.4, bong: 2048 },
  { net: 1, bong: 1024 },
  { net: 0.75, bong: 0 },
];

export function createLoop(app, canvas) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }),
    L = { renderer: R, level: 0, mode: 'tu' };
  const sight = new THREE.Frustum(),
    lens = new THREE.Matrix4(),
    round = new THREE.Sphere(new THREE.Vector3(), 3.6);
  let last = 0,
    slow = 0,
    frames = 0,
    wide = 1,
    tall = 1;
  R.shadowMap.enabled = true;
  R.shadowMap.type = THREE.PCFShadowMap;
  app.crowd.pace = PACE;

  /* ---------- Độ nét ---------- */
  function apply() {
    const { net, bong } = LEVELS[L.level];
    R.setPixelRatio(Math.min(net, devicePixelRatio || 1));
    R.setSize(wide, tall, false);
    app.town.sky.sun.castShadow = bong > 0;
    if (bong) app.town.sky.quality(bong);
  }
  /* 'tu' tự chỉnh theo máy, 'dep' đẹp nhất, 'nhe' nhẹ nhất */
  L.set = mode => {
    L.mode = mode;
    L.level = mode === 'nhe' ? 3 : mode === 'dep' ? 0 : app.touch ? 1 : 0;
    try {
      localStorage.setItem(NAME, mode);
    } catch {
      /* không lưu được thì thôi */
    }
    slow = frames = 0;
    apply();
  };
  L.size = () => {
    wide = innerWidth;
    tall = innerHeight;
    app.cam.size(wide, tall);
    app.labels.size(wide, tall);
    apply();
  };
  function watch(dt) {
    // chậm quá 40 hình mỗi giây suốt hai giây thì hạ một mức
    if (L.mode !== 'tu' || L.level >= LEVELS.length - 1 || document.hidden || dt > 0.2) return;
    slow += dt;
    if (++frames < 80) return;
    if (slow / frames > 1 / 40) {
      L.level++;
      apply();
    }
    slow = frames = 0;
  }

  /* Người ngoài cuộc đứng chắn ống kính thì tạm ẩn đi */
  function unblock(busy) {
    const { cam, crowd, story } = app,
      eye = cam.cam.position,
      scene = busy && story.now,
      { regions } = app.town;
    for (const p of crowd.p) {
      if (p.i >= crowd.s.length) continue;
      if (!regions.shown(p.x, p.z)) {
        p.veil = true; // đang ở một vùng không hiện ra
        continue;
      }
      const d = Math.hypot(p.x - eye.x, p.z - eye.z);
      if (scene) p.veil = !story.now.ids.includes(p.i) && eye.y < 2 && (d < 1.15 || between(p, cam.aim, eye) < 0.3);
      else if (app.frame.mirrored) p.veil = d < 1 || between(p, app.walker.p, eye) < 0.34;
      else p.veil = cam.mode === 'pho' && !cam.first && eye.y < 1.6 && d < (p.veil ? 0.5 : 0.4);
    }
  }

  /* Ai đứng ngoài khung hình thì khỏi vẽ. Chừa rộng ra một chút, vì người đứng ngoài vẫn có thể đổ bóng vào trong */
  function aside() {
    const { cam } = app.cam;
    cam.updateMatrixWorld();
    sight.setFromProjectionMatrix(lens.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    for (const p of app.crowd.p) {
      round.center.set(p.x, p.y + 0.5, p.z);
      p.out = app.mode !== 'ket' && !sight.intersectsSphere(round);
    }
  }

  /* ---------- Một bước ---------- */
  L.step = dt => {
    const { input, cam, walker, crowd, people, town, view, clock } = app,
      me = walker.p,
      playing = app.mode === 'choi',
      street = !view.high;
    const I = input.read(),
      free = playing && street && !app.busy() && cam.mode === 'pho';
    clock.step(dt);
    if (free && I.near) I.zoom -= I.near * dt * 1.5;
    walker.step(dt, free ? I.x : 0, free ? I.y : 0, I.run, cam.yaw, crowd);
    app.join.step();
    app.jobs.step(dt);
    crowd.step(dt * (app.busy() ? 1 : Math.max(1, clock.speed)), playing ? me : null, clock.speed > 1);
    view.step(dt, I);
    cam.step(dt, me, free ? I : null, me.v > 0.2);
    app.frame.step(dt, I);
    if (!free) I.dx = I.dy = I.zoom = 0;
    me.hide = !(playing || app.posing) || (cam.mode === 'pho' && !cam.moving && (cam.first || cam.dist * cam.near < 0.5));
    const W = app.mode === 'ket' ? app.finale : app.game,
      low = cam.street > 0.5;
    unblock(app.busy());
    aside();
    people.rain = ['mua', 'bao'].includes(W.S.w);
    people.step(dt);
    town.setMode(cam.street);
    app.explore.step(dt);
    if (playing) warm(app.touch ? 120 : 260);
    const at = low || app.explore.known.size > 1 ? cam.centre(me) : { x: 0, z: 0 };
    town.focus(at.x, at.z, low ? 13 : app.explore.known.size > 1 ? clamp(cam.cam.position.distanceTo(at) * 0.72, 31, 95) : 31);
    town.setHour(W.hour, W.S.w);
    town.step(dt, W.hour, playing ? me : null, cam.cam);
    if (app.mode === 'ket') app.finale.step(dt);
    app.flow.step(dt);
    app.around.step(dt);
    app.dialog.tick(dt);
    app.games.tick(dt);
    app.sound.tick(dt, { hour: W.hour, speed: me.ride ? 0 : me.v, rain: people.rain });
    if (playing || app.mode === 'ngam') app.hud.update();
    if (playing) app.hud.map(dt);
    app.nav.update();
  };
  L.draw = () => {
    if (app.mode === 'ket' && app.finale.two) app.finale.draw(R, wide, tall);
    else R.render(app.town.scene, app.cam.cam);
  };
  L.start = () => {
    const frame = now => {
      requestAnimationFrame(frame); // hẹn trước, để một khung hình bị lỗi không làm cả thị trấn đứng im
      const dt = Math.min(0.25, (now - last) / 1000 || 0.016);
      last = now;
      watch(dt);
      L.step(Math.min(0.05, dt));
      L.draw();
    };
    requestAnimationFrame(frame);
  };

  /* Chụp thị trấn qua một ống kính, trả về tấm vẽ rộng w cao h. Mượn khung lớn một chút, khung hình kế tiếp sẽ vẽ lại */
  L.shoot = (lens, w, h) => {
    const out = Object.assign(document.createElement('canvas'), { width: w, height: h });
    for (const p of app.crowd.p) p.out = false; // ống kính này nhìn chỗ khác
    app.people.step(0);
    R.setPixelRatio(1);
    R.setSize(w, h, false);
    R.render(app.town.scene, lens);
    out.getContext('2d').drawImage(canvas, 0, 0);
    apply();
    return out;
  };
  /* Chụp một cảnh dưới phố thành ảnh. shot giống như cảnh dựng riêng của máy quay: centre là chỗ đang xem, at(to) đặt máy */
  L.still = (shot, w, h, hour = 9, weather = 'nang') => {
    const to = { p: new THREE.Vector3(), t: new THREE.Vector3(), f: 40 },
      { x, z } = shot.centre,
      { town } = app;
    shot.at(to);
    const lens = new THREE.PerspectiveCamera(to.f, w / h, 0.05, 1600);
    lens.position.copy(to.p);
    lens.lookAt(to.t);
    town.setMode(1);
    town.view(1, app.explore.known, x, z, 96);
    town.focus(x, z, 13);
    town.setHour(hour, weather);
    town.step(0, hour, null, lens);
    return L.shoot(lens, w, h).toDataURL('image/jpeg', 0.85);
  };
  /* Tấm ảnh ở chỗ vừa xảy ra chuyện, cho bảng tin */
  app.photo = (e, w = 640, h = 360) => {
    const at = anchor(app.game.S, app.story.spotOf(e)) || { x: 0, z: 0, a: 0 },
      a = at.a + 0.35;
    return L.still(
      {
        centre: at,
        at(to) {
          to.p.set(at.x + Math.sin(a) * 3.4, 1.35, at.z + Math.cos(a) * 3.4);
          to.t.set(at.x, 0.75, at.z);
          to.f = 38;
        },
      },
      w,
      h,
      app.game.hour,
      app.game.S.w,
    );
  };
  let saved = 'tu';
  try {
    saved = localStorage.getItem(NAME) || 'tu';
  } catch {
    /* như trên */
  }
  L.mode = saved;
  L.level = saved === 'nhe' ? 3 : saved === 'dep' ? 0 : app.touch ? 1 : 0;
  return L;
}
