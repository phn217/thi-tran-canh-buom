// Xe máy chạy ngang thị trấn, và chiếc xe khách ở bến.
import * as THREE from 'three';
import { make, MAT } from '../build.js';
import { ROADS } from '../map.js';
import { bike } from '../street.js';
import { color as C, inst, put } from './kit.js';

export function createTraffic(scene, rnd, pick) {
  /* Xe máy chạy ngang thị trấn */
  const NB = 9,
    bikes = inst(scene, s => bike(s, '#ffffff'), NB),
    rider = inst(
      scene,
      s => {
        s.cyl(0.075, 0.09, 0.26, '#ffffff', 0, 0.43, -0.07, 8, 0.12);
        for (const x of [-0.1, 0.1]) s.cyl(0.028, 0.028, 0.24, '#ffffff', x, 0.47, 0.04, 6, 1.2);
      },
      NB,
    ),
    rest = inst(
      scene,
      s => {
        for (const x of [-0.07, 0.07]) {
          s.cyl(0.04, 0.035, 0.2, '#2f3a44', x, 0.3, 0.02, 6, 1.4);
          s.cyl(0.032, 0.03, 0.18, '#2f3a44', x, 0.19, 0.1, 6);
        }
        s.ball(0.08, '#e3b48f', 0, 0.66, -0.05);
        s.ball(0.092, '#f2c14e', 0, 0.69, -0.06, 1, 0.85, 1.05);
      },
      NB,
    );
  const cols = ['#c2452d', '#2b6f8f', '#f2c14e', '#4c8c5a', '#e8ecea', '#7b4f8a'];
  const rd = Array.from({ length: NB }, (_, i) => {
    bikes.setColorAt(i, C.set(pick(cols)));
    rider.setColorAt(i, C.set(pick(cols)));
    return { x: i % 2, line: ROADS[i % 3], dir: i % 4 < 2 ? 1 : -1, p: (rnd() - 0.5) * 42, v: 2.4 + rnd() * 1.4, k: 1, on: 1 };
  });

  /* Xe khách */
  const bus = new THREE.Group();
  bus.add(
    make(s => {
      s.box(0.92, 0.82, 3, '#2f8a7f', 0, 0.2, 0);
      s.box(0.94, 0.3, 3.02, '#f5efe2', 0, 0.2, 0);
      s.box(0.95, 0.3, 2.7, '#bfe0e8', 0, 0.62, 0.02);
      for (let k = 0; k < 7; k++) s.box(0.96, 0.3, 0.04, '#2f8a7f', 0, 0.62, -1.3 + k * 0.44);
      s.box(0.8, 0.36, 0.03, '#bfe0e8', 0, 0.56, 1.5);
      s.box(0.8, 0.12, 0.03, '#f2c14e', 0, 0.94, 1.5);
      for (const x of [-0.32, 0.32]) s.ball(0.06, '#fff4d0', x, 0.34, 1.5);
      s.box(0.7, 0.1, 1.8, '#8a6a48', 0, 1.02, -0.2);
      for (let k = 0; k < 5; k++)
        s.box(
          0.24 + (k % 2) * 0.1,
          0.16,
          0.28,
          ['#c2452d', '#c9b08a', '#2f6fa8', '#e0a93a', '#8c5a3c'][k],
          -0.16 + (k % 3) * 0.16,
          1.1,
          -0.9 + k * 0.34,
        );
      for (const z of [-0.95, 0.95])
        for (const x of [-0.42, 0.42]) s.cyl(0.19, 0.19, 0.12, '#24302f', x, 0.19, z, 12, 0, Math.PI / 2);
    }).mesh(MAT.solid),
  );
  bus.visible = false;
  scene.add(bus);

  return {
    bus,
    bikes: rd,
    /* Tắt hoặc bật xe máy, để tấm hình chia tay không có xe chạy ngang */
    hush(on) {
      for (const m of [bikes, rider, rest]) m.visible = !on;
    },
    /* Có người đứng trước đầu xe thì xe dừng */
    step(dt, hour, me) {
      const busy = hour > 5.2 && hour < 21.5;
      rd.forEach((b, i) => {
        const o = b.dir * 0.48,
          x = b.x ? b.p : b.line - o,
          z = b.x ? b.line + o : b.p;
        let stop = 0;
        if (me) {
          const f = b.dir * ((b.x ? me.x : me.z) - b.p),
            s = Math.abs((b.x ? me.z : me.x) - (b.x ? z : x));
          if (f > 0 && f < 1.5 && s < 0.4) stop = 1;
        }
        b.k += ((stop ? 0 : 1) - b.k) * Math.min(1, dt * 5);
        b.p += b.dir * b.v * b.k * dt;
        if (Math.abs(b.p) > 21.2) {
          b.p = -21.2 * b.dir;
          b.on = busy ? 1 : 0;
          b.line = pick(ROADS);
        }
        const a = b.x ? (b.dir * Math.PI) / 2 : b.dir > 0 ? 0 : Math.PI;
        for (const m of [bikes, rider, rest]) put(m, i, x, 0.11, z, a, b.on ? 1.12 : 0.0001);
      });
      for (const m of [bikes, rider, rest]) m.instanceMatrix.needsUpdate = true;
    },
  };
}
