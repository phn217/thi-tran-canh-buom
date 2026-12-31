// Bắt chuyện với tất cả mọi người ở nhiều giờ khác nhau: không câu nào thiếu tên, không việc nào làm hỏng thị trấn.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../data/chat.js';
import { KINDS, JOBS } from '../data/shops.js';
import { ITEMS } from '../data/items.js';
import { ORDERS } from '../data/games.js';
import { Talk } from '../src/story/talk.js';
import { parse, known } from '../src/story/script.js';
import { rumorKey } from '../src/sim/acts.js';
import { R } from '../src/sim/rng.js';
import { rel } from '../src/sim/sim.js';
import { rig } from './rig.mjs';

const seed = +(process.env.SO || 58);
function room(choose, score = 0.8) {
  const g = rig(seed, choose, score);
  Object.assign(g.ui, {
    minutes: 0,
    pass(m) {
      g.ui.minutes += m;
    },
    bike() {},
    shop() {},
    sellers: () => [],
    wearing: () => [],
  });
  g.talk = new Talk({ story: g.story, game: g.game, ui: g.ui });
  return g;
}
const quiet = async fn => {
  const bad = [],
    old = console.error;
  console.error = e => bad.push(String(e.stack || e));
  await fn();
  console.error = old;
  assert.deepEqual(bad.slice(0, 3), []);
};

test('câu chuyện trò viết đúng khuôn', () => {
  const walk = (v, where) => {
    if (typeof v === 'string') {
      if (/[|:]/.test(v))
        for (const l of v.split('|')) {
          const p = parse(l.replace(/^A(?=\s*[:(])/, 'Lan'));
          assert.ok(!p.mood || known(p.mood), `${where}: không có nét mặt "${p.mood}"`);
        }
      return;
    }
    if (v && typeof v === 'object') for (const k in v) walk(v[k], where + '.' + k);
  };
  walk({ ...C }, 'chat');
  for (const k in KINDS) {
    assert.ok(C.MUA[k] !== undefined, 'thiếu lời mua ở ' + k);
    assert.ok(C.LAM.tro[k], 'thiếu việc làm công ở ' + k);
    assert.ok(!C.LAM.tro[k].mon || ORDERS[C.LAM.tro[k].mon]?.khach.length >= 4, 'thiếu món cho ' + k);
    assert.ok(!C.MUA[k]?.do || ITEMS[C.MUA[k].do], 'không có món ' + C.MUA[k]?.do);
  }
  for (const k in JOBS) assert.ok(C.PHU[k], 'thiếu lời phụ việc cho ' + k);
});

test(`bắt chuyện khắp thị trấn ${seed}`, async () => {
  let turn = 0;
  const g = room(free => free[Math.floor(R(seed, turn++, 'chọn') * free.length)]),
    used = {};
  const fx = [],
    act = g.game.act.bind(g.game);
  g.game.act = o => {
    fx.push(...o.fx);
    return act(o);
  };
  await quiet(async () => {
    for (let d = 0; d < 3; d++) {
      for (const h of [8, 12, 17, 20]) {
        g.game.jump(g.game.day0 + d, h);
        g.crowd.snap(g.game.S);
        const out = g.crowd.p
          .slice(0, 100)
          .filter(p => !p.hide)
          .map(p => p.i);
        for (const i of out.filter((_, k) => k % 3 === d)) await g.talk.start(i);
      }
    }
  });
  for (const f of fx) used[f[0]] = (used[f[0]] || 0) + 1;
  if (process.env.XEM) console.log(used, g.ui.minutes, 'phút', g.text.length, 'câu,', g.game.money, 'nghìn');
  for (const k of ['quy', 'vui', 'tien', 'khach', 'biet', 'ke', 'nho', 'do']) assert.ok(used[k], 'chưa lần nào dùng tới ' + k);
  for (const p of g.game.S.p) assert.ok(Number.isFinite(p.$) && p.$ >= 0 && Number.isFinite(p.mood));
  assert.ok(g.game.money >= 0);
});

test('nhận lời giúp hai người làm hòa thì họ làm hòa thật', async () => {
  let want = '';
  const g = room((free, opts) => {
    const k = free.find(i => opts[i].text.startsWith(want));
    return k ?? free.at(-1);
  });
  g.game.act({
    s: 'thử',
    fx: [
      ['gian', 'Hương', 'Cẩm', 60],
      ['quy', 'Hương', 'bạn', 60],
      ['quy', 'Cẩm', 'bạn', 60],
    ],
    quiet: true,
  });
  const { byName } = await import('../data/residents.js'),
    x = byName['Hương'],
    y = byName['Cẩm'];
  g.game.act({ s: 'thử', fx: [['nho', `viec|hoa|${x}|${y}`]], quiet: true });
  want = 'Chuyện';
  await quiet(async () => {
    for (let d = 0; d < 6 && rel(g.game.S, x, y).a < 0; d++) {
      g.game.jump(g.game.day + 1, 9);
      g.crowd.snap(g.game.S);
      await g.talk.start(y);
    }
  });
  assert.ok(rel(g.game.S, x, y).a > 0, 'vẫn còn giận: ' + rel(g.game.S, x, y).a);
  assert.ok(
    g.game.log.some(l => /làm hòa/.test(l.txt)),
    'sổ tay phải ghi lại',
  );
});

test('kể lại một tin đồn thì người nghe biết tin đó', async () => {
  const g = room(f => f[0]),
    { game } = g;
  game.jump(game.day, 12);
  const r = game.S.ru.find(r => r.about.length && !r.dead),
    i = game.S.p.findIndex((p, k) => p.know[r.id] === undefined && !r.about.includes(k));
  game.act({ s: 'thử', fx: [['ke', rumorKey(r), i]], quiet: true });
  assert.ok(game.S.p[i].know[r.id] !== undefined);
});

test('chỉ ghé mua đồ hay chào một câu thì cũng đã biết mặt nhau', async () => {
  const g = room(() => 0);
  g.ui.sellers = () => ['may'];
  await quiet(async () => {
    g.game.jump(g.game.day0, 9);
    g.crowd.snap(g.game.S);
    const { i } = g.crowd.p.find((p, i) => i < 100 && !p.hide && !g.game.S.me.rel[i]);
    await g.talk.start(i);
    assert.ok(g.game.S.me.rel[i]?.k > 0);
    assert.equal(g.game.S.me.rel[i].a, 0);
  });
});
