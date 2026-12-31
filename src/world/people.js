// Người: ghép từ nhiều khớp (hông, thân, đầu, tay, chân) nên đi, ngồi, nói, giận, vui đều có dáng riêng.
import * as THREE from 'three';
import { CAST } from '../../data/residents.js';
import { R } from '../sim/rng.js';
import { PROP, FORM, HAIR, W, TINT, HY } from './bodies.js';
import { MAT, make } from './build.js';
import { HAT, WEAR } from './clothing.js';
import { looks } from './looks.js';
import { NK, UP, K, HOLD } from './poses.js';
import { wrap, clamp } from './util.js';

const N = CAST.length;
const s = Math.sin;
const c = Math.cos;
const ab = Math.abs;
/* Ma trận và véc-tơ dùng tạm, tạo một lần cho nhẹ máy */
const m0 = new THREE.Matrix4();
const mR = new THREE.Matrix4();
const mH = new THREE.Matrix4();
const mT = new THREE.Matrix4();
const mD = new THREE.Matrix4();
const mA = new THREE.Matrix4();
const mB = new THREE.Matrix4();
const mF = new THREE.Matrix4();
const mP = new THREE.Matrix4();
const mI = new THREE.Matrix4();
const eu = new THREE.Euler();
const sc = new THREE.Vector3();
const col = new THREE.Color();
const T = new Float32Array(NK);
/* Gửi sang card hình đúng phần vừa đổi, khỏi gửi cả những chỗ đang bỏ không */
function send(a, size, n) {
  a.clearUpdateRanges();
  a.addUpdateRange(0, n * size);
  a.needsUpdate = true;
}
/* Những món ôm trước ngực bằng hai tay. Để dưới đất thì đáy món đồ nằm thấp hơn gốc bấy nhiêu */
const CHEST = ['khay', 'sach', 'meo', 'thung', 'lu', 'gach', 'sen'];
const BIG = 1.35; // đồ để dưới đất vẽ lớn hơn một chút cho dễ thấy
const FOOT = { thung: 0.01, lu: 0.03, gach: -0.005, sen: -0.01, gio: 0.135 };

/* Món nào gắn vào đầu, món nào gắn vào hông, còn lại thì gắn vào thân. Vải mỏng thì nhìn được cả hai mặt */
const ON_HEAD = ['kinh', 'ram', 'tim', 'rau'];
const ON_HIP = ['vay', 'bi', 'dai'];
const PAIR = ['bap', 'cang', 'dui', 'ong']; // tay chân thì mỗi người hai bản
const THIN = ['vay', 'khoac', 'mua', 'baba', 'canh', 'vien'];
/* Tóc cao mà đội nón kín đầu thì ép xuống cho khỏi đâm qua nón */
const TALL = ['dinh', 'xoan', 'bui'];
const COVER = { la: 0.86, rom: 0.86, luoi: 0.74, bh: 0.74, taibeo: 0.74, len: 0.74 };
/* Màu của những món không tự ghi màu trong vẻ ngoài của người mặc */
const hue = L => L.maunon || '#2b6f8f';
const same = L => L.ao;
const DYE = {
  luoi: hue,
  taibeo: hue,
  len: hue,
  no: hue,
  tai: hue,
  dong: hue,
  bh: (L, i) => ['#c2452d', '#f2c14e', '#2f6fa8'][i % 3],
  dai: same,
  somi: same,
  baba: same,
  trum: same,
};
const paint = (o, L, i) =>
  o.key === 'toc.' ? L.mautoc : DYE[o.k] ? DYE[o.k](L, i) : typeof L[o.k] === 'string' ? L[o.k] || W : W;

const J = (out, par, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => {
  out.makeRotationFromEuler(eu.set(rx, ry, rz, 'YXZ'));
  if (sx !== 1 || sy !== 1 || sz !== 1) out.scale(sc.set(sx, sy, sz));
  out.elements[12] = x;
  out.elements[13] = y;
  out.elements[14] = z;
  return out.premultiply(par);
};

export const ACTS = Object.keys(UP);
export const ITEMS = Object.keys(PROP);

export class People {
  constructor(scene, mine) {
    this.g = new THREE.Group();
    scene.add(this.g);
    this.looks = [...looks, { ...mine }];
    this.time = 0;
    this.rain = false;
    this.ground = []; // món đồ nằm chờ dưới đất: { k, x, y, z, a }
    const n = N + 1,
      two = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const inst = (fn, k, mat = MAT.solid, sh = true) => {
      const m = new THREE.InstancedMesh(make(fn).geometry(), mat, k);
      m.castShadow = sh;
      m.receiveShadow = sh;
      m.frustumCulled = false;
      this.g.add(m);
      return m;
    };
    /*
     * Mỗi bộ phận là một hình nhân ra nhiều bản. Ai đang hiện ra thì xếp dồn lên đầu hàng, người đang ở trong nhà
     * không tốn công vẽ. at[chỗ] là người đang đứng ở chỗ đó, đổi người thì mới phải tô màu lại.
     */
    this.b = {};
    for (const k in FORM)
      this.b[k] = inst(
        FORM[k],
        PAIR.includes(k) ? n * 2 : n,
        k === 'mieng' || k === 'may' ? two : MAT.solid,
        !['mat', 'mieng', 'may'].includes(k),
      );
    this.at = Array(n).fill(-1);
    /* Tóc, nón, quần áo riêng: chỉ người nào có mới tốn một chỗ, người chơi luôn có chỗ để thay đồ */
    this.o = {};
    this.own = Array.from({ length: n }, () => []);
    const opt = (set, key, of) => {
      for (const k in set) {
        const who = this.looks.map((l, i) => i).filter(i => i === N || of(this.looks[i], k)),
          o = { m: inst(set[k], who.length, THIN.includes(k) ? two : MAT.solid), key, k, n: 0, at: Array(who.length).fill(-1) };
        this.o[key + k] = o;
        for (const i of who) this.own[i].push(o);
      }
    };
    opt(HAIR, 'toc.', (l, k) => l.toc === k);
    opt(HAT, 'non.', (l, k) => l.non === k);
    opt(WEAR, '', (l, k) => !!l[k]);
    for (const { m } of [...Object.values(this.b).map(m => ({ m })), ...Object.values(this.o)]) m.setColorAt(0, col.set(W));
    this.prop = {};
    for (const k in PROP) {
      this.prop[k] = inst(PROP[k], k === 'du' || k === 'xe' ? n : 24);
      this.prop[k].count = 0;
    }
    this.p = Array.from({ length: n }, (_, i) => ({
      i,
      x: 0,
      y: 0.15,
      z: 0,
      a: 0,
      hide: true,
      act: 'dung',
      v: 0,
      ph: R(3, i) * 6.28,
      sit: 0,
      mood: 0,
      brow: 0,
      say: 0,
      look: null,
      P: new Float32Array(NK),
      snap: true,
    }));
  }
  /* Đổi vẻ ngoài của một người, lần vẽ tới sẽ tô lại */
  dress(i, look) {
    if (look) Object.assign(this.looks[i], look);
    for (const { at } of [this, ...this.own[i]]) {
      const slot = at.indexOf(i);
      if (slot >= 0) at[slot] = -1;
    }
  }
  /* Tô màu da, áo, quần của người i vào chỗ slot */
  tint(i, slot) {
    this.at[slot] = i;
    const L = this.looks[i],
      set = (k, v, two) => {
        col.set(v);
        const m = this.b[k];
        if (two) {
          m.setColorAt(slot * 2, col);
          m.setColorAt(slot * 2 + 1, col);
        } else m.setColorAt(slot, col);
        m.instanceColor.needsUpdate = true;
      };
    const sleeve = L.khoac || L.ao,
      leg = L.vay ? L.da : L.dai ? '#f5f2ea' : L.quan;
    set('than', L.ao);
    set('hong', L.vay || (L.dai ? L.ao : L.quan));
    set('bap', sleeve, 1);
    set('cang', L.tay || L.dai || L.khoac ? sleeve : L.da, 1);
    set('dui', leg, 1);
    set('ong', L.coc ? L.da : leg, 1);
    set('dau', L.da);
    set('mat', W);
    set('mieng', W);
    set('may', L.mautoc === '#dcdcd8' ? '#b8b8b4' : L.mautoc);
  }
  /* Người i mặc món o, đặt ở chỗ m */
  wear(o, i, m) {
    const slot = o.n++;
    if (o.at[slot] !== i) {
      o.at[slot] = i;
      o.m.setColorAt(slot, col.set(paint(o, this.looks[i], i)));
      o.m.instanceColor.needsUpdate = true;
    }
    o.m.setMatrixAt(slot, m);
  }
  hold(k, m, tint) {
    const o = this.prop[k];
    if (o.count >= o.instanceMatrix.count) return;
    if (TINT[k]) o.setColorAt(o.count, col.set(TINT[k][tint % TINT[k].length]));
    o.setMatrixAt(o.count++, m);
  }
  step(dt) {
    this.time += dt;
    for (const k in this.prop) this.prop[k].count = 0;
    for (const o of this.ground) this.hold(o.k, J(mP, mI, o.x, o.y + (FOOT[o.k] || 0) * BIG, o.z, 0, o.a, 0, BIG), 0);
    for (const q in this.o) this.o[q].n = 0;
    const k = 1 - Math.exp(-dt * 11);
    let n = 0;
    for (const p of this.p) {
      if (p.hide || p.veil || p.out) {
        p.snap = true;
        if (p.say > 0) p.say -= dt;
        continue;
      }
      if (this.at[n] !== p.i) this.tint(p.i, n);
      this.pose(p, dt, p.snap ? 1 : k, n++);
      p.snap = false;
    }
    const show = (m, count) => {
      m.count = count;
      m.visible = count > 0; // không ai mặc, không ai cầm thì khỏi vẽ
      send(m.instanceMatrix, 16, count);
    };
    for (const q in this.b) show(this.b[q], PAIR.includes(q) ? n * 2 : n);
    for (const q in this.o) show(this.o[q].m, this.o[q].n);
    for (const q in this.prop) {
      const m = this.prop[q];
      show(m, m.count);
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }
  /* slot: người này đang xếp thứ mấy trong hàng */
  pose(p, dt, k, slot) {
    const { i, P } = p,
      L = this.looks[i],
      t = this.time + p.ph * 3,
      walk = !p.ride && p.v > 0.06,
      run = Math.min(1, Math.max(0, (p.v - 2.1) / 1.1)),
      z = L.cao;
    T.fill(0);
    T[K.lean] = L.gia * 0.16;
    T[K.smile] = p.mood;
    T[K.brow] = p.brow;
    /* Phần dưới: đi, ngồi, đứng */
    const sit = p.ride ? 0.29 : p.sit;
    if (walk) {
      p.step = (p.step || 0) + ((p.v * dt) / (0.58 * z * (1 + run * 0.5))) * 6.2832;
      const f = p.step,
        A = Math.min(1, 0.35 + p.v * 0.42) * (0.56 + run * 0.4);
      T[K.hl] = -s(f) * A;
      T[K.hr2] = s(f) * A;
      T[K.kl] = 0.08 + Math.max(0, c(f)) * (0.75 + run * 0.8) * A * 1.4;
      T[K.kr] = 0.08 + Math.max(0, -c(f)) * (0.75 + run * 0.8) * A * 1.4;
      T[K.y] = -0.012 + ab(c(f)) * (0.016 + run * 0.03);
      T[K.lean] += 0.04 + run * 0.16;
      T[K.tw] = s(f) * 0.1;
    } else if (sit) {
      T[K.y] = sit / z + 0.045 - HY;
      const g = Math.min(1, (sit / z + 0.045) / HY),
        b = Math.asin(1 - g) + 0.06;
      T[K.hl] = -1.5;
      T[K.hr2] = -1.44;
      T[K.kl] = p.ride ? 1.25 : 1.5 - (g < 0.4 ? 0.2 : 0);
      T[K.kr] = p.ride ? 1.2 : 1.42;
      if (b > 1.6) T[K.kl] = 1.1;
    }
    /* Phần trên: việc đang làm */
    let act = p.act || 'dung';
    if (p.say > 0) {
      p.say -= dt;
      if (act === 'dung' || act === 'nghe' || act === 'tay' || act === 'khoanh' || act === 'nghi') act = 'noi';
      T[K.talk] = 1;
    }
    if (p.ride) act = 'xe';
    const fy = T[K.y],
      fl = [T[K.hl], T[K.kl], T[K.hr2], T[K.kr]];
    if (walk && !['mang', 'gio', 'dt', 'buon', 'khoc', 'so'].includes(act)) {
      const f = p.step;
      T[K.lx] = s(f) * (0.5 + run * 0.5);
      T[K.rx] = -s(f) * (0.5 + run * 0.5);
      T[K.lz] = 0.09;
      T[K.rz] = -0.09;
      T[K.le] = -0.3 - run * 1.1;
      T[K.re] = -0.3 - run * 1.1;
      if (act === 'cai') T[K.brow] = 1;
    } else UP[act](T, t, p);
    if (walk || sit) {
      T[K.y] = fy;
      [T[K.hl], T[K.kl], T[K.hr2], T[K.kr]] = fl;
      if (act === 'cay') T[K.lean] = 0.1;
    }
    if (sit && act === 'dung') {
      T[K.lx] = T[K.rx] = -0.55;
      T[K.le] = T[K.re] = -0.75;
      T[K.lz] = 0.02;
      T[K.rz] = -0.02;
    }
    const wet =
      this.rain &&
      !p.dry &&
      !L.mua &&
      !p.ride &&
      !sit &&
      ['dung', 'noi', 'nghe', 'tay', 'khoanh', 'gio', 'nghi'].includes(act) &&
      !(walk && run > 0.3);
    if (wet) {
      T[K.rx] = -0.9;
      T[K.re] = -1.75;
      T[K.rz] = -0.05;
    }
    if (p.look) {
      const d = wrap(Math.atan2(p.look.x - p.x, p.look.z - p.z) - p.a);
      if (ab(d) < 2.1) {
        const e = clamp(d, -1.05, 1.05);
        T[K.hy] = e * 0.82;
        T[K.tw] += e * 0.22;
        T[K.hp] = T[K.hp] * 0.4 + (p.look.h || 0);
      }
    }
    T[K.hp] -= L.gia * 0.12 + T[K.lean] * (act === 'cay' ? 0 : 0.5);
    for (let q = 0; q < NK; q++) P[q] += (T[q] - P[q]) * (q >= K.hl && q <= K.kr && walk ? Math.max(k, 0.6) : k);

    /* Ghép khớp */
    J(m0, mI, p.x, p.y, p.z, 0, p.a, 0, z);
    if (p.ride) this.hold('xe', J(mP, m0, 0, 0, 0, 0, 0, 0, 1.08 / z), i);
    J(mH, m0, 0, HY + P[K.y] + (p.ride ? 0.02 : 0), p.ride ? -0.1 : 0, 0, 0, P[K.roll]);
    const b = this.b,
      put = (o, m) => b[o].setMatrixAt(slot, m),
      fat = L.map;
    put('hong', J(mP, mH, 0, 0, 0, 0, 0, 0, fat, 1, fat));
    J(mR, mH, 0, 0, 0, P[K.lean], P[K.tw], 0);
    put('than', J(mP, mR, 0, 0, 0, 0, 0, 0, fat, 1, fat));
    const kid = 1 + Math.max(0, 1 - z) * 0.55;
    J(mD, mR, 0, 0.348 + (kid - 1) * 0.09, 0.006, P[K.hp], P[K.hy], P[K.hr], kid);
    put('dau', mD);
    const blink = (t * 0.27 + p.ph) % 1 < 0.028 || p.act === 'khoc' ? 0.12 : 1;
    put('mat', J(mP, mD, 0, 0.012, 0, 0, 0, 0, 1, blink, 1));
    const talk = P[K.talk] > 0.3 || P[K.open] > 0.3,
      open = talk ? 0.9 + ab(s(t * 12.7) + s(t * 7.9)) * 1.5 * Math.max(P[K.talk], P[K.open]) : 1,
      sm = P[K.smile];
    put(
      'mieng',
      J(
        mP,
        mD,
        0,
        -0.046 - (sm < 0 ? 0.004 : 0),
        0,
        0,
        0,
        0,
        talk ? 0.72 : 0.85 + ab(sm) * 0.3,
        talk ? open : sm * 1.25 + (sm >= 0 ? 0.28 : -0.28),
        1,
      ),
    );
    put('may', J(mP, mD, 0, 0.043 + P[K.brow] * -0.005, 0, 0, 0, 0, 1, P[K.brow] * 1.5 + (P[K.brow] >= 0 ? 0.42 : -0.42), 1));
    for (const o of this.own[i]) {
      if (o.key === 'toc.' ? L.toc !== o.k : o.key === 'non.' ? L.non !== o.k || (wet && o.k !== 'la') : !L[o.k]) continue;
      let m = mD;
      if (o.key || ON_HEAD.includes(o.k)) {
        if (o.key === 'toc.' && TALL.includes(o.k) && COVER[L.non] && !(wet && L.non !== 'la'))
          m = J(mP, mD, 0, 0, 0, 0, 0, 0, 1, COVER[L.non], 1);
      } else if (o.k === 'dai')
        m = J(mP, mH, 0, 0, 0, sit ? -0.5 : s(p.step || 0) * (walk ? 0.12 : 0), 0, 0, fat, sit ? 0.5 : 1, fat);
      else if (ON_HIP.includes(o.k)) m = J(mP, mH, 0, 0, 0, sit ? -0.95 : 0, 0, 0, fat, sit ? 0.8 : 1, fat);
      else if (o.k === 'canh' || o.k === 'vien')
        m = J(mP, mR, 0, 0.13, -0.07 * fat, 0.06, 0, 0, 0.8 + s(t * (walk ? 9 : 2.4)) * 0.2, 1, 1);
      else m = J(mP, mR, 0, 0, 0, 0, 0, 0, fat, 1, fat);
      this.wear(o, i, m);
    }
    for (const [sd, a, ho, kn, sh, sz, el] of [
      [0, 1, K.hl, K.kl, K.lx, K.lz, K.le],
      [1, -1, K.hr2, K.kr, K.rx, K.rz, K.re],
    ]) {
      J(mA, mH, a * 0.044 * fat, -0.01, 0, P[ho], 0, a * (p.ride ? 0.22 : 0.03));
      b.dui.setMatrixAt(slot * 2 + sd, mA);
      J(mB, mA, 0, -0.168, 0, P[kn], 0, 0, L.coc ? 0.88 : 1, 1, L.coc ? 0.94 : 1); // mặc quần lửng thì cẳng chân gọn lại cho lọt trong ống quần
      b.ong.setMatrixAt(slot * 2 + sd, mB);
      J(mA, mR, a * 0.098 * fat, 0.2, 0, P[sh], 0, P[sz]);
      b.bap.setMatrixAt(slot * 2 + sd, mA);
      J(mB, mA, 0, -0.118, 0, P[el]);
      b.cang.setMatrixAt(slot * 2 + sd, mB);
      if (sd) mF.copy(mB);
    }
    /* Đồ cầm trên tay */
    const h = p.item || (act === p.act ? HOLD[act] : null);
    if (h && !p.ride) {
      if (h === 'choi') J(mP, mR, -0.02, 0.0, 0.24, -0.35 - P[K.lean], 0, 0.1);
      else if (h === 'cheo') J(mP, mR, -0.05, -0.02, 0.25, -0.55 - P[K.lean] + P[K.rx] * 0.35, 0, 0.12);
      else if (CHEST.includes(h)) J(mP, mR, 0, h === 'sach' ? 0.13 : 0.1, 0.19, -P[K.lean] + (h === 'sach' ? -0.5 : 0));
      else if (h === 'can') J(mP, mR, -0.03, 0.08, 0.16);
      else if (h === 'dan') J(mP, mR, -0.03, 0.06, 0.11, 0, 0, 1.15);
      else J(mP, mF, 0, -0.13, 0, h === 'gio' ? -P[K.rx] - P[K.re] : 1.4);
      this.hold(h, mP, i);
    }
    if (wet && L.non !== 'la') this.hold('du', J(mP, m0, -0.07, 0.5, 0.1, 0.06, 0, 0), i);
  }
}
