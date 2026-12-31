// Kiểm tra quần áo: danh mục viết đúng, ai bán cũng có thật, mặc cởi đúng thứ tự, mua thì trừ tiền một lần, quay lại thì trả đồ.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CLOTHES, CUTS, DRAWERS, DYES, SELLERS } from '../data/clothes.js';
import { MUA } from '../data/chat.js';
import { HAIRS, LOOKS } from '../data/looks.js';
import { byName } from '../data/residents.js';
import { KINDS } from '../data/shops.js';
import { Game } from '../src/game.js';
import { BARE, START, off, outfit, put } from '../src/play/outfit.js';
import { createShops, discount } from '../src/play/shopping.js';
import { known, parse } from '../src/story/script.js';

const SLOTS = ['ao', 'khoac', 'quan', 'bo', 'non', 'kinh', 'co', 'lung'],
  all = Object.values(CLOTHES);
const clean = text => assert.doesNotMatch(text.replace(/\{(as|ay|As|Ay|am|an|Am|An)\}/g, ''), /[{}]/, text);

/* Một ván chơi tối giản, chỉ có những phần mà src/play/shopping.js dùng tới */
function play(hour = 9, regions = ['pho']) {
  const G = new Game(58);
  G.arrive({ ten: 'Mai', g: 'f' });
  G.jump(G.day0, hour);
  const app = {
    game: G,
    explore: { known: new Set(regions) },
    crowd: { p: Array.from({ length: 200 }, () => ({ hide: false, x: 0, z: 0 })), moods() {} },
    sound: { play() {} },
    random: () => 0.3,
    dress() {},
    save() {},
  };
  app.shops = createShops(app);
  app.at = k => app.shops.list().find(o => o.k === k)?.i;
  return app;
}

test('danh mục: chỗ mặc, giá, người bán, vẻ ngoài và lời khen đều đúng khuôn', () => {
  for (const o of all) {
    assert.ok(SLOTS.includes(o.cho), `${o.id}: không có chỗ mặc ${o.cho}`);
    assert.ok(
      DRAWERS.some(d => d.cho.includes(o.cho)),
      `${o.id}: không nằm trong ngăn nào`,
    );
    assert.ok(o.gia >= 20 && o.gia <= 2000 && o.gia % 5 === 0, `${o.id}: giá ${o.gia}`);
    assert.ok(SELLERS[o.ban], `${o.id}: không có người bán ${o.ban}`);
    for (const k in o.mac) assert.ok(k in START || k in BARE, `${o.id}: không có dáng ${k}`);
    for (const line of o.khen || []) {
      const l = parse(line.replace(/^A(?=\s*[:(])/, 'Lan'));
      assert.ok(!l.mood || known(l.mood), `${o.id}: không có nét mặt "${l.mood}"`);
      clean(line);
    }
  }
  assert.equal(new Set(all.map(o => o.ten)).size, all.length, 'có hai món trùng tên');
});

test('người bán: là quán có thật hoặc người có thật, ai cũng có hàng và có lời để nói', () => {
  for (const k in SELLERS) {
    assert.ok(KINDS[k] || k in byName, k);
    assert.ok(
      all.some(o => o.ban === k),
      `${k} không bán gì`,
    );
    clean(SELLERS[k].cau);
    for (const kind of ['moi', 'thu', 'cam']) {
      assert.ok(SELLERS[k][kind].length > 0, `${k} thiếu lời ${kind}`);
      SELLERS[k][kind].forEach(clean);
    }
    if (KINDS[k] && k !== 'taphoa') assert.equal(MUA[k], null, `${k} có màn riêng thì khỏi mua trong lúc trò chuyện`);
  }
  assert.equal(Object.keys(CUTS.kieu).length, 8);
  for (const c in DYES.mau) assert.match(c, /^#[0-9a-f]{6}$/);
  assert.ok(HAIRS.length);
});

test('cư dân chỉ mặc những món có hình', () => {
  const fine = new Set([...Object.keys(START), ...Object.keys(BARE)]);
  for (const name in LOOKS) for (const k in LOOKS[name]) assert.ok(fine.has(k), `${name}: không có dáng ${k}`);
});

test('mặc vào cởi ra', () => {
  const me = { ten: 'Mai', ao: '#123456', quan: '#654321', non: 'la', mac: {} };
  assert.equal(outfit(me).ao, '#123456');
  me.mac = put(me.mac, 'socDo');
  assert.equal(outfit(me).soc, CLOTHES.socDo.mac.soc);
  me.mac = put(me.mac, 'daiDo'); // nguyên bộ thì che áo và quần
  assert.equal(outfit(me).dai, 1);
  assert.equal(outfit(me).soc, '');
  me.mac = put(me.mac, 'jean'); // mặc quần thì thôi nguyên bộ, áo cũ trở lại
  assert.equal(outfit(me).dai, 0);
  assert.equal(outfit(me).soc, CLOTHES.socDo.mac.soc);
  assert.equal(outfit(me).quan, CLOTHES.jean.mac.quan);
  assert.equal(outfit(me).non, 'la');
  me.mac = off(me.mac, 'non');
  assert.equal(outfit(me).non, '');
  me.mac = off(off(me.mac, 'ao'), 'quan');
  assert.equal(outfit(me).ao, '#123456');
  assert.equal(outfit(me).quan, '#654321');
  me.mac = { ao: 'socDo', non: 'khong co mon nay' };
  assert.equal(outfit(me, () => false).ao, '#123456', 'món chưa mua thì không mặc');
  assert.equal(outfit(me).non, 'la', 'mã món lạ thì bỏ qua');
});

test('càng quý bạn càng bớt', () => {
  assert.equal(discount(0), 0);
  assert.ok(discount(20) > 0 && discount(60) > discount(20) && discount(100) < 0.3);
});

test('mua: trừ tiền đúng giá, mặc luôn, không mua hai lần, không mua chịu', () => {
  const app = play(),
    { shops: M, game: G } = app,
    i = app.at('may'),
    gia = M.price(CLOTHES.socDo.gia, i),
    had = G.money;
  assert.ok(M.keys(i).includes('may'));
  assert.equal(M.buy('socDo', i), true);
  assert.equal(G.money, had - gia);
  assert.ok(M.own('socDo'));
  assert.equal(M.look().soc, CLOTHES.socDo.mac.soc);
  assert.equal(M.buy('socDo', i), false);
  assert.equal(G.money, had - gia);
  assert.equal(M.buy('canhXanh', i), true);
  assert.equal(M.buy('vet', i), false, 'không đủ tiền thì thôi');
  assert.ok(G.money >= 0);
  M.off('lung');
  assert.equal(M.look().canh, '');
  M.reset();
  assert.equal(M.look().ao, START.ao);
  M.mix();
  assert.ok(M.wearing().every(o => M.own(o.id)));
});

test('quay lại một lựa chọn thì món mua sau đó không còn, tiền trở lại như cũ', () => {
  const app = play(),
    { shops: M, game: G } = app,
    i = app.at('may'),
    had = G.money;
  M.buy('canhXanh', i); // món lớn thì ghi vào sổ
  G.jump(G.day, 11);
  M.hair('toc', 'bim', app.at('toc'));
  assert.equal(M.look().toc, 'bim');
  const k = G.log.findIndex(l => l.s === 'mua');
  assert.ok(k >= 0);
  G.rewind(k);
  assert.equal(G.money, had);
  assert.ok(!M.own('canhXanh'));
  assert.equal(M.look().canh, '');
  assert.equal(M.look().toc, START.toc);
});

test('hết giờ thì đóng cửa, chưa tới vùng nào thì chưa biết ai bán ở đó', () => {
  const day = play(9).shops.list(),
    night = play(20).shops.list();
  assert.ok(day.find(o => o.k === 'may').co);
  assert.ok(!night.find(o => o.k === 'may').co);
  assert.match(night.find(o => o.k === 'may').note, /mai 8 giờ/);
  assert.ok(!day.some(o => o.k === 'Chị Giang'));
  assert.ok(
    play(9, ['pho', 'tre'])
      .shops.list()
      .some(o => o.k === 'Chị Giang'),
  );
});
