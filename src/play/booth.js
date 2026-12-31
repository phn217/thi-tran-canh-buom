// Tiệm chụp hình: dựng riêng một món trên bãi cỏ trống rồi chụp, làm hình cho các thẻ chọn. Mỗi tấm chỉ chụp một lần.
import * as THREE from 'three';
import { createKit } from '../world/regions/kit.js';
import { createYard } from '../world/property/yard.js';

const SKY = '#cfe6ea',
  GRASS = '#b9cf96';

export function createBooth(app) {
  const taken = {},
    { town } = app,
    grass = new THREE.Mesh(
      new THREE.CircleGeometry(30, 24).rotateX(-Math.PI / 2),
      new THREE.MeshLambertMaterial({ color: GRASS }),
    );
  grass.position.y = 0.1;
  grass.receiveShadow = true;

  function shoot(draw, [[px, py, pz], [tx, ty, tz], wide, bright], w, h) {
    const { scene } = town,
      set = new THREE.Group(),
      K = createKit(set, 'pho', 77);
    draw(createYard(K, { u: 0, v: 0, q: 0 }, false));
    K.done();
    if (bright) set.traverse(m => (m.receiveShadow = false));
    set.add(grass);
    const lens = new THREE.PerspectiveCamera(wide, w / h, 0.05, 200);
    lens.position.set(px, py, pz);
    lens.lookAt(tx, ty, tz);
    town.setMode(1);
    town.focus(0, 0, 13);
    town.setHour(14.5, 'nang');
    scene.background.set(SKY);
    /* Mọi thứ khác trong thị trấn tránh ra một chút, đèn và mặt trời thì ở lại */
    const others = scene.children.filter(o => o.visible && !o.isLight);
    for (const o of others) o.visible = false;
    scene.add(set);
    const out = app.loop.shoot(lens, w, h).toDataURL('image/jpeg', 0.88);
    scene.remove(set);
    for (const o of others) o.visible = true;
    set.remove(grass);
    set.traverse(m => m.geometry?.dispose());
    return out;
  }
  /* name: mã ảnh. draw(Y): vẽ món đó, xem src/world/property/yard.js. view: [máy đứng đâu, nhìn vào đâu, góc mở, bỏ bóng râm trên món đó không] */
  return (name, draw, view, w = 176, h = w) => (taken[name] ??= shoot(draw, view, w, h));
}
