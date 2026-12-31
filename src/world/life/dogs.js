// Ba con chó: đi loanh quanh, được vuốt thì chạy theo bạn một lúc.
import { ROADS } from '../map.js';
import { groundY } from '../ground.js';
import { collide } from '../solid.js';
import { route } from '../route.js';
import { turn } from '../util.js';
import { color as C, inst, put } from './kit.js';

export function createDogs(scene, rnd, pick) {
  /* Chó: thân và bốn chân riêng để chạy được */
  const DOGS = [
      ['Mực', '#3a3230'],
      ['Vàng', '#c98a4a'],
      ['Đốm', '#e8dcc8'],
    ],
    dogB = inst(
      scene,
      s => {
        s.box(0.13, 0.13, 0.32, '#ffffff', 0, 0.15, 0);
        s.box(0.12, 0.13, 0.13, '#ffffff', 0, 0.25, 0.19);
        s.box(0.07, 0.06, 0.1, '#e0d0c0', 0, 0.26, 0.29);
        s.box(0.03, 0.025, 0.02, '#1d1a1a', 0, 0.295, 0.345);
        for (const x of [-0.045, 0.045]) {
          s.box(0.035, 0.07, 0.03, '#d0c0b0', x, 0.37, 0.17);
          s.box(0.02, 0.02, 0.01, '#1d1a1a', x, 0.33, 0.257);
        }
      },
      3,
    ),
    dogL = inst(scene, s => s.box(0.04, 0.15, 0.04, '#ffffff', 0, -0.15, 0), 12),
    dogT = inst(scene, s => s.box(0.03, 0.16, 0.03, '#ffffff', 0, 0, 0), 3);
  const dogs = DOGS.map(([name, c], i) => {
    dogB.setColorAt(i, C.set(c));
    dogT.setColorAt(i, C.set(c));
    for (let k = 0; k < 4; k++) dogL.setColorAt(i * 4 + k, C.set(c));
    return { name, x: [1.4, -10.7, 10.7][i], z: [9, -4, 2][i], a: 0, ph: 0, v: 0, path: [], wait: 2 + i * 2, love: 0 };
  });
  let time = 0;
  function dog(d, i, dt, me) {
    const dm = me ? Math.hypot(me.x - d.x, me.z - d.z) : 99;
    let tx = d.x,
      tz = d.z,
      v = 0;
    if (d.love > 0 && dm < 9) {
      d.love -= dt;
      d.path = [];
      if (dm > 0.75) {
        tx = me.x;
        tz = me.z;
        v = Math.min(3.4, dm * 1.6);
      }
    } else if (d.path.length) {
      const p = d.path[0];
      tx = p.x;
      tz = p.z;
      v = 1.05;
      if (Math.hypot(tx - d.x, tz - d.z) < 0.15) d.path.shift();
    } else if ((d.wait -= dt) < 0) {
      d.wait = 3 + rnd() * 7;
      const q = { x: pick(ROADS) + (rnd() - 0.5) * 1.4, z: (rnd() - 0.5) * 22 };
      d.path = route(d, q, 0.6, -0.6);
    }
    const g = Math.hypot(tx - d.x, tz - d.z);
    if (v && g > 0.02) {
      d.a = turn(d.a, Math.atan2(tx - d.x, tz - d.z), Math.min(1, dt * 7));
      const s = Math.min(g, v * dt);
      d.x += ((tx - d.x) / g) * s;
      d.z += ((tz - d.z) / g) * s;
      collide(d, 0.1);
    } else if (dm < 1.6) d.a = turn(d.a, Math.atan2(me.x - d.x, me.z - d.z), dt * 4);
    d.v += ((v || 0) - d.v) * Math.min(1, dt * 8);
    d.ph += d.v * dt * 9;
    const y = groundY(d.x, d.z),
      sw = Math.min(1, d.v) * 0.6,
      c = Math.cos(d.a),
      s = Math.sin(d.a);
    put(dogB, i, d.x, y + Math.abs(Math.sin(d.ph)) * 0.015 * d.v, d.z, d.a, 1);
    [
      [-0.045, 0.12],
      [0.045, 0.12],
      [-0.045, -0.12],
      [0.045, -0.12],
    ].forEach(([a, b], k) =>
      put(
        dogL,
        i * 4 + k,
        d.x + a * c + b * s,
        y + 0.16,
        d.z - a * s + b * c,
        d.a,
        1,
        Math.sin(d.ph + (k % 3 ? Math.PI : 0)) * sw,
      ),
    );
    put(
      dogT,
      i,
      d.x - 0.16 * s,
      y + 0.25,
      d.z - 0.16 * c,
      d.a,
      1,
      -0.7,
      Math.sin(time * (dm < 2 ? 18 : 7)) * (dm < 2 ? 0.6 : 0.2),
    );
  }
  return {
    dogs,
    step(dt, me) {
      time += dt;
      dogs.forEach((d, i) => dog(d, i, dt, me));
      dogB.instanceMatrix.needsUpdate = dogL.instanceMatrix.needsUpdate = dogT.instanceMatrix.needsUpdate = true;
    },
  };
}
