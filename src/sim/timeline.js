// Dòng thời gian: lưu ảnh chụp đầu mỗi ngày, tạo nhánh bằng cách chạy lại từ ngày bị đổi.
import { newWorld, stepHour } from './sim.js';
import { runActs } from './acts.js';
export class Timeline {
  constructor(seed, over = {}, from) {
    this.seed = seed;
    this.over = over;
    this.snaps = [null, null];
    this.log = [];
    this.idx = new Map();
    if (from) {
      const { tl, day } = from;
      this.snaps = tl.snaps.slice(0, day + 1);
      this.push(tl.log.filter(e => e.d < day));
    } else this.snaps[1] = JSON.stringify(newWorld(seed));
  }
  push(es) {
    for (const e of es) {
      this.log.push(e);
      this.idx.set(e.id, e);
    }
  }
  get ready() {
    return this.snaps.length - 1;
  } // ngày xa nhất đã có ảnh chụp đầu ngày
  /* Chạy cho tới khi có đủ mọi ngày trước ngày này. see(S) được gọi sau mỗi giờ, nếu cần nhìn lúc đang chạy */
  ensure(day, see) {
    while (this.ready < day) {
      const S = JSON.parse(this.snaps[this.ready]),
        io = { over: this.over, log: [], acts: runActs },
        d = S.day;
      while (S.day === d) {
        stepHour(S, io);
        see?.(S);
      }
      this.push(io.log);
      this.snaps.push(JSON.stringify(S));
    }
    return this;
  }
  /* Thế giới tại một ngày giờ. h là số giờ đã chạy xong. */
  world(day, h = 0) {
    this.ensure(day);
    const S = JSON.parse(this.snaps[day]);
    while (S.hour < h && S.day === day) this.step(S);
    return S;
  }
  step(S) {
    this.ensure(S.day + 1);
    stepHour(S, { over: this.over, log: [], acts: runActs });
  }
  ev(id) {
    return this.idx.get(id);
  }
  events(day, h = 99) {
    this.ensure(day + 1);
    return this.log.filter(e => e.d === day && e.h <= h);
  }
  /* Việc gần nhất do bạn làm đã dẫn tới sự kiện này, nếu có */
  mine(id) {
    const memo = (this._y ??= new Map()),
      go = n => {
        if (memo.has(n)) return memo.get(n);
        memo.set(n, 0);
        const e = this.ev(n);
        let r = 0;
        if (e) {
          if (e.t === 'ban' || e.t === 'doi') r = n;
          else
            for (const c of e.c) {
              const q = go(c);
              if (q > r) r = q;
            }
        }
        memo.set(n, r);
        return r;
      };
    return go(id);
  }
  fork(day, key, alt) {
    this.ensure(day);
    return new Timeline(this.seed, { ...this.over, [key]: alt }, { tl: this, day });
  }
  /* Danh sách quán theo số hiệu, tính tới ngày xa nhất đã chạy */
  biz() {
    if (this._bd !== this.ready) {
      this._bd = this.ready;
      this._b = JSON.parse(this.snaps[this.ready]).b;
    }
    return this._b;
  }
  /* Dò ngược: đường nguyên nhân dài nhất dẫn tới sự kiện này */
  back(id) {
    const memo = (this._m ??= new Map()),
      go = n => {
        if (memo.has(n)) return memo.get(n);
        let best = [];
        for (const c of this.ev(n)?.c || []) {
          const p = go(c);
          if (p.length > best.length) best = p;
        }
        const r = [...best, n];
        memo.set(n, r);
        return r;
      };
    return go(id);
  }
  after(id, day, h) {
    return this.log.filter(e => e.c.includes(id) && (e.d < day || (e.d === day && e.h <= h)));
  }
  /* Chuỗi nguyên nhân dài nhất từ gốc tới sự kiện */
  chain(id, root) {
    const memo = new Map(),
      go = n => {
        if (n === root) return [root];
        if (n < root || memo.has(n)) return memo.get(n) || null;
        memo.set(n, null);
        const e = this.ev(n);
        let best = null;
        if (e)
          for (const c of e.c)
            if (c < n) {
              const p = go(c);
              if (p && (!best || p.length > best.length)) best = p;
            }
        const r = best && [...best, n];
        memo.set(n, r);
        return r;
      };
    return go(id);
  }
}
