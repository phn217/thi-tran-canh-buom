// Hoa giấy nở ở nhà những người mà cuộc đời đã đổi vì bạn, và bướm bay quanh chỗ có hoa.
import * as THREE from 'three';
import { HOUSES, heightOf, local } from '../map.js';
import { color as C, put } from './kit.js';

export function createFlowers(scene, rnd, pick) {
  /* Hoa giấy: nở ở nhà những người mà cuộc đời đã đổi vì bạn */
  const NF = 22,
    petal = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(1, 0),
      new THREE.MeshLambertMaterial({ color: '#fff' }),
      HOUSES.length * NF,
    );
  petal.castShadow = true;
  petal.frustumCulled = false;
  scene.add(petal);
  const spots = HOUSES.map(h =>
    Array.from({ length: NF }, (_, k) => {
      const t = k / NF,
        s = h.id % 2 ? 1 : -1,
        H = heightOf(h),
        x = s * h.w * (0.46 - t * 0.5 + rnd() * 0.12),
        y = H + 0.3 - Math.max(0, 0.5 - t) * 1.6 - rnd() * 0.3;
      const p = local(h, x, 0.1 + rnd() * 0.14);
      return { x: p.x, y, z: p.z, s: 0.07 + rnd() * 0.075, o: t };
    }),
  );
  for (let i = 0; i < HOUSES.length * NF; i++)
    petal.setColorAt(i, C.set(i % 7 === 0 ? '#4c8c5a' : pick(['#d8377a', '#e0558f', '#c22a6a', '#ea7aa9'])));
  const level = HOUSES.map(() => 0),
    want = HOUSES.map(() => 0);
  let bloomed = true;
  /* Bướm */
  const wing = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.07, 0.09).translate(0.035, 0, 0).rotateX(-Math.PI / 2),
    new THREE.MeshLambertMaterial({ side: 2 }),
    28,
  );
  wing.frustumCulled = false;
  scene.add(wing);
  const flies = Array.from({ length: 14 }, (_, i) => {
    for (const k of [0, 1]) wing.setColorAt(i * 2 + k, C.set(i % 3 ? '#e0558f' : '#f2c14e'));
    return { h: i, ph: rnd() * 9, x: 0, z: 0 };
  });

  let time = 0,
    first = true;
  return {
    flowers(on) {
      petal.visible = wing.visible = on;
    },
    bloom(i, v) {
      want[i] = v;
      bloomed = false;
    },
    clearBloom() {
      want.fill(0);
      level.fill(0);
      bloomed = false;
    },
    step(dt, hour) {
      time += dt;
      if (!bloomed || first) {
        bloomed = true;
        HOUSES.forEach((h, i) => {
          if (Math.abs(want[i] - level[i]) > 0.003) {
            level[i] += (want[i] - level[i]) * Math.min(1, dt * 1.6);
            bloomed = false;
          } else level[i] = want[i];
          spots[i].forEach((p, k) =>
            put(petal, i * NF + k, p.x, p.y, p.z, k, Math.max(0.0001, Math.min(1, level[i] * 1.5 - p.o * 0.5)) * p.s),
          );
        });
        petal.instanceMatrix.needsUpdate = true;
      }
      const lit = HOUSES.map((h, i) => i).filter(i => level[i] > 0.3);
      flies.forEach((f, i) => {
        const day = hour > 5.5 && hour < 18.5;
        if (!day || (!lit.length && i > 3)) {
          put(wing, i * 2, 0, -9, 0);
          put(wing, i * 2 + 1, 0, -9, 0);
          return;
        }
        const h = lit.length ? HOUSES[lit[i % lit.length]] : null,
          c = h ? local(h, 0, 0.6) : { x: [7.4, -6, 9.5, 2.4][i], z: [2.6, -6, 9.6, 9.7][i] },
          t = time * 0.5 + f.ph,
          x = c.x + Math.sin(t * 1.3) * 0.8 + Math.sin(t * 3.1) * 0.15,
          z = c.z + Math.cos(t * 1.1) * 0.5,
          y = 0.7 + Math.sin(t * 2.3) * 0.3 + (h ? 0.3 : 0),
          a = Math.atan2(Math.cos(t * 1.3), -Math.sin(t * 1.1)),
          fl = Math.sin(time * 15 + i) * 1;
        put(wing, i * 2, x, y, z, a, 1, 0, fl);
        put(wing, i * 2 + 1, x, y, z, a + Math.PI, 1, 0, fl);
      });
      wing.instanceMatrix.needsUpdate = true;
      first = false;
    },
  };
}
