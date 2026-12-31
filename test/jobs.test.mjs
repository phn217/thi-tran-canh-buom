// Kiểm tra việc làm và chở đồ giùm: dữ liệu viết đúng, giờ giấc, trả tiền đúng một lần, qua ngày thì sao.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ERRANDS, MEET } from '../data/errands.js';
import { ORDERS, PICKS, SONGS } from '../data/games.js';
import { ITEMS } from '../data/items.js';
import { WORK } from '../data/jobs.js';
import { byName } from '../data/residents.js';
import { Game } from '../src/game.js';
import { createErrands } from '../src/play/errands.js';
import { createJobs } from '../src/play/jobs.js';
import { ledger } from '../src/sim/ledger.js';
import { HALF, REGIONS, side } from '../src/world/area.js';
import { UP } from '../src/world/poses.js';

const CARRY = ['thung', 'lu', 'gach', 'sen', 'gio']; // những món ôm hoặc xách được, hình ở src/world/bodies.js
const inside = (u, v) => Math.abs(u) < HALF && Math.abs(v) < HALF;
const clean = text => assert.doesNotMatch(text.replace(/\{(as|ay|As|Ay)\}/g, ''), /[{}]/, text);

/* Một ván chơi tối giản, chỉ có những phần mà hai tệp kia dùng tới */
function play(known = ['pho']) {
  const G = new Game(58);
  G.arrive({ ten: 'Mai', g: 'f' });
  const app = {
    game: G,
    explore: { known: new Set(known) },
    walker: { p: { x: 0, z: 0 }, hold: k => (app.held = k) },
    people: {},
    hud: { toast: o => app.said.push(o.text), result() {} },
    clock: { pass() {} },
    sound: { play() {} },
    save() {},
    far: () => 0,
    said: [],
  };
  app.jobs = createJobs(app);
  app.errands = createErrands(app);
  return app;
}

test('việc làm: vùng, chỗ đứng, dáng, giờ, chủ, trò và lời nói đều có thật', () => {
  for (const id in WORK) {
    const w = WORK[id],
      [u, v, , act] = w.cho,
      [from, to] = w.gio;
    assert.ok(REGIONS.includes(w.vung) && inside(u, v), id);
    if (w.toi) assert.ok(inside(...w.toi), id);
    assert.ok(UP[act], `${id}: không có dáng ${act}`);
    assert.ok(w.chu in byName, `${id}: không có ai tên ${w.chu}`);
    assert.ok(from >= 5 && to <= 21 && to - from >= 5, id);
    assert.ok(w.cong[0] >= 50 && w.cong[1] > w.cong[0] && w.cong[1] <= 400, id);
    const { loai, mon, bai } = w.tro;
    if (loai === 'nhat') assert.ok(PICKS[mon].nhat.length && PICKS[mon].chua.length, id);
    if (loai === 'nho') assert.ok(ORDERS[mon].khach.length >= 4 && ORDERS[mon].mon.length >= 4, id);
    if (loai === 'nhip') assert.ok(SONGS[bai].not.length > 5, id);
    if (loai === 'thang') assert.ok(CARRY.includes(mon) && w.toi, id);
    assert.ok(['canh', 'nhip', 'nho', 'nhat', 'thang', 'dem'].includes(loai), id);
    if (w.them) assert.ok(ITEMS[w.them], id);
    assert.equal(w.tra.length, 3);
    w.tra.forEach(clean);
  }
  for (const k of REGIONS)
    assert.ok(
      Object.values(WORK).some(w => w.vung === k),
      `vùng ${k} chưa có việc gì làm`,
    );
  const most = Object.values(WORK).reduce((s, w) => s + w.cong[1], 0);
  assert.ok(most < 4000, `làm hết mọi việc trong một ngày được tới ${most} nghìn, nhiều quá`);
});

test('đồ cần chở: ai gởi, ai nhận, gặp ở đâu đều có thật, vùng nào cũng có người nhờ', () => {
  const used = new Set();
  for (const id in ERRANDS) {
    const o = ERRANDS[id];
    for (const who of [o.tu, o.toi]) {
      assert.ok(who in byName && who in MEET, `${id}: ${who}`);
      used.add(who);
    }
    assert.notEqual(o.tu, o.toi);
    assert.ok(CARRY.includes(o.cam), `${id}: không ôm được ${o.cam}`);
    assert.ok(o.cong >= 50 && o.cong <= 400, id);
    [o.dua, o.nhan].forEach(clean);
  }
  for (const who in MEET) {
    const [k, u, v] = MEET[who];
    assert.ok(REGIONS.includes(k) && inside(u, v), who);
    assert.ok(used.has(who), `${who} không gởi mà cũng không nhận gì`);
  }
  for (const k of REGIONS.filter(k => k !== 'moi'))
    assert.ok(
      Object.values(ERRANDS).some(o => MEET[o.tu][0] === k),
      k,
    );
});

test('mỗi việc một ngày làm một buổi, đúng giờ mới có người', () => {
  const app = play(REGIONS),
    G = app.game,
    [id, w] = Object.entries(WORK).find(([, w]) => w.gio[0] > 5);
  G.jump(G.day, w.gio[0] - 1);
  assert.equal(app.jobs.state(id), 'som');
  G.jump(G.day, w.gio[0]);
  assert.equal(app.jobs.state(id), 'mo');
  G.act({ s: 'lam', c: id, fx: [['nho', 'lam|' + id, G.day]], quiet: true });
  assert.equal(app.jobs.state(id), 'xong');
  G.jump(G.day + 1, w.gio[1]);
  assert.equal(app.jobs.state(id), 'tre');
  G.jump(G.day + 1, w.gio[0]);
  assert.equal(app.jobs.state(id), 'mo');
  assert.equal(
    play().jobs.list().length,
    Object.values(WORK).filter(w => w.vung === 'pho').length,
    'vùng chưa tới thì chưa biết có việc',
  );
});

test('mỗi ngày có vài món cần chở, chỉ gởi tới vùng đã tới hoặc vùng sát bên', () => {
  const seen = new Set();
  for (const known of [['pho'], ['pho', 'song', 'ga'], REGIONS]) {
    const app = play(known),
      G = app.game;
    for (let d = 0; d < 14; d++) {
      G.jump(G.day0 + d, 6);
      const L = app.errands.list();
      assert.ok(L.length >= 2 && L.length <= known.length + 1, `ngày ${d}: ${L.length} món`);
      assert.deepEqual(
        L.map(o => o.id),
        app.errands.list().map(o => o.id),
      );
      for (const o of L) {
        const [a, b] = [MEET[o.tu][0], MEET[o.toi][0]];
        assert.ok(known.includes(a) && (known.includes(b) || side(a, b)), `${o.id} đi quá xa`);
        assert.match(app.errands.whom(o.id, 'toi'), / ở \S/);
        seen.add(o.id);
      }
    }
  }
  assert.ok(seen.size > Object.keys(ERRANDS).length * 0.7, `mới thấy ${seen.size} món khác nhau`);
});

test('nhận, lấy, giao: trả tiền đúng một lần, hai bên quý bạn hơn, hôm sau lại chở được', () => {
  const app = play(),
    { game: G, errands: E } = app,
    o = E.list()[0],
    like = who => G.S.me.rel[byName[who]]?.a ?? 0,
    [money, a, b] = [G.money, like(o.tu), like(o.toi)];
  E.take(o.id);
  assert.deepEqual(E.now(), { id: o.id, day: G.day, got: false });
  assert.equal(app.held, null);
  E.pick(o.id);
  assert.equal(E.now().got, true);
  assert.equal(app.held, o.cam, 'lấy rồi thì phải cầm trên tay');
  E.give(o.id);
  assert.equal(E.now(), null);
  assert.equal(app.held, null);
  assert.equal(G.money, money + o.cong);
  assert.ok(like(o.tu) > a && like(o.toi) > b);
  assert.equal(E.list().find(x => x.id === o.id).state, 'xong');
  G.jump(G.day + 1, 6);
  assert.ok(E.list().every(x => x.state === 'mo'));
});

test('trả lại hoặc để qua ngày thì không được tiền, lỡ hẹn thì người ta phật ý', () => {
  const app = play(),
    { game: G, errands: E } = app,
    [o] = E.list(),
    like = () => G.S.me.rel[byName[o.tu]]?.a ?? 0,
    money = G.money;
  E.take(o.id);
  E.drop();
  assert.equal(like(), 0, 'chưa lấy đồ mà trả lại thì không sao');
  E.pick(o.id);
  E.morning();
  assert.ok(E.now(), 'cùng ngày thì vẫn còn chở');
  G.jump(G.day + 1, 6);
  E.morning();
  assert.equal(E.now(), null);
  assert.ok(like() < 0);
  assert.equal(G.money, money);
});

test('sổ thu chi cộng lại đúng bằng tiền trong ví', () => {
  const app = play(),
    { game: G, errands: E } = app,
    start = G.money,
    o = E.list()[0];
  E.pick(o.id);
  E.give(o.id);
  G.act({ s: 'mua', fx: [['tien', 'bạn', -45]], txt: 'Bạn mua ổ bánh mì.', quiet: true });
  G.jump(G.day + 1, 9);
  G.act({ s: 'xay', fx: [['tien', 'bạn', 6000]], quiet: true });
  G.act({ s: 'xay', c: 'pho.thuVien', fx: [['xay', 'pho', 'thuVien']], txt: 'Bạn xây thư viện.' });
  const L = ledger(G.B.over);
  assert.equal(start + L.reduce((s, x) => s + x.m, 0), G.money);
  assert.ok(L[0].day > L.at(-1).day, 'mới nhất phải đứng trước');
  assert.deepEqual(
    L.filter(x => x.day === G.day0).map(x => x.m),
    [-45, o.cong],
  );
});
