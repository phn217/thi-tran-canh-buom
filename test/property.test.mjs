// Kiểm tra nhà đất: dữ liệu đúng khuôn, mua bán đúng tiền, đúng ngày thì xong, tiền lời về đủ, khách ghé đúng chỗ, lưu rồi mở lại vẫn còn.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DECOR, GUESTS, NEW_HOME, PAINT, PROPERTY, ROOFING, ROOFS, USES, WALLS } from '../data/property.js';
import { LETTER } from '../data/ending.js';
import { REGION } from '../data/regions.js';
import { byName } from '../data/residents.js';
import { SITUATIONS } from '../data/situations/index.js';
import { Game } from '../src/game.js';
import { createProperty } from '../src/play/property.js';
import { compare } from '../src/sim/compare.js';
import { ledger } from '../src/sim/ledger.js';
import { isOut, slotOf } from '../src/sim/outing.js';
import { growing, guestsOf, homeLook, mineAs, stateOf, yardAt } from '../src/sim/property.js';
import { leave, settle } from '../src/sim/settle.js';
import { doing, placeName } from '../src/sim/text.js';
import { anchor } from '../src/story/stage.js';
import { place, regionAt, tilesOf } from '../src/world/area.js';
import { UP } from '../src/world/poses.js';

const IDS = Object.keys(PROPERTY),
  HOUSES = IDS.filter(id => PROPERTY[id].nha),
  LAND = IDS.filter(id => !PROPERTY[id].nha);

/* Một ván chơi tối giản, chỉ có những phần mà src/play/property.js dùng tới */
function play(money = 40000, regions = Object.keys(REGION)) {
  const G = new Game(58),
    toasts = [];
  G.arrive({ ten: 'Mai', g: 'f' });
  G.act({ s: 'thu', fx: [['tien', 'bạn', money]], quiet: true });
  const open = new Set(regions.flatMap(tilesOf));
  const app = {
    game: G,
    toasts,
    explore: { open, full: k => tilesOf(k).every(t => open.has(t)) },
    town: { regions: { own: o => (app.shown = o) } },
    hud: { toast: o => toasts.push(o), result() {} },
    sound: { play() {} },
    pictures: { crop: () => null },
    story: { recheck() {} },
    far: () => 0,
    save() {},
  };
  app.property = createProperty(app);
  return app;
}
const morning = (app, day) => {
  app.game.jump(day, 6);
  app.toasts.length = 0;
  app.property.morning();
  return app.toasts.map(t => t.text);
};

test('dữ liệu: người bán có thật, giá tròn, màu tường kiểu mái có thật, mỗi vùng một chỗ', () => {
  const where = new Set();
  for (const id of IDS) {
    const o = PROPERTY[id];
    assert.ok(REGION[o.vung], `${id}: không có vùng ${o.vung}`);
    assert.ok(!where.has(o.vung), `${id}: vùng này có chỗ khác rồi`);
    where.add(o.vung);
    assert.ok(o.chu in byName, `${id}: không có ai tên ${o.chu}`);
    assert.doesNotMatch(o.loi.replace(/\{(as|ay|As|Ay)\}/g, ''), /[{}]/, id);
    assert.ok(o.gia >= 1000 && o.gia % 100 === 0, `${id}: giá`);
    assert.ok(Math.abs(o.u) < 19.4 && Math.abs(o.v) < 19.4, `${id}: tràn qua vùng khác`);
    assert.ok(Number.isInteger(+(o.q / (Math.PI / 2)).toFixed(6)), `${id}: hướng phải vuông góc`);
    const look = o.nha || NEW_HOME;
    assert.ok(WALLS[look.t] && ROOFS[look.m], `${id}: màu tường hoặc kiểu mái`);
    /* cả bốn góc với chỗ đứng trước cổng đều còn trong vùng đó */
    for (const [x, z] of [
      [-2.1, -2.1],
      [2.1, 2.1],
      [0, 2.75],
    ]) {
      const p = place(o.vung, ...yardAt(o, x, z));
      assert.equal(regionAt(p.x, p.z), o.vung, id);
    }
  }
  for (const k in USES) {
    const o = USES[k];
    assert.ok(o.gia && o.lau && o.gon && o.nut && o.ta, k);
    if (o.thu) assert.ok(o.lua && o.thu[0] < o.thu[1], `${k}: tiền thu một lứa`);
  }
  for (const k in DECOR) assert.ok(DECOR[k].ten && DECOR[k].gia >= 100, k);
});

test('khách ghé: đúng dáng, có câu tả, món cần có là món bán thật', () => {
  for (const k in GUESTS) {
    assert.ok(k === 'dang' || USES[k], k);
    GUESTS[k].cho.forEach(([x, z, a, act, more = {}], n) => {
      assert.ok(Math.abs(x) <= 2.1 && Math.abs(z) <= 2.1 && Math.abs(a) < 7, `${k} ${n}: đứng ngoài miếng đất`);
      assert.ok(!act || UP[act], `${k} ${n}: dáng ${act}`);
      assert.ok(!more.can || DECOR[more.can], `${k} ${n}: ${more.can}`);
      assert.match(slotOf(`d|${IDS[0]}|${k}|${n}`).lam, /^(Đang|Ghé) .+[^.]$/, `${k} ${n}`);
    });
  }
});

test('nhà thấy là mua được, đất thì đi hết vùng mới có người chịu bán', () => {
  const none = play(0, ['pho']);
  assert.deepEqual(none.property.sale(), []);
  const all = play(0);
  assert.deepEqual(all.property.sale().sort(), [...IDS].sort());
  const { vung } = PROPERTY[LAND[0]],
    half = play(0, ['pho']);
  tilesOf(vung)
    .slice(1)
    .forEach(t => half.explore.open.add(t));
  assert.ok(half.property.hidden(vung) && !half.property.sale(vung).length, 'còn một ô chưa tới mà đã bán');
  half.explore.open.add(tilesOf(vung)[0]);
  half.property.offer(vung);
  assert.equal(half.toasts.length, 1);
  assert.equal(half.toasts[0].face, byName[PROPERTY[LAND[0]].chu]);
});

test('mua nhà: trừ đúng tiền một lần, dọn tới ở, sơn lợp bày đồ, rồi bán lại', () => {
  for (const id of HOUSES) {
    const app = play(),
      { game: G, property: E } = app,
      had = G.money,
      { gia } = PROPERTY[id];
    assert.equal(E.home(), '');
    assert.ok(E.buy(id));
    assert.equal(G.money, had - gia);
    assert.equal(E.state(id), 'nha');
    assert.equal(E.home(), id, 'mua rồi thì tối về đó ngủ');
    assert.ok(G.S.me.rel[byName[PROPERTY[id].chu]].a >= 8);
    E.paint(id, 'hong');
    E.reroof(id, 'ton');
    E.decorate(id, 'hoa');
    E.decorate(id, 'ban');
    assert.equal(G.money, had - gia - PAINT - ROOFING - DECOR.hoa.gia - DECOR.ban.gia);
    assert.deepEqual([E.look(id).t, E.look(id).m], ['hong', 'ton']);
    assert.equal(E.look(id).w, PROPERTY[id].nha.w, 'sơn lại thì bề ngang không đổi');
    assert.deepEqual(app.shown[id].bay, ['hoa', 'ban']);
    E.toggle(id, 'hoa');
    assert.deepEqual(app.shown[id].bay, ['ban']);
    assert.equal(E.owns(id, 'hoa'), 0, 'cất đi vẫn là của bạn');
    const before = G.money,
      back = E.worth(id);
    assert.ok(back < gia, 'bán lại thì phải lỗ một chút');
    E.sell(id);
    assert.equal(G.money, before + back);
    assert.equal(E.state(id), 'ban');
    assert.equal(E.home(), '', 'bán rồi thì về lại nhà bà Sáu');
  }
});

test('không đủ tiền thì không mua, không cất, không sơn được', () => {
  const { game: G, property: E } = play(0);
  for (const id of IDS) assert.equal(E.buy(id), false, id);
  assert.equal(G.money, 2000);
  assert.deepEqual(E.mine(), []);
});

test('cất trên đất: đúng ngày thì xong, sáng hôm sau mới có tiền lời, sổ cộng lại đúng bằng ví', () => {
  for (const use of ['quan', 'tro']) {
    const app = play(),
      { game: G, property: E } = app,
      id = LAND[0],
      start = G.money,
      { gia, lau, loi } = USES[use],
      first = G.day;
    E.buy(id);
    assert.equal(E.state(id), 'trong');
    E.build(id, use);
    assert.equal(E.state(id), 'dang');
    assert.equal(G.money, start - PROPERTY[id].gia - gia);
    G.jump(first + lau - 1, 20);
    assert.equal(E.state(id), 'dang', `${use}: xong sớm quá`);
    const done = morning(app, first + lau);
    assert.equal(E.state(id), use, `${use}: chưa xong`);
    assert.ok(done.some(t => t.startsWith(USES[use].ten)) && done.length === 1, done.join(' / '));
    assert.equal(G.money, start - PROPERTY[id].gia - gia, 'mới mở cửa sáng nay thì chưa có tiền lời');
    const next = morning(app, first + lau + 1);
    assert.equal(G.money, start - PROPERTY[id].gia - gia + loi);
    assert.equal(next.length, 1, next.join(' / '));
    G.jump(first + lau + 4, 12);
    assert.equal(G.money, start - PROPERTY[id].gia - gia + 4 * loi);
    const L = ledger(G.B.over, G.S.me.loi);
    assert.equal(2000 + L.reduce((s, o) => s + o.m, 0), G.money);
    assert.equal(L[0].m, loi);
  }
});

test('vườn rau: hai ngày một lứa, hái xong thì chờ lứa sau, nhắc đúng một lần', () => {
  const app = play(),
    { game: G, property: E } = app,
    id = LAND[1];
  E.buy(id);
  E.build(id, 'vuon');
  const open = G.day + USES.vuon.lau;
  assert.equal(morning(app, open).length, 1);
  assert.equal(growing(G.S, id), USES.vuon.lua);
  assert.ok(!E.ripe(id));
  assert.match(morning(app, open + USES.vuon.lua).join(), /tới lứa/);
  assert.ok(E.ripe(id));
  assert.equal(morning(app, open + USES.vuon.lua + 1).length, 0, 'nhắc hoài thì phiền');
  G.act({ s: 'nhadat', c: id, fx: [['gat', id]], quiet: true });
  assert.ok(!E.ripe(id));
  assert.equal(growing(G.S, id), USES.vuon.lua);
});

test('nhà tự cất cũng ở được, có hai căn thì tối về căn đã chọn', () => {
  const { game: G, property: E } = play();
  E.buy(LAND[2]);
  E.build(LAND[2], 'nha');
  G.jump(G.day + USES.nha.lau, 9);
  assert.equal(E.state(LAND[2]), 'nha');
  assert.equal(E.home(), '', 'cất xong mà chưa ngủ đêm nào thì vẫn ở nhà bà Sáu');
  assert.deepEqual(homeLook(G.S, LAND[2]), NEW_HOME);
  E.move(LAND[2]);
  assert.equal(E.home(), LAND[2]);
  E.buy(HOUSES[0]);
  assert.equal(E.home(), HOUSES[0]);
  E.move(LAND[2]);
  assert.equal(E.home(), LAND[2]);
  assert.equal(mineAs(G.S, 'nha'), LAND[2]);
  E.sell(LAND[2]);
  assert.equal(E.home(), '');
  assert.equal(mineAs(G.S, 'nha'), HOUSES[0]);
  E.move('');
  assert.equal(E.home(), '');
});

test('khách ghé nhà đất của bạn: mỗi chỗ một người, gỡ ra thì phần mô phỏng y như cũ', () => {
  const { game: G, property: E } = play();
  E.buy('datGa');
  E.build('datGa', 'quan');
  E.buy('datSen');
  E.build('datSen', 'tro');
  E.buy('nhaChe');
  assert.equal(guestsOf(G.S, 'nhaChe').cho.filter(Boolean).length, 0, 'chưa bày gì mà đã có khách ngồi');
  E.decorate('nhaChe', 'ban');
  E.decorate('nhaChe', 'hoa');
  let most = 0;
  for (const [day, h] of [
    [0, 9],
    [2, 9],
    [3, 18],
    [4, 20],
  ]) {
    const S = G.B.world(G.day0 + day, h),
      before = JSON.stringify(S);
    settle(S);
    const out = S.p.filter(p => isOut(p.pl) && PROPERTY[p.pl.split('|')[1]]);
    most = Math.max(most, out.length);
    assert.equal(new Set(out.map(p => p.pl)).size, out.length, 'hai người chung một chỗ');
    S.p.forEach((p, i) => {
      if (!out.includes(p)) return;
      const s = slotOf(p.pl);
      assert.equal(doing(S, i, (S.hour + 23) % 24), s.lam);
      assert.equal(placeName(G.B, p.pl), REGION[s.k].ten);
    });
    assert.equal(JSON.stringify(leave(S)), before);
  }
  assert.ok(most > 4, `đông nhất chỉ có ${most} người ghé`);
});

test('lưu rồi mở lại thì nhà đất còn nguyên, quay lại trước lúc mua thì tiền về lại ví', () => {
  const { game: G, property: E } = play();
  E.buy('nhaGom');
  E.paint('nhaGom', 'tim');
  E.buy('datMoi');
  E.build('datMoi', 'quan');
  G.jump(G.day + 4, 10);
  const o = JSON.parse(JSON.stringify({ seed: G.seed, over: G.B.over, day: G.day, hour: G.hour, me: G.me, log: G.log })),
    again = Game.load(o);
  assert.deepEqual(again.S.me.dat, G.S.me.dat);
  assert.equal(again.money, G.money);
  assert.deepEqual(again.S.me.loi, G.S.me.loi);
  const k = G.log.findIndex(l => l.c === 'nhaGom');
  G.rewind(k);
  assert.equal(stateOf(G.S, 'nhaGom'), 'ban');
  assert.equal(stateOf(G.S, 'datMoi'), 'ban');
  assert.equal(G.money, 42000);
  assert.equal(E.home(), '');
});

test('chuyện ở nhà đất chỉ có khi bạn đã có chỗ đó, đúng nơi, và thư cuối có nhắc', () => {
  const { game: G, property: E } = play(),
    own = SITUATIONS.filter(s => /^ban:/.test(s.noi)),
    letter = () => LETTER.ket.map(f => f(G.S, G, {})).filter(Boolean),
    short = letter().length;
  assert.ok(own.length >= 3);
  for (const s of own) {
    assert.equal(anchor(G.S, s.noi), null, s.id);
    assert.ok(!s.khi(G.S, G), s.id);
  }
  E.buy('nhaBien');
  E.buy('datGa');
  E.build('datGa', 'quan');
  E.buy('datSen');
  E.build('datSen', 'tro');
  G.jump(G.day + 3, 16);
  for (const s of own) {
    assert.ok(s.khi(G.S, G), s.id);
    const at = anchor(G.S, s.noi),
      id = mineAs(G.S, s.noi.split(':')[1]);
    assert.equal(regionAt(at.x, at.z), PROPERTY[id].vung, s.id);
    assert.equal(placeName(G.B, at.pl), REGION[PROPERTY[id].vung].ten);
  }
  const L = letter();
  assert.equal(L.length, short + 2);
  assert.ok(L.some(t => t.includes(REGION.bien.ten)));
});

test('màn kết kể ra từng chỗ bạn mua, và việc nào của bạn làm nên chỗ đó', () => {
  const app = play(),
    { game: G, property: E } = app;
  E.buy('nhaGom');
  E.buy('datSen');
  E.build('datSen', 'quan');
  E.buy('datMoi');
  G.jump(G.day + 4, 8);
  const L = compare(G.A, G.B, G.SA, G.S).filter(f => f.loai === 'dat'),
    by = Object.fromEntries(L.map(f => [f.dat, f]));
  assert.deepEqual(Object.keys(by).sort(), ['datMoi', 'datSen', 'nhaGom']);
  assert.equal(by.nhaGom.b, 'là nhà của bạn');
  assert.equal(by.datSen.b, 'có quán nước của bạn');
  assert.ok(by.datMoi.w < by.datSen.w, 'đất còn trống thì kể sau');
  for (const f of L) {
    assert.ok(f.who[0] >= 0 && f.a !== f.b, f.dat);
    assert.equal(G.B.mine(f.ib), f.ib, 'phải là việc của chính bạn');
  }
  assert.match(G.B.ev(by.datSen.ib).x.txt, /quán nước/i);
  assert.equal(compare(G.A, G.A, G.SA, G.SA).length, 0);
});
