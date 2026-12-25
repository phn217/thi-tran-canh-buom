// Trời đất: nắng theo giờ, vòm trời, mây, sao, mưa, đồi núi và cánh đồng bao quanh thị trấn.
import * as THREE from 'three';
import { mulberry } from '../sim/rng.js';
import { ROADS } from './map.js';
import { Builder, MAT, canvasTexture, drawTile } from './build.js';
import { LAMPS, trees } from './street.js';
import { lightSigns } from './signs.js';

// giờ, nắng, cường độ, trời hắt, cường độ, đèn, nền khi nhìn từ trên, đỉnh trời, chân trời
const K = [
  [0, '#7f9fd8', 0.7, '#5a78b8', 1.05, 1, '#34506b', '#0f1d3a', '#2c4766'],
  [4.6, '#7f9fd8', 0.7, '#5a78b8', 1.05, 1, '#34506b', '#13244a', '#33507a'],
  [5.6, '#ffb98a', 1.1, '#a9b6d8', 1.3, 0.7, '#8fa0b4', '#4a6aa6', '#f2b48c'],
  [6.6, '#ffcf9a', 2.1, '#cfd9ea', 1.5, 0.1, '#cdd5d3', '#7fb0dc', '#fbe0bd'],
  [9, '#fff1d8', 3.1, '#e6f3f5', 1.7, 0, '#d9e6e2', '#5fa6dc', '#dcedf2'],
  [15, '#fff1d8', 3.1, '#e6f3f5', 1.7, 0, '#d9e6e2', '#5fa6dc', '#e2eef0'],
  [17, '#ffcf98', 2.8, '#e2dfea', 1.55, 0.1, '#d8d6cf', '#6f9fd4', '#fbd7a8'],
  [18, '#ff9f6e', 1.8, '#b9a9cc', 1.3, 0.6, '#a99aa8', '#5a6cae', '#f59a72'],
  [18.8, '#c98aa0', 1, '#7f86bc', 1.15, 1, '#5f6a8c', '#2b3a72', '#a9728c'],
  [20, '#7f9fd8', 0.7, '#5a78b8', 1.05, 1, '#34506b', '#0f1d3a', '#2c4766'],
  [24, '#7f9fd8', 0.7, '#5a78b8', 1.05, 1, '#34506b', '#0f1d3a', '#2c4766'],
];

export function buildSky(scene) {
  const rnd = mulberry(91),
    pick = a => a[Math.floor(rnd() * a.length)];
  const sun = new THREE.DirectionalLight('#fff', 3),
    hemi = new THREE.HemisphereLight('#fff', '#8a9a80', 1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target, hemi);
  const bg = new THREE.Color();
  scene.background = bg;
  scene.fog = new THREE.Fog('#fff', 90, 190);

  /* Nền gạch bông dưới sa bàn, chỉ thấy khi nhìn từ trên */
  const tile = canvasTexture(512, 512, x => drawTile(x, 512, ['#dfe9e4', '#c6d9d4', '#d9dcc3', '#d9c3b6']), true);
  tile.repeat.set(60, 60);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshLambertMaterial({ map: tile }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.1;
  floor.receiveShadow = true;
  scene.add(floor);

  /* Vòm trời */
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(240, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      fog: false,
      uniforms: {
        top: { value: new THREE.Color() },
        low: { value: new THREE.Color() },
        glow: { value: new THREE.Color() },
        dir: { value: new THREE.Vector3(0, 1, 0) },
        on: { value: 0 },
      },
      vertexShader:
        'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'uniform vec3 top,low,glow,dir;uniform float on;varying vec3 p;void main(){vec3 d=normalize(p);float h=clamp(d.y*1.7+.04,0.,1.);vec3 c=mix(low,top,pow(h,.62));float s=max(dot(d,dir),0.);c+=glow*(pow(s,900.)*1.4+pow(s,22.)*.24);gl_FragColor=vec4(c,on);\n#include <colorspace_fragment>\n}',
    }),
  );
  dome.renderOrder = -10;
  dome.frustumCulled = false;
  scene.add(dome);
  const sp = [];
  for (let i = 0; i < 700; i++) {
    const a = rnd() * 6.283,
      y = rnd() * 0.95 + 0.05,
      r = Math.sqrt(1 - y * y);
    sp.push(Math.cos(a) * r * 220, y * 220, Math.sin(a) * r * 220);
  }
  const stars = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)),
    new THREE.PointsMaterial({
      color: '#fff',
      size: 1.6,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0,
      fog: false,
      depthWrite: false,
    }),
  );
  stars.frustumCulled = false;
  scene.add(stars);

  /* Mây */
  const cb = new Builder();
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * 6.283 + rnd() * 0.3,
      r = 90 + rnd() * 70;
    cb.at(Math.cos(a) * r, 34 + rnd() * 30, Math.sin(a) * r, rnd() * 6, false);
    const s = 5 + rnd() * 5;
    for (let k = 0; k < 6; k++)
      cb.ball(s * (0.5 + rnd() * 0.5), '#ffffff', (k - 2.5) * s * 0.72, rnd() * s * 0.2, (rnd() - 0.5) * s * 0.6, 1.2, 0.5, 1, 1);
  }
  const cloudMat = new THREE.MeshLambertMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0,
      fog: false,
      emissive: '#ffffff',
      emissiveIntensity: 0.55,
    }),
    clouds = cb.mesh(cloudMat, false);
  clouds.frustumCulled = false;
  scene.add(clouds);

  /* Đồng ruộng, xóm xa, sông và đồi quanh thị trấn, hiện ra khi xuống phố */
  const O = new Builder(),
    T = trees(O, rnd);
  O.at(0, 0, 0, 0, false);
  O.cyl(230, 230, 0.1, '#a9c47e', 0, 0.03, 0, 48);
  for (const r of ROADS)
    for (const s of [-1, 1]) {
      O.box(110, 0.02, 2.4, '#c9bfa2', s * 76.4, 0.078, r);
      O.box(2.4, 0.02, 110, '#c9bfa2', r, 0.078, s * 76.4);
    }
  for (let i = 0; i < 190; i++) {
    const a = rnd() * 6.283,
      r = 27 + rnd() ** 1.4 * 90,
      x = Math.cos(a) * r,
      z = Math.sin(a) * r,
      w = 5 + rnd() * 9,
      d = 5 + rnd() * 8;
    if (
      Math.max(Math.abs(x) - w / 2, Math.abs(z) - d / 2) < 22 ||
      ROADS.some(q => Math.abs(x - q) < w / 2 + 1.6 || Math.abs(z - q) < d / 2 + 1.6)
    )
      continue;
    O.box(w, 0.02, d, pick(['#8fbf4d', '#b9cf5a', '#d3c052', '#7fb045', '#9ac957', '#a7c96a']), x, 0.08 + rnd() * 0.012, z);
  }
  O.box(26, 0.03, 230, '#7fb8c4', 78, 0.075, 0, 0, 0.12);
  O.box(34, 0.02, 230, '#d9cfa8', 78, 0.074, 0, 0, 0.12);
  for (let i = 0; i < 130; i++) {
    const a = rnd() * 6.283,
      r = 25 + rnd() * 62,
      x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    if (
      Math.max(Math.abs(x), Math.abs(z)) < 23.5 ||
      ROADS.some(q => Math.abs(x - q) < 2.6 || Math.abs(z - q) < 2.6) ||
      Math.abs(x - 78) < 20
    )
      continue;
    rnd() < 0.3 ? T.palm(x, z, 1.2 + rnd() * 0.5) : T.round(x, z, 1.3 + rnd() * 1.4, false);
  }
  for (let i = 0; i < 26; i++) {
    const a = rnd() * 6.283,
      r = 36 + rnd() * 34,
      x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    if (ROADS.some(q => Math.abs(x - q) < 3.4 || Math.abs(z - q) < 3.4) || Math.abs(x - 78) < 21) continue;
    O.at(x, 0.08, z, (Math.round(rnd() * 4) * Math.PI) / 2);
    const w = 2.2 + rnd() * 1.4;
    O.box(w, 1.2, 1.9, pick(['#f3e3c3', '#f0c65a', '#a8cfe0', '#eab8b0']));
    O.gable(2.4, 0.8, w + 0.4, pick(['#b4452e', '#9c3b28', '#8a9896']), 0, 1.2, 0, Math.PI / 2);
    O.box(0.4, 0.8, 0.05, '#7a4a2b', 0, 0, 0.96);
  }
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * 6.283 + rnd() * 0.12,
      r = 135 + rnd() * 50,
      h = 14 + rnd() * 26;
    O.at(Math.cos(a) * r, -1, Math.sin(a) * r, rnd() * 6, false);
    O.ball(1, pick(['#7fa98a', '#6f9c86', '#8ab394', '#6a9690']), 0, 0, 0, 18 + rnd() * 22, h, 16 + rnd() * 16, 2);
  }
  const outMat = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0 }),
    out = O.mesh(outMat, false);
  out.receiveShadow = false;
  scene.add(out);

  /* Đèn: bốn nguồn sáng thật chạy theo chỗ đang nhìn, còn lại là vệt sáng dưới chân cột */
  const lights = Array.from({ length: 4 }, () => {
    const l = new THREE.PointLight('#ffb65c', 0, 6, 1.5);
    l.position.y = 1.75;
    scene.add(l);
    return l;
  });
  const pool = canvasTexture(128, 128, x => {
    const g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,205,130,.75)');
    g.addColorStop(0.5, 'rgba(255,180,90,.22)');
    g.addColorStop(1, 'rgba(255,170,80,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
  });
  const pools = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(4.4, 4.4).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      map: pool,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
    LAMPS.length,
  );
  LAMPS.forEach((l, i) => pools.setMatrixAt(i, new THREE.Matrix4().makeTranslation(l.x, 0.165, l.z)));
  pools.frustumCulled = false;
  scene.add(pools);

  /* Mưa */
  const RN = 900,
    rp = new Float32Array(RN * 6),
    rg = new THREE.BufferGeometry();
  rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  const drop = Array.from({ length: RN }, () => [rnd() - 0.5, rnd(), rnd() - 0.5]),
    rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#dfeef2', transparent: true, opacity: 0.5 }));
  rain.visible = false;
  rain.frustumCulled = false;
  scene.add(rain);

  const ca = new THREE.Color(),
    cb2 = new THREE.Color(),
    grey = new THREE.Color('#8fa0a4'),
    F = { x: 0, z: 0, r: 31 };
  let on = 0,
    mode = 0,
    storm = 0,
    flash = 0,
    dark = false,
    fest = false,
    night = 0;
  return {
    get on() {
      return on;
    },
    get night() {
      return night;
    },
    /* mode 0: sa bàn nhìn từ trên. mode 1: đứng dưới phố */
    setMode(k) {
      mode = k;
      outMat.opacity = k;
      outMat.transparent = k < 1;
      out.visible = clouds.visible = dome.visible = k > 0.01;
      floor.visible = k < 1;
      dome.material.uniforms.on.value = k;
    },
    setWeather(w) {
      storm = w === 'bao' ? 1 : 0;
      rain.visible = w === 'mua' || w === 'bao';
    },
    setTown(o) {
      dark = o.dark;
      fest = o.fest;
    },
    setHour(h, w = 'nang') {
      h = Math.max(0, Math.min(23.999, h));
      let i = 0;
      while (K[i + 1][0] < h) i++;
      const a = K[i],
        b = K[i + 1],
        t = (h - a[0]) / (b[0] - a[0]),
        mix = (k, o) => o.copy(ca.set(a[k]).lerp(cb2.set(b[k]), t)),
        num = k => a[k] + (b[k] - a[k]) * t,
        dim = { nang: 0, oi: 0.08, am: 0.35, mua: 0.6, bao: 0.85 }[w],
        lit = 1 - num(5);
      mix(1, sun.color);
      sun.intensity = num(2) * (1 - dim * 0.8);
      mix(3, hemi.color);
      hemi.intensity = num(4) * (1 - dim * 0.1) + flash * 3;
      mix(6, bg).lerp(grey, dim * 0.55 * lit);
      const u = dome.material.uniforms;
      mix(7, u.top.value).lerp(grey, dim * 0.8 * lit);
      mix(8, u.low.value).lerp(grey, dim * 0.6 * lit);
      mix(1, u.glow.value).multiplyScalar(1 - dim);
      scene.fog.color.copy(bg).lerp(u.low.value, mode);
      if (mode > 0.5) bg.copy(u.low.value);
      const day = Math.min(1, Math.max(0, (h - 5) / 14)),
        az = -0.5 + day * 2.1,
        el = 0.45 + Math.sin(day * Math.PI) * 0.6,
        dx = Math.cos(az) * Math.cos(el),
        dy = Math.sin(el),
        dz = Math.sin(az) * Math.cos(el);
      sun.position.set(F.x + dx * 60, dy * 60, F.z + dz * 60);
      sun.target.position.set(F.x, 0, F.z);
      u.dir.value.set(dx, dy * 0.8, dz).normalize();
      night = Math.max(0, num(5));
      on = dark ? 0 : Math.max(num(5), dim * 0.45);
      stars.material.opacity = Math.max(0, num(5) - 0.5) * 2 * mode * (1 - dim);
      stars.visible = stars.material.opacity > 0.01;
      cloudMat.opacity = mode * (0.9 - num(5) * 0.6);
      cloudMat.color.copy(hemi.color).lerp(sun.color, 0.4);
      MAT.glow.emissiveIntensity = on * (h > 22 || h < 4.5 ? 0.35 : 1.05);
      MAT.lamp.emissiveIntensity = on * 1.4;
      lightSigns(on * 0.6);
      pools.material.opacity = on * 0.8;
      pools.visible = on > 0.03;
      if (on > 0.03) {
        const near = LAMPS.map(l => [l, (l.x - F.x) ** 2 + (l.z - F.z) ** 2]).sort((p, q) => p[1] - q[1]);
        lights.forEach((l, k) => {
          if (k === 3 && fest) {
            l.position.set(4.95, 1.4, 6.7);
            l.intensity = on * 26;
          } else {
            l.position.set(near[k][0].x, 1.75, near[k][0].z);
            l.intensity = on * 7;
          }
        });
      } else for (const l of lights) l.intensity = 0;
    },
    /* Bóng đổ nét quanh chỗ đang nhìn */
    focus(x, z, r) {
      F.x = Math.round(x * 8) / 8;
      F.z = Math.round(z * 8) / 8;
      if (r !== F.r) {
        F.r = r;
        Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 140 });
        sun.shadow.camera.updateProjectionMatrix();
      }
    },
    quality(size) {
      if (sun.shadow.mapSize.x !== size) {
        sun.shadow.mapSize.set(size, size);
        sun.shadow.map?.dispose();
        sun.shadow.map = null;
      }
    },
    step(dt, cam) {
      clouds.rotation.y += dt * 0.004;
      dome.position.copy(cam.position);
      stars.position.copy(cam.position);
      dome.position.y = stars.position.y = 0;
      flash = Math.max(0, flash - dt * 4);
      if (storm && Math.random() < dt * 0.12) flash = 1;
      if (rain.visible) {
        const s = storm ? 0.35 : 0.06,
          span = mode > 0.5 ? 16 : 46,
          top = mode > 0.5 ? 7 : 13,
          v = mode > 0.5 ? 1.5 : 1.15,
          l = mode > 0.5 ? 0.26 : 0.55;
        for (let i = 0; i < RN; i++) {
          const p = drop[i];
          p[1] -= dt * v;
          if (p[1] < 0) p[1] += 1;
          const x = F.x + p[0] * span,
            y = p[1] * top,
            z = F.z + p[2] * span;
          rp.set([x + y * s, y, z, x + (y + l) * s, y + l, z], i * 6);
        }
        rg.attributes.position.needsUpdate = true;
      }
    },
    sun,
  };
}
