// Người dựng cảnh: chọn tình huống hợp ngày giờ, mời diễn viên vào chỗ, rồi diễn khi bạn tới gần.
import { SITUATIONS } from '../../data/situations/index.js';
import { LIVE, TOI } from '../../data/situations/song.js';
import { CAST, byName } from '../../data/residents.js';
import { R } from '../sim/rng.js';
import { missing, daysLeft } from '../sim/acts.js';
import { line, plain, cap, tien, P, pron, xung, topicOf } from '../sim/text.js';
import { spot } from '../world/spots.js';
import { anchor, arrange } from './stage.js';
import { parse, words } from './script.js';

const list = v => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
const call = (v, ...a) => (typeof v === 'function' ? v(...a) : v);
const wait = ms => new Promise(r => setTimeout(r, ms));
const nameOf = i => (i === undefined ? '' : plain('x ' + P(i)).slice(2)); // tên giữa câu: "bà Sáu", "Lan"
const MAX = 4, // số cảnh cùng lúc ở Phố Cũ
  EACH = 2, // và ở mỗi vùng chung quanh
  FORCE = 8; // mức ưu tiên chắc chắn xuất hiện

export class Story {
  /* o gồm: game, crowd, walker, cam, ui */
  constructor(o) {
    Object.assign(this, o);
    this.on = []; // các cảnh đang chờ bạn tới
    this.now = null; // cảnh đang diễn
    this.busy = false;
    this.met = {}; // các sự kiện đã dựng cảnh rồi
  }
  get S() {
    return this.game.S;
  }

  /* ---------- Chọn cảnh ---------- */
  fits(s) {
    const G = this.game,
      h = G.h,
      f = G.flags,
      d = list(s.ngay);
    if ((G.done(s.id) && !s.lap) || this.on.some(c => c.s === s)) return false;
    if ((d.length === 1 && G.stay !== d[0]) || (d.length > 1 && (G.stay < d[0] || G.stay > d[1]))) return false;
    if (s.gio && (h < s.gio[0] || h >= s.gio[1])) return false;
    if (list(s.can).some(k => !f[k]) || list(s.tru).some(k => f[k])) return false;
    if (s.vung && !this.ui.known?.(s.vung)) return false;
    if (s.khi && !s.khi(this.S, G)) return false;
    if (list(s.vang).some(n => this.crowd.s[byName[n]].held)) return false;
    return list(s.ai).every(n => {
      const i = byName[n],
        p = this.S.p[i];
      return !p.sick && !p.xa && !this.crowd.s[i].held && (s.ep || p.pl !== 'ngoai');
    });
  }
  /* Gọi khi sang giờ mới */
  hour() {
    const G = this.game,
      h = G.h;
    for (const c of [...this.on]) {
      const over = c.s ? c.s.gio && h >= c.s.gio[1] : h > c.till;
      if (over && c !== this.now) this.drop(c);
    }
    this.refill(true);
    if (h > 6 && h < 21) this.pickLive(G.events().b, LIVE, h);
    if (h >= 18 && h < 21) this.pickLive(G.events(G.day, 21).b, TOI, 20);
    this.ui.marks?.();
  }
  /* Mời thêm cảnh vào thị trấn. Không có full thì chỉ thêm những cảnh nhất định phải có */
  refill(full) {
    const G = this.game,
      rank = s => (s.uu ?? 3) + R(G.seed, G.day, G.h, s.id) * 2.5;
    const pool = SITUATIONS.filter(s => this.fits(s))
      .map(s => [s, rank(s)])
      .sort((a, b) => b[1] - a[1]);
    for (const [s] of pool) {
      const must = (s.uu ?? 3) >= FORCE,
        n = this.on.filter(c => c.s && !c.s.lap && c.s.vung === s.vung).length;
      if (s.vung ? n >= EACH : must ? n >= MAX + 2 : !full || n >= MAX) continue;
      if (this.fits(s)) this.stage(s);
    }
    this.ui.marks?.();
  }
  pickLive(events, table, till) {
    let k = this.on.filter(c => c.live).length;
    for (const e of [...events].sort((a, b) => b.w - a.w)) {
      if (k > 1) break;
      const L = table[e.t],
        who = e.who.slice(0, L?.n || 1);
      if (!L || this.met[e.key] || this.game.log.some(l => l.key === e.key) || (L.khi && !L.khi(e, this.S))) continue;
      if (who.some(i => this.crowd.s[i].held || this.S.p[i].sick)) continue;
      if (this.live(e, L, who, till)) k++;
    }
  }

  /* ---------- Vào chỗ ---------- */
  stage(s) {
    const at = s.noi ? anchor(this.S, s.noi) : null,
      ids = list(s.ai).map(n => byName[n]);
    if (!at) return null;
    if (this.crowded(at)) {
      if ((s.uu ?? 3) < FORCE) return null;
      Object.assign(at, { x: at.x + 1.3 * Math.cos(at.a), z: at.z - 1.3 * Math.sin(at.a) });
    }
    const pos = arrange(at, Math.max(1, ids.length));
    ids.forEach((i, k) => {
      const name = CAST[i].short,
        act = s.dang?.[name] || (ids.length > 1 ? (k % 2 ? 'nghe' : 'noi') : 'dung');
      Object.assign(pos[k], { act, item: s.cam?.[name], sit: s.ngoi?.[name] });
      this.enter(i, pos[k]);
    });
    const away = list(s.vang).map(n => byName[n]);
    for (const i of away) this.crowd.take(i).hide = true;
    const c = { s, ids, away, pos, x: at.x, z: at.z, a: at.a, noi: at.ten, pl: at.pl, vat: s.vat };
    this.on.push(c);
    this.ui.prop?.(c, true);
    return c;
  }
  live(e, L, ids, till) {
    const at = anchor(this.S, L.noi || this.spotOf(e));
    if (!at || this.crowded(at)) return false;
    const pos = arrange(at, ids.length);
    ids.forEach((i, k) => this.enter(i, Object.assign(pos[k], { act: L.dang?.[k] || 'noi', item: L.cam })));
    this.on.push({ live: e, L, ids, pos, x: at.x, z: at.z, a: at.a, noi: at.ten, till });
    this.met[e.key] = 1;
    return true;
  }
  crowded(at) {
    return this.on.some(o => Math.hypot(o.x - at.x, o.z - at.z) < 1.6);
  }
  spotOf(e) {
    const pl = e.pl || '',
      r = R(this.game.seed, e.key, 'cho'),
      half = (a, b) => (r < 0.5 ? a : b);
    if (pl[0] === 'l') {
      const b = this.S.b.find(b => b.open && b.lot === +pl.slice(1));
      return b ? 'quan:' + CAST[b.owner].short : 'ngaba';
    }
    if (/^[hf]/.test(pl)) return 'nha:' + CAST[e.who[0]].short;
    if (/^[vds]\|/.test(pl)) {
      const { x, z, a } = spot(pl);
      return [x, z, a];
    }
    return (
      { cho: half('cho', 'cho2'), sap: 'cho', ao: half('ao', 'ao2'), dinh: 'dinh', truong: 'truong', ruong: 'ruong', ben: 'ben' }[
        pl
      ] || half('ngaba', 'ngatu')
    );
  }
  /* Người khuất tầm mắt thì vào thẳng vị trí, người đang thấy thì đi bộ tới */
  enter(i, to) {
    const p = this.crowd.p[i],
      me = this.walker.p,
      d = Math.hypot(p.x - to.x, p.z - to.z);
    const unseen = p.hide || (Math.hypot(p.x - me.x, p.z - me.z) > 9 && Math.hypot(to.x - me.x, to.z - me.z) > 7);
    if (unseen) {
      this.seat(i, to);
      return;
    }
    this.crowd.take(i, { act: to.act, item: to.item });
    this.crowd.s[i].face = to.a;
    if (d > 0.1) this.crowd.walk(i, to, { run: d > 6 });
  }
  seat(i, { x, z, a, act, item, sit }) {
    this.crowd.put(i, x, z, a, { act, item, sit });
  }
  drop(c) {
    this.on = this.on.filter(o => o !== c);
    for (const i of [...c.ids, ...(c.away || [])]) if (!this.on.some(o => o.ids.includes(i))) this.crowd.give(i);
    this.ui.prop?.(c, false);
    this.ui.marks?.();
  }
  /* Bán nhà đất rồi thì chuyện hẹn ở đó cũng thôi */
  recheck() {
    for (const c of [...this.on]) if (c !== this.now && c.s && !anchor(this.S, c.s.noi)) this.drop(c);
  }
  clear() {
    for (const c of [...this.on]) this.drop(c);
    this.met = {};
  }
  title(c) {
    return c.s ? c.s.ten : c.L.ten || plain(line(this.game.B, c.live));
  }
  /* Chỗ của cảnh lúc này: nếu diễn viên còn đang đi tới thì vẫn là chỗ hẹn */
  spot(c) {
    return { x: c.x, z: c.z };
  }
  near(x, z, r = 1.5) {
    let best = null,
      d = r;
    for (const c of this.on) {
      const q = Math.min(
        Math.hypot(c.x - x, c.z - z),
        ...c.ids.map(i => Math.hypot(this.crowd.p[i].x - x, this.crowd.p[i].z - z)),
      );
      if (q < d) {
        d = q;
        best = c;
      }
    }
    return best && { c: best, d };
  }

  /* ---------- Lời thoại ---------- */
  /* Điền tên, xưng hô và con số vào một câu */
  fill(t, c) {
    const me = this.game.me,
      S = this.S,
      who = c.live?.who || c.who;
    if (who) {
      // c.who: bắt chuyện ngoài đường, c.live: chuyện đang xảy ra
      const [a, b, m] = who,
        two = b !== undefined;
      const [x, y] = two ? xung(S, a, b) : ['', ''],
        [u, v] = two ? xung(S, b, a) : ['', ''],
        pa = pron(a, me),
        pb = two ? pron(b, me) : pa;
      const V = {
        ...(c.live ? topicOf(this.game.B, c.live) : c.v),
        f: nameOf(c.L?.loi?.(c.live) === 'A' ? a : b),
        a: nameOf(a),
        b: nameOf(b),
        c: nameOf(m),
        x,
        y,
        u,
        v,
        as: pa.self,
        ay: pa.you,
        am: pa.me,
        an: pa.they,
        bs: pb.self,
        by: pb.you,
        bm: pb.me,
        bn: pb.they,
      };
      t = t.replace(/^[AB](?=\s*[:(])/, q => CAST[q === 'A' ? a : (b ?? a)].short);
      t = t.replace(/\{([A-Za-z]{1,4})\}/g, (q, k) => {
        const low = k[0].toLowerCase() + k.slice(1),
          r = V[low];
        return !r ? q : k === low ? r : cap(r);
      });
    }
    const n = daysLeft(S),
      need = missing(S);
    t = t
      .replace(/\{con\}/g, n < 0 ? 'mấy' : n)
      .replace(/\{thieu\}/g, need ? tien(need) : 'chút đỉnh')
      .replace(/\{ngay\}/g, this.game.stay);
    return words(t, me);
  }
  /* Máy quay nhìn vào một người, hoặc vào giữa nhóm */
  look(i, c) {
    const p = this.crowd.p[i];
    return {
      at: () => p,
      me: this.walker.p,
      h: (p.sit ? 0.5 : 0.7) * (this.crowd.P.looks[i].cao || 1),
      others: c.ids.filter(k => k !== i).map(k => this.crowd.p[k]),
    };
  }
  middle(ids) {
    const L = ids.map(i => this.crowd.p[i]),
      mid = k => L.reduce((s, p) => s + p[k], 0) / L.length;
    return { at: () => ({ x: mid('x'), y: L[0].y, z: mid('z') }), me: this.walker.p, h: 0.66, wide: ids.length > 1 ? 1 : 0.3 };
  }
  /* Cảnh chỉ có mình bạn: nhìn xuống món đồ dưới đất, hoặc nhìn bạn đang nghe điện thoại */
  alone(c) {
    const me = this.walker.p,
      cam = this.cam;
    if (c.vat === 'dt') {
      Object.assign(me, { a: c.a, act: 'dt' });
      cam.go('noi', 0.9, { at: () => me, me: { x: me.x + Math.sin(c.a), z: me.z + Math.cos(c.a) }, h: 0.68 });
      return;
    }
    me.look = { x: c.x, z: c.z, h: 0.5 };
    cam.go('canh', 0.9, {
      at: to => {
        const d = Math.hypot(me.x - c.x, me.z - c.z) || 1,
          nx = (me.x - c.x) / d,
          nz = (me.z - c.z) / d,
          far = cam.tall ? 1.25 : 0.85;
        to.p.set(me.x + nx * (far - d) + nz * 0.5, me.y + (cam.tall ? 1.35 : 1.05), me.z + nz * (far - d) - nx * 0.5);
        to.t.set(c.x + nx * 0.12, me.y - (cam.tall ? 0.3 : 0.16), c.z + nz * 0.12);
        to.f = cam.tall ? 50 : 44;
      },
    });
  }
  async say(lines, c, x) {
    const { crowd, ui, cam } = this,
      me = this.walker.p,
      idle = c.vat === 'dt' ? 'dt' : 'dung';
    for (const raw of call(lines, c.live || this.S, c.live ? this.S : this.game, x) || []) {
      const l = parse(this.fill(raw, c));
      if (l.i >= 0) this.join(l.i, c);
      this.listen(l.i, c);
      if (l.i >= 0 && c.ids.includes(l.i)) {
        const s = crowd.s[l.i],
          p = crowd.p[l.i];
        s.act = l.act || 'noi';
        Object.assign(p, { mood: l.smile, brow: l.brow, say: Math.min(6, 0.8 + l.text.length * 0.045), look: me });
        if (!p.sit) s.face = Math.atan2(me.x - p.x, me.z - p.z);
        me.look = p;
        me.a = Math.atan2(p.x - me.x, p.z - me.z);
        if (this.shot !== l.i) {
          cam.go('noi', this.shot === null ? 0.8 : 0.5, this.look(l.i, c));
          this.shot = l.i;
        }
      } else if (l.i === 'ban') {
        Object.assign(me, { say: Math.min(4, 0.6 + l.text.length * 0.04), act: l.act || idle, mood: l.smile });
      } else if (this.shot === null && c.ids.length) {
        cam.go('noi', 0.8, this.middle(c.ids));
        this.shot = -1;
      } else if (this.shot === null && c.vat) {
        this.alone(c);
        this.shot = -1;
      }
      await ui.dialog.say({ who: l.i === 'ban' ? this.game.me.ten : l.who, i: l.i, text: l.text, mood: l });
      me.say = 0;
      if (!me.sit) me.act = idle;
    }
  }
  /* Người được nhắc tên mà đang đứng gần thì bước vào cảnh */
  join(i, c) {
    const p = this.crowd.p[i],
      me = this.walker.p,
      s = this.crowd.s[i];
    if (c.ids.includes(i) || p.hide || s.held || Math.hypot(p.x - me.x, p.z - me.z) > 3) return;
    this.crowd.hold(i);
    c.ids.push(i);
  }
  listen(who, c) {
    const me = this.walker.p;
    for (const i of c.ids) {
      if (i === who) continue;
      const s = this.crowd.s[i],
        p = this.crowd.p[i];
      p.say = 0;
      if (['noi', 'chi', 'dua', 'vay'].includes(s.act)) s.act = 'nghe';
      if (who === 'ban') p.look = me;
      else if (who >= 0) p.look = this.crowd.p[who];
    }
  }

  /* ---------- Diễn một cảnh ---------- */
  async run(c) {
    if (this.busy) return;
    const { ui, walker, cam, crowd } = this,
      me = walker.p;
    this.busy = true;
    this.now = c;
    this.shot = null;
    this.end = false;
    walker.halt();
    walker.locked = true;
    me.mood = 0.3;
    ui.dialog.open();
    c.ids.forEach((i, k) => {
      // ai còn đang trên đường tới thì vào chỗ luôn
      const to = c.pos?.[k],
        p = crowd.p[i];
      if (to && (to.sit || Math.hypot(p.x - to.x, p.z - to.z) > 1)) this.seat(i, to);
      else crowd.hold(i);
    });
    this.approach(c);
    try {
      await (c.play ? c.play(c) : c.live ? this.runLive(c) : this.runScript(c));
    } catch (err) {
      console.error(err);
    }
    ui.dialog.close();
    for (const i of c.ids) crowd.p[i].say = 0;
    me.look = null;
    if (!me.sit) me.act = 'dung';
    this.now = null;
    this.busy = false;
    walker.locked = false;
    if (this.end) {
      this.drop(c);
      ui.ending?.();
      return;
    }
    cam.go('pho', 0.7);
    if (!this.quick) await wait(300);
    this.drop(c);
    this.refill(false);
    ui.after?.(c);
  }
  /* Đứng lại cách một bước chân, và đứng phía trước mặt khi họ có từ hai người */
  approach(c) {
    const { walker, crowd } = this;
    if (!walker.faceTo || walker.seat || c.vat === 'dt') return;
    const [i, j] = c.ids,
      one = crowd.p[i];
    if (j !== undefined) walker.faceTo(c.s || c.live ? { x: c.x, z: c.z, a: c.a } : one, 1.05, 1.05);
    else if (one) walker.faceTo({ x: one.x, z: one.z }, one.sit ? 0.8 : 0.9);
    else walker.faceTo({ x: c.x, z: c.z }, 0.42);
  }
  async runScript(c) {
    const { s } = c,
      G = this.game,
      picks = [],
      got = { lam: [], ke: '', nhan: '', thu: '', tua: '' };
    const base = {
      s: s.id,
      ten: s.ten,
      who: list(s.ai).map(n => byName[n]),
      because: s.tu ? G.log.filter(l => list(s.tu).includes(l.s)).map(l => l.key) : [],
    };
    await this.say(s.canh, c);
    let node = s;
    while (node?.chon) {
      const opts = node.chon.filter(o => !o.an || o.an(this.S, G));
      const k = await this.ui.dialog.choose(
        node.hoi || '',
        opts.map(o => ({ text: this.fill(o.cau, c), note: this.price(o), off: this.off(o), play: !!o.tro })),
      );
      const o = opts[k];
      let r = o;
      picks.push(node.chon.indexOf(o));
      if (o.tro) r = { ...o, ...((await this.ui.play(o.tro)) >= (o.tro.dat ?? 0.5) ? o.thang : o.thua) };
      if (o.boqua) {
        await this.say(o.thoai, c);
        return;
      }
      got.lam.push(...(r.lam || []));
      for (const q of ['ke', 'nhan', 'thu', 'tua']) if (r[q]) got[q] = r[q];
      const last = !r.tiep?.chon;
      if (last && !o.ket)
        this.apply(c, {
          ...base,
          c: picks.join('.'),
          fx: got.lam,
          txt: this.fill(got.ke, c),
          tag: got.nhan,
          thu: got.thu,
          h: got.tua,
        });
      await this.say(r.thoai, c, this.sums());
      if (o.ket) this.end = true;
      if (r.tiep) await this.say(r.tiep.canh, c);
      node = r.tiep;
    }
    if (!picks.length) this.apply(c, { ...base, c: '', fx: s.lam || [], txt: this.fill(s.ke || s.ten, c), tag: s.nhan });
  }
  async runLive(c) {
    const { live: e, L } = c,
      G = this.game,
      can = G.alts(e).map(a => a.alt),
      opts = L.chon.filter(o => !o.alt || can.includes(o.alt));
    await this.say(L.canh, c);
    const k = await this.ui.dialog.choose(
      '',
      opts.map(o => ({ text: this.fill(o.cau, c), note: this.price(o), off: this.off(o) })),
    );
    const o = opts[k],
      txt = this.fill(o.ke || '', c),
      who = { A: e.who[0], B: e.who[1], C: e.who[2] };
    const fx = [...(o.lam || []), ...(o.them?.(e) || [])].map(f => f.map(v => who[v] ?? v)).filter(f => !f.includes(undefined));
    const say = call(o.thoai, e, this.S);
    if (o.alt) {
      G.turn(e, o.alt, { txt, tag: o.nhan, ten: this.title(c) });
      if (fx.length) this.apply(c, { s: 'song+', who: e.who, fx, txt, quiet: true, because: [e.key] });
      this.ui.result?.({ txt });
    } else this.apply(c, { s: 'song', c: k, who: e.who, fx, txt, tag: o.nhan, ten: this.title(c) });
    await this.say(say, c);
  }
  /* Tiền bạn phải bỏ ra cho một lựa chọn */
  cost(o) {
    let m = 0;
    for (const f of [...(o.lam || []), ...(o.thang?.lam || [])]) {
      if (f[0] === 'tien' && f[1] === 'bạn' && f[2] < 0) m -= f[2];
      if (f[0] === 'tra' && f[1] === 'bạn') m += f[3];
    }
    return m;
  }
  price(o) {
    const m = this.cost(o);
    return m ? 'Hết ' + tien(m) : '';
  }
  off(o) {
    return this.cost(o) > this.game.money ? 'Bạn không đủ tiền' : '';
  }
  /* Con số để kể lại sau buổi họp xóm */
  sums() {
    const g = this.S.me?.gop,
      m = missing(this.S);
    return {
      dung: g?.n || 0,
      ten: g && g.first >= 0 ? CAST[g.first].short : '',
      tien: tien(g?.m || 0),
      thieu: m,
      thieuChu: tien(m),
    };
  }
  apply(c, o) {
    const pl = c.pl || (c.ids.length ? this.S.p[c.ids[0]].pl : '');
    this.game.act({ ...o, pl });
    this.ui.result?.(o);
    this.crowd.moods(this.S);
  }
}
