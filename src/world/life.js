// Những thứ nhúc nhích trong thị trấn. Mỗi loại một tệp trong thư mục life/.
import * as THREE from 'three';
import { mulberry } from '../sim/rng.js';
import { createTraffic } from './life/traffic.js';
import { createDogs } from './life/dogs.js';
import { createAnimals } from './life/animals.js';
import { createSmoke } from './life/smoke.js';
import { createFlowers } from './life/flowers.js';

export function buildLife(world) {
  const scene = new THREE.Group();
  world.add(scene);
  const rnd = mulberry(77);
  const pick = a => a[Math.floor(rnd() * a.length)];
  const traffic = createTraffic(scene, rnd, pick);
  const dogs = createDogs(scene, rnd, pick);
  const animals = createAnimals(scene, rnd, pick);
  const smoke = createSmoke(scene);
  const flowers = createFlowers(scene, rnd, pick);
  return {
    g: scene,
    dogs: dogs.dogs,
    bus: traffic.bus,
    bikes: traffic.bikes,
    hush: traffic.hush,
    cat: animals.cat,
    vents: smoke.vents,
    flowers: flowers.flowers,
    bloom: flowers.bloom,
    clearBloom: flowers.clearBloom,
    /* me: chỗ bạn đang đứng, để xe dừng, gà chạy, chó mừng */
    step(dt, hour, me, shown) {
      traffic.step(dt, hour, me, shown);
      dogs.step(dt, me);
      animals.step(dt, hour, me);
      smoke.step(dt);
      flowers.step(dt, hour);
    },
  };
}
