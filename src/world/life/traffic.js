// Xe máy chạy vòng quanh thung lũng, và chiếc xe khách ở bến.
import * as THREE from 'three';
import { make, MAT } from '../build.js';
import { mulberry } from '../../sim/rng.js';
import { bike } from '../street.js';
import { turn } from '../util.js';
import { color as C, inst, put } from './kit.js';
import { TRACKS, spotOn } from './tracks.js';

const FIRST = 9; // chín chiếc đầu dùng chung dãy số ngẫu nhiên với chó, gà, bướm nên không được bớt

export function createTraffic(scene, rnd, pick) {
  const NB = 18,
    own = mulberry(1207),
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
    const any = i < FIRST ? pick : a => a[Math.floor(own() * a.length)],
      r = i < FIRST ? rnd : own;
    bikes.setColorAt(i, C.set(any(cols)));
    rider.setColorAt(i, C.set(any(cols)));
    const way = TRACKS[(i * 5) % TRACKS.length],
      b = { way, s: r() * way.long, v: 2.4 + r() * 1.4, k: 1, on: 1 };
    return Object.assign(b, spotOn(way, b.s));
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
    /* Có người đứng trước đầu xe thì xe dừng. shown cho biết chỗ nào đang hiện ra */
    step(dt, hour, me, shown = () => true) {
      const busy = hour > 5.2 && hour < 21.5;
      rd.forEach((b, i) => {
        const dx = Math.sin(b.a),
          dz = Math.cos(b.a),
          mx = me ? me.x - b.x : 99,
          mz = me ? me.z - b.z : 99,
          f = mx * dx + mz * dz,
          s = Math.abs(mx * dz - mz * dx),
          stop = f > 0 && f < 1.5 && s < 0.4;
        b.k += ((stop ? 0 : 1) - b.k) * Math.min(1, dt * 5);
        b.s = (b.s + b.v * b.k * dt) % b.way.long;
        const q = spotOn(b.way, b.s);
        b.x = q.x;
        b.z = q.z;
        b.a = turn(b.a, q.a, Math.min(1, dt * 9));
        /* Khuya thì vắng xe, nhưng chỉ biến mất khi ở xa bạn */
        if (!me || Math.hypot(mx, mz) > 16) b.on += ((busy ? 1 : 0) - b.on) * Math.min(1, dt * 2);
        const size = shown(b.x, b.z) ? 1.12 * b.on : 0;
        for (const m of [bikes, rider, rest]) put(m, i, b.x, 0.11, b.z, b.a, Math.max(0.0001, size));
      });
      for (const m of [bikes, rider, rest]) m.instanceMatrix.needsUpdate = true;
    },
  };
}
