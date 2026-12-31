// Kiểm tra chuyện xây trên đất trống: trả tiền, bao lâu thì xong, ai vui ai buồn, ai ghé, ai tới phụ.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILDINGS } from '../data/buildings.js';
import { REGION } from '../data/regions.js';
import { CAST, NATIVES, byName } from '../data/residents.js';
import { VISITORS } from '../data/visitors.js';
import { Game } from '../src/game.js';
import { households, useOf } from '../src/sim/growth.js';
import { isOut, slotOf } from '../src/sim/outing.js';
import { leave, settle } from '../src/sim/settle.js';
import { doing, line, news, placeName } from '../src/sim/text.js';

const POSES =
  'dung tay khoanh noi nghe cai vay ban an go quet cay vui buon khoc cau duc mang gio dt doc om dua xin nghi chi dan bua xe so'.split(
    ' ',
  );
const start = (money = 90000) => {
  const G = new Game(58);
  G.arrive({ ten: 'Mai', g: 'f' });
  G.act({ s: 'thu', fx: [['tien', 'bạn', money], ...CAST.slice(0, 30).map(c => ['quy', c.short, 'bạn', 40])], quiet: true });
  return G;
};
const build = (G, k, c) => G.act({ s: 'xay', c: `${k}.${c}`, fx: [['xay', k, c]], txt: 'Bạn xây.' });

test('chọn xây thì tốn đúng tiền, đúng ngày thì xong, báo một tin và có người dọn tới', () => {
  for (const [k, c] of [
    ['pho', 'thuVien'],
    ['song', 'cau'],
    ['bien', 'yen'],
  ]) {
    const G = start(),
      o = BUILDINGS[k][c],
      had = G.money;
    build(G, k, c);
    assert.equal(G.money, had - o.gia * 1000, `${k}.${c}: tiền`);
    assert.equal(useOf(G.S, k), 'dang');
    assert.equal(households(G.S).length, 0);
    build(G, k, 'yen'); // lô đã chọn rồi thì không chọn lại được
    assert.equal(G.money, had - o.gia * 1000);
    assert.equal(G.S.me.xay[k].c, c);
    G.jump(G.day0 + o.lau - 1, 20);
    assert.equal(useOf(G.S, k), 'dang', `${k}.${c}: xong sớm quá`);
    G.jump(G.day0 + o.lau, 8);
    assert.equal(useOf(G.S, k), c, `${k}.${c}: chưa xong`);
    const told = G.B.events(G.day).filter(e => e.t === 'xay');
    assert.equal(told.length, 1);
    assert.ok(line(G.B, told[0]).includes(c === 'yen' ? o.xong : REGION[k].ten));
    assert.equal(news(G.B, told[0]).h, o.xong);
    assert.ok(G.B.mine(told[0].id), 'phải tính là vì bạn');
    assert.ok(households(G.S).includes('a'), 'xong công trình đầu tiên thì có nhà dọn tới');
    assert.ok(G.S.p.filter(p => p.xa).length < CAST.filter(c => c.vung === 'moi').length);
  }
});

test('chiều ý ai thì người đó quý bạn hơn, trái ý ai thì họ phật lòng', () => {
  for (const k in BUILDINGS)
    for (const c in BUILDINGS[k]) {
      const G = start(),
        was = Object.fromEntries(BUILDINGS[k][c].y.map(([who]) => [who, G.S.me.rel[byName[who]]?.a ?? 0]));
      build(G, k, c);
      for (const [who, , v] of BUILDINGS[k][c].y) {
        const now = G.S.me.rel[byName[who]].a;
        assert.ok(v > 0 ? now > was[who] : now < was[who], `${k}.${c}: ${who} từ ${was[who]} thành ${now}`);
      }
    }
});

test('dữ liệu khách ghé: đủ mọi công trình, đúng tên người, đúng dáng', () => {
  for (const k in BUILDINGS)
    for (const c of ['dang', ...Object.keys(BUILDINGS[k])]) {
      const V = VISITORS[k]?.[c],
        where = `${k}.${c}`;
      assert.ok(V, `${where}: chưa có khách`);
      assert.ok(V.gio.length && V.gio.every(([a, z]) => a >= 0 && z > a && z <= 24), `${where}: giờ`);
      assert.ok(V.cho.length > 1 && V.cho.length <= 12, `${where}: ${V.cho.length} chỗ`);
      V.cho.forEach(([u, v, a, act, more = {}], n) => {
        assert.ok(Math.abs(u) < 21.5 && Math.abs(v) < 21.5 && Math.abs(a) < 7, `${where} ${n}: chỗ đứng`);
        assert.ok(!act || POSES.includes(Array.isArray(act) ? act[0] : act), `${where} ${n}: dáng ${act}`);
        for (const name of more.ai || []) assert.ok(name in byName, `${where} ${n}: không có ai tên ${name}`);
        assert.match(slotOf(`d|${k}|${c}|${n}`).lam, /^Đang .+[^.]$/, `${where} ${n}: câu tả`);
      });
    }
});

test('khách đứng đúng chỗ, mỗi chỗ một người, gỡ ra thì phần mô phỏng y như cũ', () => {
  const G = start();
  for (const k in BUILDINGS) build(G, k, Object.keys(BUILDINGS[k])[1]);
  let most = 0;
  for (const [day, h] of [
    [0, 8],
    [0, 15],
    [5, 8],
    [5, 16],
    [6, 20],
  ]) {
    const S = G.B.world(G.day0 + day, h),
      before = JSON.stringify(S);
    settle(S);
    const out = S.p.filter(p => isOut(p.pl));
    most = Math.max(most, out.length);
    assert.equal(new Set(out.map(p => p.pl)).size, out.length, 'hai người chung một chỗ');
    S.p.forEach((p, i) => {
      if (!isOut(p.pl)) return;
      const s = slotOf(p.pl);
      assert.equal(doing(S, i, (S.hour + 23) % 24), s.lam);
      assert.equal(placeName(G.B, p.pl), REGION[s.k].ten);
      if (!day) assert.ok(S.me.rel[i].a >= 10, `${CAST[i].short} chưa quý bạn mà đã tới phụ`);
    });
    assert.equal(JSON.stringify(leave(S)), before);
    assert.equal(S.p.length, NATIVES);
  }
  assert.ok(most > 15, `đông nhất chỉ có ${most} người ghé`);
});

test('người chính bận thì có người khác đứng thay, và ghi đúng việc họ đang làm', () => {
  const G = start();
  build(G, 'ga', 'sanKhau');
  const S = G.B.world(G.day0 + BUILDINGS.ga.sanKhau.lau + 1, 20),
    [, , , , more] = VISITORS.ga.sanKhau.cho[0];
  S.w = 'nang';
  for (const name of more.ai) S.p[byName[name]].sick = 3;
  settle(S);
  const sub = S.p.find(p => p.pl === 'd|ga|sanKhau|0|thay');
  assert.ok(sub, 'sân khấu bỏ trống');
  assert.equal(slotOf(sub.pl).lam, more.thay);
  leave(S);
  assert.ok(S.p.every(p => !isOut(p.pl)));
});
