// Gà, vịt, cò, trâu và con mèo Mít.
import { make, MAT } from '../build.js';
import { POND } from '../map.js';
import { groundY } from '../ground.js';
import { collide } from '../solid.js';
import { turn } from '../util.js';
import { color as C, inst, put } from './kit.js';

export function createAnimals(scene, rnd, pick) {
  /* Gà, vịt, cò, trâu, mèo */
  const hens = inst(
      scene,
      s => {
        s.ball(0.075, '#ffffff', 0, 0.12, 0, 0.85, 0.9, 1.25);
        s.ball(0.042, '#ffffff', 0, 0.21, 0.08);
        s.cone(0.016, 0.04, '#e8a83c', 0, 0.205, 0.135, 5, Math.PI / 2);
        s.box(0.012, 0.035, 0.04, '#d94f3a', 0, 0.24, 0.08);
        s.box(0.02, 0.09, 0.05, '#8a5a3c', 0, 0.13, -0.1, -0.5);
        for (const x of [-0.025, 0.025]) s.box(0.01, 0.07, 0.01, '#e8a83c', x, 0.0, 0);
      },
      11,
    ),
    henCol = ['#c98a4a', '#f5efe2', '#a5603a', '#e8dcc8'];
  const hen = Array.from({ length: 11 }, (_, i) => {
    hens.setColorAt(i, C.set(i > 6 ? '#f2d060' : pick(henCol)));
    const y = [
      [-7, -6.6],
      [5.5, -6.4],
      [-18.6, -13.1],
    ][i % 3];
    return { hx: y[0], hz: y[1], x: y[0] + rnd(), z: y[1] + rnd(), a: rnd() * 6, t: rnd() * 3, go: 0, s: i > 6 ? 0.55 : 1 };
  });
  const ducks = inst(
    scene,
    s => {
      s.ball(0.09, '#fbf7ee', 0, 0.04, 0, 0.85, 0.75, 1.35);
      s.ball(0.045, '#fbf7ee', 0, 0.15, 0.1);
      s.box(0.035, 0.015, 0.05, '#e8a83c', 0, 0.14, 0.15);
      s.box(0.03, 0.05, 0.06, '#fbf7ee', 0, 0.07, -0.12, 0.6);
    },
    4,
  );
  const cranes = inst(
      scene,
      s => {
        s.ball(0.075, '#ffffff', 0, 0.34, 0, 0.8, 0.8, 1.6);
        s.cyl(0.012, 0.014, 0.22, '#ffffff', 0, 0.46, 0.1, 5, 0.25);
        s.ball(0.03, '#ffffff', 0, 0.57, 0.13);
        s.cone(0.01, 0.1, '#e8a83c', 0, 0.565, 0.19, 4, Math.PI / 2);
        for (const x of [-0.02, 0.02]) s.cyl(0.006, 0.006, 0.28, '#6b5a4a', x, 0.14, 0, 4);
      },
      6,
    ),
    crane = [
      [-7.4, 16],
      [-4.6, 19],
      [-16, 17],
      [7.9, 17],
      [4.8, 18.4],
      [-18.4, 19.4],
    ];
  const herd = inst(
    scene,
    s => {
      s.ball(0.26, '#5b5552', 0, 0.42, 0, 0.85, 0.85, 1.55);
      s.ball(0.14, '#5b5552', 0, 0.5, 0.48, 0.85, 1, 1.1);
      s.box(0.12, 0.1, 0.12, '#6f6865', 0, 0.4, 0.6);
      for (const x of [-1, 1]) {
        s.cyl(0.014, 0.03, 0.24, '#3a3634', x * 0.16, 0.64, 0.46, 6, -0.3, x * -1.1);
        for (const z of [-0.24, 0.24]) s.box(0.09, 0.32, 0.09, '#4a4542', x * 0.12, 0, z);
      }
    },
    2,
  );
  put(herd, 0, -8.8, 0.1, 18.2, 1.2);
  put(herd, 1, -19, 0.1, 13.6, 2.4);
  const cat = make(s => {
    s.ball(0.07, '#e8a04a', 0, 0.07, 0, 0.9, 0.8, 1.5);
    s.ball(0.052, '#e8a04a', 0, 0.12, 0.11);
    for (const x of [-0.028, 0.028]) {
      s.cone(0.018, 0.035, '#d98a30', x, 0.175, 0.105, 4);
      s.box(0.012, 0.012, 0.008, '#24302f', x, 0.125, 0.158);
    }
    s.ball(0.025, '#fbf3e0', 0, 0.1, 0.15, 1.2, 0.8, 0.8);
    s.cyl(0.014, 0.012, 0.22, '#d98a30', 0.05, 0.04, -0.13, 6, 1.35, 0.5);
  }).mesh(MAT.solid);
  scene.add(cat);

  let time = 0;
  return {
    cat,
    /* Gà thấy người tới gần thì chạy, tối thì đi ngủ */
    step(dt, hour, me) {
      time += dt;
      const sleep = hour < 5 || hour > 18.6;
      hen.forEach((h, i) => {
        h.t -= dt;
        if (h.t < 0) {
          h.t = 0.5 + rnd() * 2.4;
          h.go = rnd() < 0.55;
          h.ta = Math.atan2(h.hx + (rnd() - 0.5) * 3 - h.x, h.hz + (rnd() - 0.5) * 1.4 - h.z);
        }
        const near = me && Math.hypot(me.x - h.x, me.z - h.z) < 0.8;
        if (near) {
          h.go = true;
          h.ta = Math.atan2(h.x - me.x, h.z - me.z);
          h.t = 0.5;
        }
        if (h.go && !sleep) {
          h.a = turn(h.a, h.ta, dt * 6);
          const v = near ? 1.5 : 0.34;
          h.x += Math.sin(h.a) * v * dt;
          h.z += Math.cos(h.a) * v * dt;
          collide(h, 0.08);
        }
        const peck = !h.go && Math.sin(time * 7 + i * 2) > 0.2 ? 0.55 : 0;
        put(
          hens,
          i,
          h.x,
          groundY(h.x, h.z) + (h.go ? Math.abs(Math.sin(time * 14 + i)) * 0.015 : 0),
          h.z,
          h.a,
          sleep ? 0.0001 : h.s,
          peck,
        );
      });
      hens.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < 4; i++) {
        const t = time * 0.09 + i * 0.32,
          r = 1.25 + Math.sin(t * 2.1 + i) * 0.28;
        put(ducks, i, POND.x + Math.cos(t) * r, 0.2 + Math.sin(time * 2 + i) * 0.006, POND.z + Math.sin(t) * r, -t, i ? 0.8 : 1);
      }
      ducks.instanceMatrix.needsUpdate = true;
      crane.forEach(([x, z], i) => put(cranes, i, x, 0.1, z, i * 1.3, 1, Math.sin(time * 0.8 + i * 2) > 0.75 ? 0.5 : 0));
      cranes.instanceMatrix.needsUpdate = true;
    },
  };
}
