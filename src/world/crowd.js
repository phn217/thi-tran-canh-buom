// Đám đông: ai đứng ở đâu, đi đường nào, đang làm gì, nói chuyện với ai.
import { CAST, NATIVES, byName } from '../../data/residents.js';
import { KINDS } from '../../data/shops.js';
import { HABITS } from '../../data/habits.js';
import { isOut, slotOf } from '../sim/outing.js';
import { R } from '../sim/rng.js';
import { inOldTown } from './area.js';
import { PIER } from './map.js';
import { groundY } from './ground.js';
import { findPath } from './path.js';
import { villageKey } from './villages.js';
import { route } from './route.js';
import { shaded } from './solid.js';
import { spot, SITTING } from './spots.js';
import { ME, turn } from './util.js';

const STALL = ['rau', 'ca', 'thit', 'traicay', 'trau'],
  bossOf = (S, i) => (S.p[i].boss >= 0 ? S.b[S.p[i].boss] : null);
/* Đang đứng bán hay phụ bán, trong giờ mở cửa. Nhiều người ở luôn trên lầu của quán, hết giờ thì coi như đang ở nhà */
export const working = (S, i) => {
  const b = bossOf(S, i);
  if (!b?.open) return false;
  const h = (S.hour + 23) % 24,
    [from, to] = KINDS[b.k].hrs;
  return h >= from && h < to && S.p[i].pl === (b.lot >= 0 ? 'l' + b.lot : 'sap');
};
const FREE = ['dung', 'tay', 'khoanh', 'gio']; // những dáng rảnh tay
/* Đi ở đây thì theo đường phố là tới. Ra ngoài Phố Cũ, khỏi hai con đường lớn thì phải dò lối */
const onStreets = p => inOldTown(p.x, p.z) || Math.min(Math.abs(p.x), Math.abs(p.z)) < 1.6;

export class Crowd {
  constructor(people) {
    this.P = people;
    this.p = people.p;
    this.time = 0;
    this.pace = 20;
    this.onArrive = null;
    this.shown = () => true; // chỗ này có đang hiện ra trên màn hình không
    this.lost = []; // những người đang chờ dò lối, mỗi khung hình dò cho một người
    this.chat = []; // các cặp người vùng khác đang đứng nói chuyện với nhau
    this.s = CAST.map((_, i) => ({
      i,
      pl: '',
      slot: -1,
      goal: null,
      path: null,
      wait: 0,
      held: false,
      mate: -1,
      act: 'dung',
      item: null,
      side: i % 2 ? 1 : -1,
      off: 0,
    }));
  }
  /* Chia chỗ: ai đang ở đó thì giữ chỗ, người mới tới lấy chỗ trống nhỏ nhất */
  seats(S) {
    const used = {},
      h = (S.hour + 23) % 24,
      role = S.p.map((p, i) => (working(S, i) ? (bossOf(S, i).owner === i ? 'chu' : 'lam') : '')),
      key = i => (i < NATIVES ? S.p[i].pl + role[i] : villageKey(S.p[i].pl)),
      take = (k, s) => {
        const u = (used[k] ??= new Set());
        if (u.has(s)) return false;
        u.add(s);
        return true;
      };
    const slot = S.p.map((p, i) => {
      const s = this.s[i];
      return s.pl === p.pl && s.slot >= 0 && s.role === role[i] && take(key(i), s.slot) ? s.slot : -1;
    });
    return S.p.map((p, i) => {
      let k = slot[i];
      if (k < 0) {
        k = 0;
        while (!take(key(i), k)) k++;
      }
      const lot = p.pl[0] === 'l' ? +p.pl.slice(1) : -1,
        b = lot >= 0 ? S.b.find(b => b.lot === lot && b.open) : null;
      let inside = false,
        n = k;
      if (lot >= 0) inside = !role[i] && (!b || k > 7 || h < KINDS[b.k].hrs[0] || h >= KINDS[b.k].hrs[1] || p.pl === p.home);
      if (p.pl === 'truong') inside = ![6, 7, 10, 13, 15, 16].includes(h) && !(CAST[i].age < 18 && h > 16);
      if (p.pl === 'sap') {
        const kb = bossOf(S, i);
        n = kb && STALL.includes(kb.k) ? STALL.indexOf(kb.k) : k;
      }
      if (p.pl[0] === 'f' && h < 6) inside = true;
      return {
        pl: p.pl,
        slot: k,
        role: role[i],
        kind: b?.k,
        ...(inside && p.pl[0] === 'f' ? spot(p.pl.slice(1), 0) : spot(p.pl, n, { role: role[i], kind: b?.k, inside })),
      };
    });
  }
  /* Việc đang làm khi đã tới nơi: theo chỗ đứng, theo thói quen riêng, theo giờ */
  habit(S, i, g) {
    const h = (S.hour + 23) % 24,
      H = HABITS[CAST[i].short],
      own = H?.[g.pl === 'sap' ? 'cho' : g.pl[0]] || H?.[g.pl];
    if (own && !g.role) return own;
    if (g.act) return g.act === 'an' && R(S.seed, S.day, h, i, 'mon') < 0.3 ? 'dt' : g.act;
    if (g.pl === 'ao' && h < 7 && !g.sit) return 'duc';
    if (S.p[i].mood < -45) return 'buon';
    if (g.pl === 'cho') return R(3, i, 'gio') < 0.6 ? 'gio' : 'dung';
    const q = R(S.seed, S.day, h, i, 'viec');
    if (g.sit) return q < 0.25 ? 'doc' : q < 0.45 ? 'dt' : 'dung';
    return q < 0.1 ? 'dt' : q < 0.24 ? 'tay' : q < 0.36 ? 'khoanh' : 'dung';
  }
  settle(S, i, g) {
    const s = this.s[i];
    let act = this.habit(S, i, g),
      item = null;
    if (act === 'cau' && i < NATIVES && !isOut(g.pl)) {
      Object.assign(g, { x: PIER.x1 - 0.12, z: 6.62, a: Math.PI / 2, sit: 0 });
    }
    if (Array.isArray(act)) [act, item] = act;
    Object.assign(s, { pl: g.pl, slot: g.slot, role: g.role, goal: g, act, item, mate: -1 });
  }
  /* Hai người ở gần nhau thì trò chuyện. Ai rảnh tay thì quay vào nhau, ai đang làm thì vừa làm vừa nói */
  pairs() {
    const by = {};
    this.chat = [];
    this.s.forEach(s => {
      if (!s.goal || s.goal.hide) return;
      const vung = isOut(s.pl) ? slotOf(s.pl).k : CAST[s.i].vung,
        free = !s.goal.sit && !s.role && FREE.includes(s.act);
      if (vung || free) (by[vung || s.pl] ??= []).push({ ...s, vung, free, s });
    });
    for (const pl in by) {
      const L = by[pl];
      while (L.length > 1) {
        const a = L.shift();
        let best = -1,
          d = a.vung ? 2.4 : 1.5;
        L.forEach((b, k) => {
          const q = Math.hypot(a.goal.x - b.goal.x, a.goal.z - b.goal.z);
          if (q < d) {
            d = q;
            best = k;
          }
        });
        if (best < 0) continue;
        const b = L.splice(best, 1)[0];
        if (a.free && b.free && d < 1.5) {
          a.s.mate = b.i;
          b.s.mate = a.i;
        }
        if (a.vung) this.chat.push({ a: a.i, b: b.i, k: CAST[a.i].age < 18 && CAST[b.i].age < 18 ? 'tre' : 'chuyen' });
      }
    }
  }
  /* Đặt mọi người vào chỗ ngay lập tức */
  snap(S) {
    this.lost = [];
    this.seats(S).forEach((g, i) => {
      if (this.s[i].held) return;
      this.settle(S, i, g);
      this.drop(i, this.s[i].goal);
    });
    this.pairs();
    this.moods(S);
  }
  /* Đặt một người vào chỗ g ngay, khỏi đi */
  drop(i, g) {
    this.s[i].path = null;
    Object.assign(this.p[i], {
      x: g.x,
      z: g.z,
      a: g.a,
      y: g.y ?? groundY(g.x, g.z),
      hide: !!g.hide,
      v: 0,
      ride: false,
      sit: g.sit || 0,
      snap: true,
    });
  }
  /* Sang giờ mới: ai đổi chỗ thì bắt đầu đi */
  go(S) {
    this.seats(S).forEach((g, i) => {
      const s = this.s[i],
        same = s.pl === g.pl && s.slot === g.slot && s.role === g.role;
      if (s.held) {
        s.later = g;
        return;
      }
      this.settle(S, i, g);
      if (same && !s.path) {
        const p = this.p[i];
        if (Math.hypot(p.x - s.goal.x, p.z - s.goal.z) < 0.3) {
          p.hide = !!g.hide;
          return;
        }
      }
      const wait = R(S.seed, S.day, S.hour, i, 'cho') * Math.min(4, this.pace * 0.25);
      if (i < NATIVES && onStreets(this.p[i]) && onStreets(s.goal) && !isOut(s.pl)) this.walk(i, s.goal, { wait });
      else if (this.shown(this.p[i].x, this.p[i].z) || this.shown(s.goal.x, s.goal.z)) this.seek(i, s.goal, wait);
      else this.drop(i, s.goal); // không ai thấy thì tới luôn
    });
    this.pairs();
    this.moods(S);
  }
  moods(S) {
    S.p.forEach((q, i) => {
      const p = this.p[i];
      p.mood = Math.max(-1, Math.min(1, q.mood / 45 + 0.15));
      p.brow = q.mood < -35 ? -0.7 : 0;
    });
  }
  /* Xếp hàng chờ dò lối. Trong lúc chờ thì đứng yên chỗ cũ */
  seek(i, to, wait) {
    this.s[i].path = { wait: Infinity };
    this.lost = this.lost.filter(o => o.i !== i);
    this.lost.push({ i, to, wait });
  }
  walk(i, to, { wait = 0, run = false } = {}) {
    const p = this.p[i],
      s = this.s[i],
      from = { x: p.x, z: p.z, via: s.from },
      far = Math.hypot(to.x - p.x, to.z - p.z),
      age = CAST[i].age,
      ride = age >= 18 && age < 62 && far > 15 && !run,
      o = ride ? 0.45 : 1.42,
      streets = i < NATIVES && onStreets(p) && onStreets(to) && !isOut(s.pl),
      way = streets ? route(from, to, s.side * o, (i >> 1) % 2 ? o : -o) : findPath(p, to) || (far < 1.2 && [to]);
    if (!way) {
      this.drop(i, to);
      return;
    }
    const pts = [from, ...way];
    let len = 0;
    for (let k = 1; k < pts.length; k++) len += Math.hypot(pts[k].x - pts[k - 1].x, pts[k].z - pts[k - 1].z);
    s.from = to.via;
    s.path = {
      pts,
      k: 1,
      wait,
      ride,
      run,
      end: to,
      v: Math.max(ride ? 3.6 : run ? 2.9 : 1.02 + (i % 7) * 0.045, len / (this.pace * 0.8)),
    };
  }
  /* Giữ một người đứng lại nói chuyện, nhớ việc họ đang làm */
  hold(i) {
    const s = this.s[i],
      p = this.p[i];
    if (!s.held) {
      s.held = true;
      s.was = { act: s.act, item: s.item };
      s.face = p.a;
    }
    if (s.path) {
      s.path = null;
      p.ride = false;
    }
    p.v = 0;
  }
  /* Mượn một người ra khỏi nếp sinh hoạt để diễn một cảnh, xong thì trả lại */
  take(i, o = {}) {
    const s = this.s[i];
    s.held = true;
    s.path = null;
    s.mate = -1;
    Object.assign(this.p[i], { hide: false, ride: false });
    Object.assign(s, { act: 'dung', item: null, ...o });
    return this.p[i];
  }
  give(i) {
    const s = this.s[i],
      p = this.p[i];
    if (!s.held) return;
    s.held = false;
    p.look = p.item = null;
    if (s.later) {
      Object.assign(s, { goal: s.later, pl: s.later.pl, slot: s.later.slot, role: s.later.role, was: null });
      s.later = null;
    }
    s.act = s.was?.act || s.goal?.act || 'dung';
    s.item = s.was?.item || null;
    s.was = null;
    if (s.goal && Math.hypot(p.x - s.goal.x, p.z - s.goal.z) > 0.1) this.walk(i, s.goal);
  }
  put(i, x, z, a, o = {}) {
    const p = this.take(i, o);
    Object.assign(p, { x, z, a, y: groundY(x, z), sit: o.sit || 0, v: 0, snap: true });
    this.s[i].face = a;
    return p;
  }
  step(dt, me, quick) {
    this.time += dt;
    const o = this.lost.shift();
    if (o && !this.s[o.i].held) this.walk(o.i, o.to, { wait: o.wait });
    const M = this.p[ME];
    for (const s of this.s) {
      const p = this.p[s.i],
        w = s.path;
      if (p.hide && !w) continue;
      if (w) {
        if (w.wait > 0) {
          w.wait -= dt;
          p.v *= 0.8;
          continue;
        }
        if (p.hide) {
          p.hide = false;
          p.snap = true;
        }
        p.sit = 0;
        p.ride = w.ride;
        p.act = s.act === 'gio' ? 'gio' : s.act === 'buon' ? 'buon' : 'dung';
        p.item = null;
        p.look = null;
        let v = w.v,
          t = w.pts[w.k],
          dx = t.x - p.x,
          dz = t.z - p.z,
          d = Math.hypot(dx, dz);
        if (me && !w.ride) {
          const ex = me.x - p.x,
            ez = me.z - p.z,
            e = Math.hypot(ex, ez);
          if (e < 1.1 && d > 0.01 && (ex * dx + ez * dz) / (e * d) > 0.5) {
            const side = ex * dz - ez * dx > 0 ? 1 : -1;
            s.off += (side * 0.75 - s.off) * Math.min(1, dt * 5);
            if (e < 0.42) v *= 0.35;
          } else s.off *= 1 - Math.min(1, dt * 3);
        } else if (me && w.ride) {
          const e = Math.hypot(me.x - p.x, me.z - p.z);
          if (e < 1.3 && (me.x - p.x) * dx + (me.z - p.z) * dz > 0) v *= Math.max(0, (e - 0.5) / 1.2);
        }
        let go = v * dt;
        while (go >= d && w.k < w.pts.length - 1) {
          go -= d;
          p.x = t.x;
          p.z = t.z;
          t = w.pts[++w.k];
          dx = t.x - p.x;
          dz = t.z - p.z;
          d = Math.hypot(dx, dz);
        }
        if (go >= d) {
          p.x = t.x;
          p.z = t.z;
          s.path = null;
          p.v = 0;
          p.ride = false;
          s.off = 0;
          if (w.end.hide) {
            p.hide = true;
          }
          this.onArrive?.(s.i);
          continue;
        }
        const ux = dx / d,
          uz = dz / d;
        p.x += ux * go + uz * s.off * dt * v * 0.8;
        p.z += uz * go - ux * s.off * dt * v * 0.8;
        p.v = quick ? Math.min(v, 2.2) : v;
        p.a = turn(p.a, Math.atan2(dx, dz), Math.min(1, dt * (w.ride ? 6 : 9)));
        p.y += (groundY(p.x, p.z) - p.y) * Math.min(1, dt * 14);
        continue;
      }
      p.v = 0;
      if (s.at !== p.x + p.z) {
        s.at = p.x + p.z;
        p.dry = shaded(p.x, p.z);
      }
      const g = s.goal;
      if (!s.held && g) {
        p.sit = g.sit || 0;
        p.y = g.y ?? groundY(p.x, p.z);
      }
      let a = s.held ? (s.face ?? p.a) : g ? g.a : p.a,
        act = s.act;
      p.item = s.item;
      const m = s.mate >= 0 ? this.s[s.mate] : null,
        q = m && !m.path && !this.p[s.mate].hide ? this.p[s.mate] : null;
      if (q && !s.held) {
        a = Math.atan2(q.x - p.x, q.z - p.z);
        p.look = q;
        if (act !== 'gio')
          act = Math.sin(this.time * 0.42 + Math.min(s.i, s.mate)) * (s.i < s.mate ? 1 : -1) > 0 ? 'noi' : 'nghe';
      } else if (!s.held) {
        const e = me && !['an', 'go', 'cay', 'quet', 'duc', 'khoc'].includes(act) ? Math.hypot(me.x - p.x, me.z - p.z) : 9;
        p.look = e < 1.7 ? M : null;
        if (e < 1 && act === 'dung' && !p.sit) a = Math.atan2(me.x - p.x, me.z - p.z);
      }
      p.act = act;
      p.a = turn(p.a, a, Math.min(1, dt * 5));
    }
  }
  /* Ai đang ở gần một điểm, gần nhất đứng trước */
  near(x, z, r) {
    const L = [];
    for (const s of this.s) {
      const p = this.p[s.i];
      if (p.hide || p.ride) continue;
      const d = Math.hypot(p.x - x, p.z - z);
      if (d < r) L.push([s.i, d]);
    }
    return L.sort((a, b) => a[1] - b[1]);
  }
}
export { byName };
