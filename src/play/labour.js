// Lúc đi làm thì bạn cử động ra sao: đứng tại chỗ, khiêng đồ đi tới đi lui, hay chèo đò qua sông.
// Mỗi cách trả về { shot: máy quay đứng đâu, step(dt): mỗi khung hình, end(): dọn dẹp lúc màn đang tối }
import { byName } from '../../data/residents.js';
import { place } from '../world/area.js';

/* Đứng một chỗ mà làm */
function stay(app, w, at) {
  app.walker.sit(at);
  return { shot: app.frame.around(app.walker.p, { turn: at.a + (w.may ?? 0.7) }), step() {}, end: app.walker.stand };
}

/* Khiêng từ chỗ để đồ tới chỗ cần, bỏ xuống, quay lại khiêng tiếp */
function haul(app, w, at) {
  const { walker } = app,
    to = place(w.vung, ...w.toi),
    side = Math.atan2(to.x - at.x, to.z - at.z) + Math.PI / 2;
  let on = true;
  const go = full => {
    if (!on) return;
    walker.hold(full ? at.item : null);
    walker.goTo(full ? to : at, () => setTimeout(() => go(!full), 350), 0, true);
  };
  walker.place(at.x, at.z, side - Math.PI / 2);
  const shot = app.frame.around(walker.p, { turn: side, far: 3.1 });
  go(true);
  return {
    shot,
    step() {},
    end() {
      on = false;
      walker.halt();
      walker.hold(null);
      walker.place(at.x, at.z, at.a);
    },
  };
}

/* Chèo đò từ bến qua bờ bên kia, chú Sáu Đò ngồi đằng mũi */
const RIVER = { v: -1.75, from: 9.1, to: 15, sec: 12.5, deck: -0.1 };
function row(app, w, at) {
  const { crowd, walker, town, cam } = app,
    boat = town.regions.prop('do', true),
    o = place('song', 0, 0),
    chu = byName[w.chu],
    p = walker.p;
  let t = 0;
  walker.sit({ ...at, y: RIVER.deck });
  const guest = crowd.put(chu, o.x + RIVER.from, o.z + RIVER.v, -Math.PI / 2, { act: 'nghe', sit: 0.2 });
  const step = dt => {
    t += dt;
    const k = Math.min(1, t / RIVER.sec),
      u = RIVER.from + (RIVER.to - RIVER.from) * k * k * (3 - 2 * k),
      bob = Math.sin(t * 2.1) * 0.012;
    boat.position.set(u, bob, RIVER.v);
    Object.assign(p, { x: o.x + u - 0.72, z: o.z + RIVER.v, y: RIVER.deck + bob });
    Object.assign(guest, { x: o.x + u + 0.62, z: o.z + RIVER.v, y: RIVER.deck + bob, look: p });
  };
  step(0);
  const shot = {
    centre: p,
    at(to) {
      const far = cam.tall ? 1.3 : 1;
      to.t.set(p.x + 0.7, 0.36, p.z);
      to.p.set(p.x + 0.7 + 1.5 * far, 1.15, p.z - 2.9 * far);
      to.f = 38;
    },
  };
  return {
    shot,
    step,
    end() {
      town.regions.prop('do', false);
      crowd.give(chu);
      walker.stand();
      walker.place(at.x, at.z, at.a);
    },
  };
}

export const labour = (app, w, at) => (at.act === 'cheo' ? row : w.toi ? haul : stay)(app, w, at);
