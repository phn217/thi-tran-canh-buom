// Bắt chuyện với bất kỳ ai ngoài đường. Lời thoại nằm ở data/chat.js, ở đây chỉ có cách chọn câu và hậu quả.
import * as C from '../../data/chat.js';
import { SELLERS } from '../../data/clothes.js';
import { ITEMS } from '../../data/items.js';
import { VILLAGES } from '../../data/newcomers.js';
import { CAST } from '../../data/residents.js';
import { KINDS } from '../../data/shops.js';
import { R } from '../sim/rng.js';
import { rumorKey } from '../sim/acts.js';
import { rel, bizOf } from '../sim/sim.js';
import { cap, low, tien, bizName, plain, P, gossipLine, pron } from '../sim/text.js';
import { working } from '../world/crowd.js';

const NAMES = CAST.map(c => c.short + ' ');
const name = i => plain('x ' + P(i)).slice(2);
const wish = i => {
  const g = CAST[i].goal;
  return NAMES.some(n => /^[^ ]+ $/.test(n) && g.startsWith(n)) ? g : low(g);
};
const BIG = 40; // phút mất cho một lần đi kêu khách, phụ việc nhà...

export class Talk {
  constructor(o) {
    Object.assign(this, o);
  } // o gồm: story, game, ui
  get S() {
    return this.game.S;
  }

  async start(i) {
    this.shopping = false;
    await this.story.run({ ids: [i], who: [i], v: {}, play: c => this.play(c) });
    if (this.shopping) this.ui.shop(i); // muốn coi hàng thì nói chuyện xong là mở cửa hàng
  }

  /* ---------- Công cụ ---------- */
  pick(list, ...key) {
    return list[Math.floor(R(this.game.seed, this.game.day, this.i, ...key) * list.length) % list.length];
  }
  /* Nói một câu. j là người được nhắc tới, v là các chỗ trống khác */
  async say(text, j, v) {
    this.about(j, v);
    await this.story.say(text.split('|'), this.c);
  }
  about(j, v) {
    this.c.who = j === undefined || j < 0 ? [this.i] : [this.i, j];
    this.c.v = v || {};
  }
  fill(text, j, v) {
    this.about(j, v);
    return this.story.fill(text, this.c);
  }
  flag(k) {
    return this.set[k] ?? this.game.flags[k];
  }
  mark(k, v = 1) {
    this.set[k] = v;
    this.fx.push(['nho', k, v]);
  }
  unmark(k) {
    this.set[k] = 0;
    this.fx.push(['quen', k]);
  }
  today(k) {
    return this.flag(`tc|${k}|${this.i}`) === this.game.day;
  }
  did(k) {
    this.mark(`tc|${k}|${this.i}`, this.game.day);
  }
  like(n, i = this.i) {
    this.fx.push(['quy', i, 'bạn', n]);
  }
  pay(n) {
    this.money -= n;
    this.fx.push(['tien', 'bạn', -n]);
  }
  item(k, n) {
    this.bag[k] = (this.bag[k] || 0) + n;
    this.fx.push(['do', k, n]);
  }
  async ask(options, question = '') {
    const list = options.map(o => ({
      text: o.text || this.fill(o.cau, o.j, o.v),
      quiet: o.di,
      play: !!o.play,
      note: o.gia ? 'Hết ' + tien(o.gia) : o.note,
      off: o.gia > this.money ? 'Bạn không đủ tiền' : '',
    }));
    return options[await this.ui.dialog.choose(question, list)];
  }

  async play(c) {
    const i = c.ids[0],
      S = this.S;
    Object.assign(this, {
      c,
      i,
      fx: [],
      set: {},
      min: 4,
      txt: '',
      tag: '',
      ten: '',
      w: 6,
      by: [i],
      bought: false,
      told: 0,
      heard: new Set(),
    });
    this.money = this.game.money;
    this.bag = { ...S.me.it };
    this.a = S.me.rel[i]?.a || 0; // người này quý bạn tới đâu
    this.T = CAST[i].t;
    await this.hello();
    for (let turn = 0; ; turn++) {
      const menu = this.menu(turn),
        o = await this.ask(menu);
      if (o.di) break;
      await o.run();
      if (this.shopping) {
        await this.finish();
        return;
      }
    }
    const D = this.a < -10 ? C.DI.lanh : this.a > 12 ? C.DI.vui : C.DI.thuong;
    await this.say(this.pick(D, 'di'));
    await this.finish();
  }
  async finish() {
    if (this.fx.length) {
      /* Đứng nói chuyện rồi thì coi như biết mặt nhau, dù chưa ai quý ai hơn */
      if (!this.S.me.rel[this.i] && !this.fx.some(([f, a, b]) => f === 'quy' && a === this.i && b === 'bạn')) this.like(0);
      const who = this.by,
        act = {
          s: 'chuyen',
          who,
          fx: this.fx,
          txt: this.txt || `Bạn đứng nói chuyện với ${name(this.i)}.`,
          tag: this.tag,
          ten: this.ten,
          w: this.w,
          quiet: !this.ten,
        };
      this.game.act({ ...act, pl: this.S.p[this.i].pl });
      this.ui.result?.(act);
      this.story.crowd.moods(this.S);
    }
    await this.ui.pass?.(this.min);
  }

  /* ---------- Chào ---------- */
  async hello() {
    const { S, i, a, T } = this,
      G = this.game,
      H = C.CHAO,
      h = G.h;
    if (!this.flag('gap|' + i)) {
      this.mark('gap|' + i, G.day);
      const own = Object.keys(T).filter(k => T[k] > 0.5 && H.dau[k]),
        keys = T.x < 0.5 ? ['it', ...own] : own.length ? own : ['x'];
      await this.say(this.pick(CAST[i].age < 14 ? H.dau.tre : H.dau[this.pick(keys, 'nét')], 'chào'));
      return;
    }
    const wear =
      a > -10 && this.ui.wearing?.().find(o => o.khen && !this.flag(`mac|${o.id}|${i}`) && R(G.seed, i, o.id, 'khen') < 0.6);
    if (wear) {
      this.mark(`mac|${wear.id}|${i}`);
      this.like(2);
      await this.say(this.pick(wear.khen, 'khen'));
      return;
    }
    const talk = S.ru.find(
      r => r.kind === 'ban' && S.p[i].know[r.id] && S.day - r.day < 3 && !this.flag(`don|${rumorKey(r)}|${i}`),
    );
    if (talk && a > -10) {
      this.mark(`don|${rumorKey(talk)}|${i}`);
      const t = talk.x?.txt || 'nhà bà Sáu có khách trọ mới';
      await this.say(this.pick(H.don, 'đồn'), undefined, {
        txt: /^(Bà|Ông|Cô|Chú|Dì|Bác|Thầy|Khách|Người|Có|Nhà)/.test(t) ? low(t) : t,
      });
      return;
    }
    const k =
      a < -30
        ? 'ghet'
        : a < -10
          ? 'gian'
          : S.p[i].mood < -35
            ? 'buon'
            : a > 28
              ? 'than'
              : R(G.seed, G.day, h, i, 'kiểu') < 0.45
                ? S.w === 'mua'
                  ? 'mua'
                  : h < 9
                    ? 'sang'
                    : h > 10 && h < 14
                      ? 'trua'
                      : h > 17
                        ? 'toi'
                        : 'quen'
                : a > 7
                  ? 'quen'
                  : 'la';
    await this.say(this.pick(H[k], 'chào', h));
  }

  /* ---------- Danh sách việc nói được lúc này ---------- */
  menu(turn) {
    const { S, i, a } = this,
      shop = this.shop(),
      [sell] = this.ui.sellers?.(i) || [],
      L = [...this.errands()];
    if (a > -30) {
      if (sell) L.push({ cau: SELLERS[sell].cau, run: () => (this.shopping = true) });
      if (!this.today('sao')) L.push({ cau: this.pick(C.HOI, 'hỏi'), run: () => this.how() });
      if (this.canNews()) L.push({ cau: this.pick(C.HOI_TIN, 'tin'), run: () => this.news() });
      if (shop && C.MUA[shop.k] && !this.bought)
        L.push({ cau: C.MUA[shop.k].cau, gia: this.price(shop.k), run: () => this.buy(shop) });
      if (shop && C.LAM.tro[shop.k] && !this.today('lam') && this.game.h < 20)
        L.push({ cau: this.pick(C.LAM.hoi, 'làm'), play: 1, note: 'Mất hai tiếng, có trả công', run: () => this.work(shop) });
      if (!shop && !this.today('phu') && !S.p[i].sick) L.push({ cau: this.pick(C.PHU.hoi, 'phụ'), run: () => this.help() });
      if (this.stories().length) L.push({ cau: this.pick(C.KE_LAI.mo, 'kể'), run: () => this.tell() });
      if (!this.today('tang') && this.gifts().length) L.push({ cau: C.TANG.mo, run: () => this.gift() });
    }
    return [...L.slice(0, 6), { cau: this.pick(C.CHAO_VE, 'về', turn), di: 1 }];
  }
  shop() {
    return working(this.S, this.i) ? this.S.b[this.S.p[this.i].boss] : null;
  }
  price(k) {
    return k === 'suaxe' ? 50 : KINDS[k].price;
  }

  /* ---------- Hỏi thăm ---------- */
  reason() {
    const { S, i, a } = this,
      p = S.p[i],
      b = bizOf(S, i),
      w = S.wed.find(w => w.a === i || w.b === i),
      owe = S.debts.find(d => d.t === i);
    const top = (keep, by) =>
      Object.entries(p.rel)
        .filter(([, o]) => keep(o))
        .sort((x, y) => by(x[1]) - by(y[1]))[0]?.[0];
    const foe = top(
        o => o.a < -25 && o.q !== undefined,
        o => o.a,
      ),
      love =
        p.love < 0 && CAST[i].age >= 20
          ? top(
              o => o.r > 30,
              o => -o.r,
            )
          : undefined;
    if (p.sick) return { k: 'om' };
    if (b?.open && b.lose >= 3) return { k: 'lo', v: { n: b.lose, q: bizName(b) } };
    if (p.shutD) return { k: 'dong' };
    if (w) return { k: 'cuoi', j: w.a === i ? w.b : w.a };
    if (foe !== undefined) return { k: 'gian', j: +foe };
    if (owe && a > -5) return { k: 'no', j: owe.f, v: { m: tien(owe.m) }, m: owe.m };
    if (p.job === 'that') return { k: 'that' };
    if (love !== undefined && a > 5) return { k: 'thuong', j: +love };
    if (p.mood < -20) return { k: 'buon' };
    if (p.mood > 26) return { k: 'vui' };
    return { k: 'mong', v: { mong: wish(i) } };
  }
  async how() {
    const { i } = this,
      w = this.reason(),
      j = w.j;
    this.did('sao');
    this.like(3);
    await this.say(this.pick(C.SAO[w.k], 'sao'), j, w.v);
    const key = v => `viec|${v}|${i}|${j ?? -1}`,
      L = (C.DAP[w.k] || []).filter(o => !o.viec || !this.flag(key(o.viec)));
    if (!L.length) return;
    const o = await this.ask([
      ...L.map(o => ({ ...o, j, v: w.v, gia: o.tra ? w.m : 0, note: o.phut ? `Mất ${o.phut} phút` : '' })),
      { cau: 'Dạ.', di: 1 },
    ]);
    if (o.di) return;
    await this.say(this.pick(o.thoai, 'đáp'), j, w.v);
    if (o.quy) this.like(o.quy);
    if (o.vui) this.fx.push(['vui', i, o.vui]);
    if (o.khach) {
      this.fx.push(['khach', i, o.khach]);
      this.note(`Bạn đi kêu khách tới giúp ${name(i)}.`, 'lam', 'Kêu khách tới quán');
    }
    if (o.phut) this.min += o.phut;
    if (o.tra) {
      this.money -= w.m;
      this.fx.push(['tra', 'bạn', j, w.m], ['xoano', i, j]);
      this.note(`Bạn trả giùm ${name(i)} khoản nợ ${tien(w.m)} với ${name(j)}.`, 'tien', 'Trả nợ giùm');
    }
    if (o.viec) this.mark(key(o.viec));
  }
  /* Việc đáng nhớ: ghi vào sổ tay, sau này quay lại chọn khác được */
  note(txt, tag, ten, j) {
    Object.assign(this, { txt, tag, ten, w: 30, by: j === undefined ? [this.i] : [this.i, j] });
  }

  /* ---------- Việc đã nhận lời giúp ---------- */
  errands() {
    const { S, i } = this,
      L = [],
      shop = bizOf(S, i),
      F = { ...this.game.flags, ...this.set };
    for (const key in F) {
      if (!F[key]) continue;
      const [k, a, b, c] = key.split('|');
      if (k === 'viec' && F[`thu|${a}|${b}|${i}`] !== this.game.day) {
        const from = +b,
          ok = a === 'viec' ? shop?.open && from !== i && S.p[from].job === 'that' : +c === i;
        if (ok) L.push({ cau: C.VIEC[a].cau, j: from, run: () => this.errand(a, from, key) });
      }
      if (k === 'bao' && +a === i) L.push({ cau: C.BAO.cau, j: +b, run: () => this.report(+b, F[key], key) });
    }
    return L.slice(0, 2);
  }
  chance(k, from) {
    const { S, i, a, T } = this,
      o = rel(S, i, from);
    if (k === 'y') return S.p[i].love < 0 && ((o.r || 0) > 14 || o.a > 30) ? 1 : 0;
    if (k === 'hoa') return 0.45 + a / 110 - (T.n > 0.5 ? 0.15 : 0) + (o.a > -45 ? 0.12 : -0.12);
    if (k === 'no') return 0.5 + a / 100 + (T.r > 0.5 ? 0.25 : T.r < 0.5 ? -0.2 : 0);
    const b = bizOf(S, i);
    return (b.lose < 2 ? 0.5 : 0.08) + a / 100;
  }
  async errand(k, from, key) {
    const { i } = this,
      V = C.VIEC[k],
      ok = R(this.game.seed, this.game.day, i, from, k) < this.chance(k, from);
    this.min += 10;
    await this.say(this.pick(ok ? V.duoc : V.hong, k), from);
    if (k === 'y') {
      this.unmark(key);
      this.mark(`bao|${from}|${i}`, ok ? 'co' : 'khong');
      return;
    }
    if (!ok) {
      this.mark(`thu|${k}|${from}|${i}`, this.game.day);
      return;
    }
    this.unmark(key);
    const X = {
      hoa: [['hoa', from, i]],
      no: [
        ['khat', from, i, 10],
        ['vui', from, 10],
      ],
      viec: [['viec', from, i]],
    }[k];
    this.fx.push(...X);
    this.like(16, from);
    this.like(8);
    this.note(this.fill(V.ke, from), { hoa: 'hoa', no: 'tien', viec: 'tin' }[k], this.fill(V.ten, from), from);
  }
  async report(j, answer, key) {
    await this.say(C.BAO[answer][0], j);
    this.unmark(key);
    this.like(answer === 'co' ? 20 : 6);
    if (answer === 'co') {
      this.fx.push(['doi', this.i, j]);
      this.note(
        `Bạn mai mối, ${name(this.i)} và ${name(j)} bắt đầu quen nhau.`,
        'tinh',
        `Mai mối cho ${name(this.i)} và ${name(j)}`,
        j,
      );
    } else this.fx.push(['vui', this.i, -8], ['thuong', this.i, j, -14]);
  }

  /* ---------- Tin đồn ---------- */
  knows(r) {
    return this.S.me.know[rumorKey(r)] !== undefined || this.heard.has(rumorKey(r));
  }
  fresh(r, days = 6) {
    return !r.dead && this.S.day - r.day <= days && r.kind !== 'ban' && r.about.length;
  }
  canNews() {
    return !this.today('tin');
  }
  line(r, me) {
    const p = pron(this.i, this.game.me),
      v = me ? { x: p.me, y: p.they } : { x: p.self, y: p.you };
    return gossipLine(this.game.B, r, { ...v, X: cap(v.x), Y: cap(v.y) }, R(this.game.seed, r.id, 'câu'));
  }
  learn(r) {
    this.heard.add(rumorKey(r));
    this.fx.push(['biet', rumorKey(r)]);
  }
  async news() {
    const V = VILLAGES[CAST[this.i].vung];
    if (V) {
      this.did('tin');
      await this.say(this.pick(V.tin, 'tin'));
      return;
    }
    const { S, i, T, a } = this,
      know = S.p[i].know,
      hot = r => Math.abs(r.neg) + r.day * 0.15;
    const r = S.ru
      .filter(r => know[r.id] !== undefined && this.fresh(r) && !r.about.includes(i) && !this.knows(r))
      .sort((x, y) => hot(y) - hot(x))[0];
    const shy = T.h < 0.5 && a < 18;
    if (!r || shy) {
      this.did('tin');
      await this.say(this.pick(C.HET_TIN[T.h > 0.5 ? 'h' : shy ? 'kin' : 'thuong'], 'hết'));
      return;
    }
    this.learn(r);
    if (T.h < 0.5 || ++this.told > 1) this.did('tin');
    await this.say(this.pick(C.DAN_TIN, 'dẫn', r.id), undefined, { tin: this.line(r) });
  }
  /* Những chuyện kể được cho người này: tin họ chưa biết, tin về chính họ, tin cần đính chính */
  stories() {
    const { S, i } = this,
      know = S.p[i].know,
      L = [];
    for (const r of S.ru) {
      const k = rumorKey(r),
        truth = this.flag('that|' + k);
      if (!this.knows(r) || !this.fresh(r, 7) || this.flag(`ke|${k}|${i}`)) continue;
      if (r.about.includes(i)) {
        if (r.neg < 0 && truth === undefined) L.push({ r, kind: 'veho' });
      } else if (truth === 'sai' && know[r.id] !== undefined) L.push({ r, kind: 'chinh' });
      else if (know[r.id] === undefined) L.push({ r, kind: 'ke' });
    }
    return L.reverse()
      .sort((x, y) => (x.kind === 'ke') - (y.kind === 'ke'))
      .slice(0, 3);
  }
  async tell() {
    const { S, i, T } = this,
      L = this.stories();
    const o = await this.ask([
      ...L.map(s => ({
        ...s,
        text:
          s.kind === 'chinh'
            ? this.fill(C.CHINH.cau, s.r.about[0])
            : s.kind === 'veho'
              ? `Hỏi thẳng: "${this.line(s.r, 1)}"`
              : this.line(s.r, 1),
      })),
      { cau: 'Thôi, không kể.', di: 1 },
    ]);
    if (o.di) return;
    const { r } = o,
      k = rumorKey(r),
      near = r.about.some(b => rel(S, i, b).a > 30);
    this.mark(`ke|${k}|${i}`);
    if (o.kind === 'chinh') {
      this.fx.push(['chinh', k, i]);
      this.like(2);
      await this.say(this.pick(C.CHINH.thoai, 'chỉnh'), r.about[0]);
      return;
    }
    if (o.kind === 'veho') {
      this.mark('that|' + k, r.fake ? 'sai' : 'đúng');
      this.like(9);
      await this.say(this.pick(r.fake ? C.KE_LAI.doi : C.KE_LAI.veho, 'họ'));
      return;
    }
    this.fx.push(['ke', k, i]);
    const bad = r.neg < 0,
      key = !bad ? 'tot' : near || (T.c > 0.5 && T.h < 0.5) ? 'xau_c' : T.h > 0.5 ? 'xau_h' : 'xau';
    this.like({ tot: 5, xau_c: -4, xau_h: 9, xau: 3 }[key]);
    await this.say(this.pick(C.KE_LAI[key], 'nghe', r.id));
  }

  /* ---------- Mua đồ, làm công ---------- */
  async buy(shop) {
    const { i } = this,
      M = C.MUA[shop.k],
      price = this.price(shop.k);
    this.bought = true;
    this.pay(price);
    this.min += M.an ? 25 : 10;
    this.fx.push(['khach', shop.owner, 1]);
    this.like(3);
    if (M.do) this.item(M.do, 1);
    if (M.xe) {
      this.mark('xe');
      this.ui.bike?.();
    }
    await this.say(this.pick(M.thoai, 'mua'));
    if (M.choi)
      await this.say(
        (await this.ui.play({ loai: 'canh', ten: 'Một ván ở ' + bizName(shop), viec: 'Bắn', lan: 6, dat: 0.6 })) >= 0.6
          ? 'A (vui): Hạng nhất! Máy số ba từ nay để dành cho {ay}.'
          : 'A (cười): Không sao, thằng Tèo mới tới cũng vậy.',
      );
    if (M.an) await this.overhear(shop);
  }
  /* Ngồi ăn thì nghe được chuyện bàn bên */
  async overhear(shop) {
    const { S } = this,
      at = 'l' + shop.lot,
      near = S.p.map((p, k) => k).filter(k => k !== this.i && S.p[k].pl === at);
    const r = S.ru.filter(r => this.fresh(r) && !this.knows(r) && near.some(k => S.p[k].know[r.id] !== undefined)).pop();
    if (!r) return;
    this.learn(r);
    const v = { x: 'tui', y: 'bà', X: 'Tui', Y: 'Bà' };
    await this.say(
      `Bàn kế bên có người nói nhỏ, mà nhỏ kiểu ai cũng nghe: "${gossipLine(this.game.B, r, v, R(this.game.seed, r.id, 'câu'))}"`,
    );
  }
  async work(shop) {
    const { i } = this;
    this.did('lam');
    await this.say(this.pick(C.LAM.nhan, 'nhận'));
    const score = await this.ui.play(C.LAM.tro[shop.k]),
      wage = Math.round((60 + 110 * score) / 10) * 10;
    this.money += wage;
    this.min += 110;
    this.fx.push(['tien', shop.owner, -wage], ['tien', 'bạn', wage], ['khach', shop.owner, 2 + Math.round(6 * score)]);
    this.like(4 + Math.round(8 * score));
    await this.say(this.pick(score > 0.75 ? C.LAM.gioi : score >= 0.5 ? C.LAM.vua : C.LAM.do, 'xong'));
    this.note(`Bạn phụ ${bizName(shop)} một buổi, được ${tien(wage)}.`, 'lam', 'Phụ ' + bizName(shop));
  }
  async help() {
    const { S, i } = this,
      L = C.PHU[S.p[i].job] || C.PHU.lam;
    this.did('phu');
    this.min += BIG;
    this.like(9);
    this.fx.push(['vui', i, 6]);
    await this.say(this.pick(L, 'phụ'));
    if (!this.txt) this.txt = `Bạn phụ ${name(i)} một tay.`;
  }

  /* ---------- Quà ---------- */
  gifts() {
    return Object.keys(this.bag).filter(k => this.bag[k] > 0 && ITEMS[k]?.tang);
  }
  async gift() {
    const { i, a } = this,
      o = await this.ask([
        ...this.gifts()
          .slice(0, 5)
          .map(k => ({ k, text: ITEMS[k].ten })),
        { cau: 'Thôi, để dành.', di: 1 },
      ]);
    if (o.di) return;
    const like = ITEMS[o.k].hop(CAST[i]);
    this.did('tang');
    this.item(o.k, -1);
    this.like(a < -10 ? 10 : like ? 15 : 8);
    this.fx.push(['vui', i, like ? 12 : 5]);
    await this.say(this.pick(a < -10 ? C.TANG.gian : like ? C.TANG.thich : C.TANG.thuong, 'quà'));
    if (!this.txt) this.txt = `Bạn tặng ${name(i)} ${low(ITEMS[o.k].ten)}.`;
  }
}
/* Danh sách việc đang nhận lời, cho sổ tay */
export function promises(flags) {
  const L = [];
  for (const key in flags) {
    if (!flags[key]) continue;
    const [k, a, b, c] = key.split('|');
    if (k === 'viec') {
      const who = +c,
        t = C.VIEC[a].ten.replace('{b}', name(+b)).replace('{a}', who < 0 ? 'chủ quán' : name(who));
      L.push({
        text: t,
        who: a === 'viec' ? -1 : who,
        from: +b,
        hint: a === 'viec' ? 'Hỏi các chủ quán đang mở cửa' : `Tìm ${name(who)} để nói`,
      });
    }
    if (k === 'bao')
      L.push({ text: `Báo cho ${name(+a)} biết ${name(+b)} nghĩ gì`, who: +a, from: +b, hint: `Tìm ${name(+a)} để nói` });
  }
  return L;
}
