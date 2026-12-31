// Một ván chơi: hai dòng thời gian (A không có bạn, B có bạn), ngày giờ, và danh sách việc bạn đã làm.
import { Timeline } from './sim/timeline.js';
import { actKey } from './sim/acts.js';
import { R } from './sim/rng.js';
import { alts, line, plain } from './sim/text.js';
import { leave, settle } from './sim/settle.js';
import { byName } from '../data/residents.js';

const KEY = 'thi-tran-canh-buom';
export const DEFAULT_SEED = 58,
  WAKE = 6,
  SLEEP = 22;
const QUIET = ['ke', 'ram', 'ban', 'doi']; // những sự kiện nhỏ, không đáng báo riêng

export class Game {
  constructor(seed = DEFAULT_SEED) {
    this.seed = seed;
    this.A = this.B = new Timeline(seed);
    const quarrel = 5 + Math.floor(R(seed, 'lanminh') * 4),
      wedding = this.A.world(4).wed[0]?.day ?? 9;
    this.day0 = Math.max(4, Math.min(quarrel - 1, wedding - 3)); // bạn tới trước vụ cãi nhau một ngày
    this.day = this.day0;
    this.hour = WAKE;
    this.log = []; // các lựa chọn của bạn, theo thứ tự
    this.echo = []; // những chuyện xảy ra vì bạn
    this.me = null;
    this.sync();
  }
  get h() {
    return Math.min(23, Math.floor(this.hour));
  }
  get stay() {
    return this.day - this.day0 + 1;
  } // ngày thứ mấy bạn ở đây
  get flags() {
    return this.S.me?.f || {};
  }
  get money() {
    return this.S.me?.$ ?? 0;
  }
  sync() {
    this.S = settle(this.B.world(this.day, this.h + 1));
    this.SA = this.A === this.B ? this.S : settle(this.A.world(this.day, this.h + 1));
  }

  /* Bạn vừa xuống xe */
  arrive(me) {
    this.me = me;
    const act = {
      s: 'den',
      fx: [['den', { ten: me.ten, g: me.g }]],
      txt: 'Bạn xuống xe ở bến, kéo theo một cái vali.',
      tag: '',
      w: 30,
      pl: 'ben',
    };
    this.B = this.A.fork(this.day0, actKey(this.day0, WAKE, 0), act);
    this.jump(this.day0, WAKE);
  }

  /* Làm một việc: ghi vào dòng có bạn rồi chạy lại từ đầu ngày */
  act(o) {
    const h = this.h;
    let n = 0;
    while (this.B.over[actKey(this.day, h, n)]) n++;
    const key = actKey(this.day, h, n),
      val = { s: o.s, c: this.why(o.because), who: o.who || [], fx: o.fx || [], txt: o.txt || '', tag: o.tag || '', pl: o.pl };
    if (o.w) val.w = o.w;
    if (o.h) val.h = o.h;
    this.B = this.B.fork(this.day, key, val);
    const stop = (o.fx || []).filter(f => f[0] === 'ngan').flatMap(f => this.prevent(byName[f[1]], byName[f[2]]));
    this.sync();
    const pair = (o.fx || []).find(f => f[0] === 'doi'); // lựa chọn này làm nên một đôi thì nhớ là đôi nào
    if (!o.quiet)
      this.log.push({
        key,
        keys: stop,
        s: o.s,
        c: o.c,
        day: this.day,
        hour: h,
        txt: o.txt || '',
        tag: o.tag || '',
        thu: o.thu || '',
        ten: o.ten || '',
        doi: pair?.slice(1),
      });
    return key;
  }
  /* Hóa giải trước: trong vài ngày tới hai người này không cãi nhau nữa */
  prevent(a, b, days = 3) {
    const keys = [];
    for (let k = 0; k < 4; k++) {
      let e = null;
      for (let d = this.day; d <= this.day + days && !e; d++)
        e = this.B.events(d).find(e => e.t === 'cai' && e.who.includes(a) && e.who.includes(b) && (d > this.day || e.h > this.h));
      if (!e) break;
      this.B = this.B.fork(e.d, e.key, 'tranh');
      keys.push(e.key);
    }
    return keys;
  }
  /* Đổi hướng một chuyện đang xảy ra thật trong thị trấn */
  turn(e, alt, o) {
    this.B = this.B.fork(e.d, e.key, alt);
    this.sync();
    this.log.push({
      key: e.key,
      alt,
      s: 'song',
      day: this.day,
      hour: this.h,
      txt: o.txt,
      tag: o.tag || '',
      thu: o.thu || '',
      ten: o.ten || '',
    });
  }
  why(keys) {
    return (keys || []).map(k => this.event(k)?.id).filter(Boolean);
  }
  /* Sự kiện trong dòng có bạn ứng với một mã */
  event(key) {
    if (key[0] !== '@') return this.B.log.find(e => e.key === key);
    const [, d, h, n] = key.split('|').map(Number);
    return this.B.log.filter(e => e.t === 'ban' && e.d === d && e.h === h)[n];
  }
  done(id) {
    return this.log.some(l => l.s === id);
  }
  pick(id) {
    return this.log.find(l => l.s === id)?.c;
  }

  /* Sang giờ kế tiếp */
  next() {
    if (this.h >= 23) {
      this.day++;
      this.hour = 0;
      this.sync();
      return;
    }
    this.hour = this.h + 1;
    this.B.step(leave(this.S));
    settle(this.S);
    if (this.A !== this.B) {
      this.A.step(leave(this.SA));
      settle(this.SA);
    } else this.SA = this.S;
  }
  jump(day, hour) {
    this.day = day;
    this.hour = hour;
    this.sync();
  }
  /* Những chuyện xảy ra trong một giờ, ở cả hai dòng */
  events(day = this.day, h = this.h) {
    const at = tl => tl.events(day).filter(e => e.h === h);
    return { b: at(this.B), a: this.A === this.B ? [] : at(this.A) };
  }
  /* Chuyện nào có vì bạn, chuyện nào mất đi vì bạn */
  compare(day = this.day, h = this.h) {
    const { a, b } = this.events(day, h),
      ka = new Set(a.map(e => e.key)),
      kb = new Set(b.map(e => e.key)),
      out = [];
    for (const e of b) {
      if (ka.has(e.key) || QUIET.includes(e.t)) continue;
      const m = this.B.mine(e.id);
      if (m && m !== e.id) out.push({ e, src: this.B.ev(m), w: e.w + 20, side: 'b' });
    }
    for (const e of a) if (!kb.has(e.key) && e.w >= 22 && !QUIET.includes(e.t)) out.push({ e, w: e.w, side: 'a' });
    return out.sort((x, y) => y.w - x.w);
  }
  text(x) {
    return line(x.side === 'b' ? this.B : this.A, x.e);
  }
  alts(e) {
    return alts(this.B, e).map(a => ({ ...a, h: plain(a.h), n: plain(a.n) }));
  }

  /* Quay lại trước một lựa chọn để thử hướng khác */
  rewind(k) {
    const l = this.log[k],
      drop = new Set(this.log.slice(k).flatMap(x => [x.key, ...(x.keys || [])]));
    const own = l.key[0] === '@' ? +l.key.split('|')[3] : 99;
    const later = q => {
      // cả những việc nhỏ không ghi sổ, làm sau lựa chọn đó
      if (q[0] !== '@') return false;
      const [, d, h, n] = q.split('|').map(Number);
      return d > l.day || (d === l.day && (h > l.hour || (h === l.hour && n >= own)));
    };
    const over = Object.fromEntries(Object.entries(this.B.over).filter(([q]) => !drop.has(q) && !later(q)));
    this.B = new Timeline(this.seed, over, { tl: this.B, day: l.day });
    this.log = this.log.slice(0, k);
    this.echo = this.echo.filter(e => e.day < l.day || (e.day === l.day && e.h < l.hour));
    this.jump(l.day, l.hour);
    return l;
  }

  /* Lưu trong trình duyệt của người chơi, không gửi đi đâu */
  save(extra = {}) {
    try {
      localStorage.setItem(
        KEY,
        JSON.stringify({
          v: 2,
          seed: this.seed,
          over: this.B.over,
          day: this.day,
          hour: this.hour,
          me: this.me,
          log: this.log,
          echo: this.echo.slice(-60),
          stay: this.stay,
          ...extra,
        }),
      );
    } catch {
      /* trình duyệt chặn lưu thì thôi */
    }
  }
  static saved() {
    try {
      const o = JSON.parse(localStorage.getItem(KEY));
      return o?.v === 2 && o.me ? o : null;
    } catch {
      return null;
    }
  }
  static clear() {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* như trên */
    }
  }
  static load(o) {
    const g = new Game(o.seed);
    g.B = new Timeline(o.seed, o.over);
    Object.assign(g, { me: o.me, log: o.log, echo: o.echo || [] });
    g.jump(o.day, o.hour);
    return g;
  }
}
