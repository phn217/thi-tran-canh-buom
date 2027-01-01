// Trời đất: nắng theo giờ, bóng đổ, sương, vòm trời, mây, sao, mưa và đèn đường.
import * as THREE from 'three';
import { mulberry } from '../sim/rng.js';
import { Builder, MAT, canvasTexture, drawTile } from './build.js';
import { lightSigns } from './signs.js';
import { buildFar } from './regions/far.js';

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

const MOST_LAMPS = 200;

export function buildSky(scene) {
  const rnd = mulberry(91),
    pick = a => a[Math.floor(rnd() * a.length)];
  const sun = new THREE.DirectionalLight('#fff', 3),
    hemi = new THREE.HemisphereLight('#fff', '#8a9a80', 1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target, hemi);
  const bg = new THREE.Color();
  scene.background = bg;
  scene.fog = new THREE.Fog('#fff', 110, 330);
  const far = buildFar(scene);

  /* Nền gạch bông dưới sa bàn, chỉ thấy khi nhìn từ trên */
  const tile = canvasTexture(512, 512, x => drawTile(x, 512, ['#dfe9e4', '#c6d9d4', '#d9dcc3', '#d9c3b6']), true);
  tile.repeat.set(240, 240);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshLambertMaterial({ map: tile }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.1;
  floor.receiveShadow = true;
  scene.add(floor);

  /* Vòm trời */
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(560, 32, 16),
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
    sp.push(Math.cos(a) * r * 540, y * 540, Math.sin(a) * r * 540);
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
    MOST_LAMPS,
  );
  pools.frustumCulled = false;
  scene.add(pools);
  let lamps = [];
  const nearest = [];
  function relight(list) {
    lamps = list.slice(0, MOST_LAMPS);
    lamps.forEach((l, i) => pools.setMatrixAt(i, new THREE.Matrix4().makeTranslation(l.x, 0.165, l.z)));
    pools.count = lamps.length;
    pools.instanceMatrix.needsUpdate = true;
    nearest.length = 0;
  }
  /* Bốn ngọn đèn gần chỗ đang nhìn nhất */
  function closest() {
    if (!nearest.length)
      nearest.push(
        ...lamps
          .map(l => [l, (l.x - F.x) ** 2 + (l.z - F.z) ** 2])
          .sort((p, q) => p[1] - q[1])
          .slice(0, 4)
          .map(p => p[0]),
      );
    return nearest;
  }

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
    F = { x: 0, z: 0, r: 0, away: 60 }; // chỗ đang nhìn, bóng đổ rộng bao nhiêu, mặt trời treo xa bao nhiêu
  let on = 0,
    mode = 0,
    sight = 330, // dưới phố thì nhìn xa tới đây là chìm hẳn trong sương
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
    /* Tia chớp đang sáng cỡ nào, vừa loé lên là 1 */
    get flash() {
      return flash;
    },
    /* mode 0: sa bàn nhìn từ trên. mode 1: đứng dưới phố */
    setMode(k) {
      mode = k;
      far.fade(k);
      scene.fog.near = 500 + (sight / 3 - 500) * k;
      scene.fog.far = 1400 + (sight - 1400) * k;
      clouds.visible = dome.visible = k > 0.01;
      floor.visible = k < 1;
      dome.material.uniforms.on.value = k;
    },
    /* Máy yếu thì nhìn gần thôi */
    see(d) {
      sight = d;
    },
    relight,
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
      far.haze(u.low.value);
      const day = Math.min(1, Math.max(0, (h - 5) / 14)),
        az = -0.5 + day * 2.1,
        el = 0.45 + Math.sin(day * Math.PI) * 0.6,
        dx = Math.cos(az) * Math.cos(el),
        dy = Math.sin(el),
        dz = Math.sin(az) * Math.cos(el);
      sun.position.set(F.x + dx * F.away, dy * F.away, F.z + dz * F.away);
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
        const near = closest();
        lights.forEach((l, k) => {
          if (k === 3 && fest) {
            l.position.set(4.95, 1.4, 6.7);
            l.intensity = on * 26;
          } else {
            l.position.set(near[k]?.x ?? 0, 1.75, near[k]?.z ?? 0);
            l.intensity = near[k] ? on * 7 : 0;
          }
        });
      } else for (const l of lights) l.intensity = 0;
    },
    /* Bóng đổ nét quanh chỗ đang nhìn. r càng lớn thì bóng phủ càng rộng, mà cũng càng thô */
    focus(x, z, r) {
      const fx = Math.round(x * 8) / 8,
        fz = Math.round(z * 8) / 8;
      if (Math.hypot(fx - F.x, fz - F.z) > 0.01) nearest.length = 0;
      F.x = fx;
      F.z = fz;
      if (Math.abs(r - F.r) < 0.5) return;
      F.r = r;
      F.away = Math.max(60, r * 2);
      const deep = F.away + Math.max(80, r * 2.4);
      Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: deep });
      sun.shadow.bias = -0.084 / deep;
      sun.shadow.camera.updateProjectionMatrix();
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
          span = mode > 0.5 ? 16 : Math.max(46, F.r * 1.5),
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
