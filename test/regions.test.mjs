// Kiểm tra các vùng quanh Phố Cũ: người ở đó, giờ giấc của họ, đất trống và chuyện ai dọn tới Xóm Mới.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILDINGS } from '../data/buildings.js';
import { PHU } from '../data/chat.js';
import { LOOKS } from '../data/looks.js';
import { VILLAGES } from '../data/newcomers.js';
import { REGION } from '../data/regions.js';
import { CAST, NATIVES, byName } from '../data/residents.js';
import { ITEMS } from '../data/items.js';
import { JOBS } from '../data/shops.js';
import { TALK } from '../data/talk.js';
import { arrivals, finished, households, useOf } from '../src/sim/growth.js';
import { leave, settle } from '../src/sim/settle.js';
import { doing, jobName, placeName, pron } from '../src/sim/text.js';
import { Timeline } from '../src/sim/timeline.js';
import { spot } from '../src/world/spots.js';

const NEW = CAST.slice(NATIVES);
/* Một thị trấn đã chọn xong những lô này, mỗi lô xong một ngày */
const built = (...L) => ({
  day: 30,
  me: { xay: Object.fromEntries(L.map(([k, c], o) => [k, { c, d: 4 + o, o }])) },
});

test('60 người mới đều có nhà, có việc, có giờ giấc và lời để nói', () => {
  assert.equal(NEW.length, 60);
  assert.equal(new Set(CAST.map(c => c.short)).size, CAST.length, 'trùng tên');
  for (const c of NEW) {
    const V = VILLAGES[c.vung];
    assert.ok(REGION[c.vung], `${c.short}: vùng ${c.vung}`);
    assert.ok(c.vung === 'moi' || V.nha[c.nha], `${c.short}: nhà ${c.nha}`);
    assert.ok(c.job in JOBS || ['hs', 'huu', 'noitro', 'tudo', 'ruong', 'ho'].includes(c.job), `${c.short}: nghề ${c.job}`);
    assert.ok(LOOKS[c.short], `${c.short}: chưa có quần áo`);
    assert.ok(TALK['p_' + c.vung]?.length > 2 && V.tin?.length > 2, `${c.vung}: thiếu câu nói`);
    if (c.age >= 16 && c.job in JOBS) assert.ok(PHU[c.job], `${c.short}: thiếu lời lúc phụ việc`);
    let last = -1;
    for (const s of c.lich) {
      assert.ok(s.h > last && s.h < 24, `${c.short}: giờ ${s.h}`);
      assert.ok(s.cho === 'nha' || (V.cho[s.cho] && s.lam), `${c.short}: chỗ ${s.cho}`);
      last = s.h;
    }
    assert.equal(c.lich.at(-1).cho, 'nha', `${c.short}: tối phải về nhà`);
  }
});

test('ghép người mới vào rồi gỡ ra thì phần mô phỏng không đổi', () => {
  const tl = new Timeline(58),
    S = tl.world(3, 10),
    before = JSON.stringify(S);
  settle(S);
  assert.equal(S.p.length, CAST.length);
  assert.equal(JSON.stringify(leave(S)), before);
});

test('giờ nào người mới cũng có chỗ đứng, có câu tả đang làm gì', () => {
  const S = settle(new Timeline(4).world(6, 1));
  S.me = built(['song', 'choNoi'], ['pho', 'thuVien'], ['ga', 'choDem']).me;
  for (let h = 1; h <= 24; h++) {
    S.hour = h;
    settle(S);
    for (const c of NEW) {
      const p = S.p[c.id],
        s = spot(p.pl);
      assert.ok(Number.isFinite(s.x + s.z + s.a), `${c.short} ${h}h: ${p.pl}`);
      assert.ok(placeName(S, p.pl, c.id), c.short);
      assert.ok(doing(S, c.id) && jobName(S, c.id) && pron(c.id, { g: 'f' }).you, `${c.short} ${h}h`);
    }
  }
});

test('mỗi vùng có ba cách dùng đất, tên người có ý kiến đều có thật', () => {
  assert.deepEqual(Object.keys(BUILDINGS).sort(), Object.keys(REGION).sort());
  for (const [k, B] of Object.entries(BUILDINGS)) {
    assert.deepEqual(Object.keys(B), REGION[k].dat.chon, k);
    for (const [c, o] of Object.entries(B)) {
      assert.equal(o.y.length, 4, `${k}.${c}: phải đủ bốn ý kiến`);
      for (const [who, says, v] of o.y) assert.ok(byName[who] !== undefined && says && Math.abs(v) === 1, `${k}.${c}: ${who}`);
      assert.ok(o.ke.length >= 2 && o.duoc.length && o.mat.length && o.nut && o.ta && o.xong, `${k}.${c}`);
      assert.ok(o.gia >= 0 && o.lau >= 0 && o.them >= 1, `${k}.${c}`);
      for (const f of o.lam || []) {
        if (f[0] === 'do') assert.ok(ITEMS[f[1]], `${k}.${c}: món ${f[1]}`);
        if (['quy', 'vui', 'hai', 'tien'].includes(f[0]))
          assert.ok(f[1] === 'ban' || byName[f[1]] !== undefined, `${k}.${c}: ${f}`);
      }
    }
  }
});

test('xây xong thì có người dọn tới, xây hết chín lô thì đủ 160 người', () => {
  const S = built(['song', 'choNoi'], ['pho', 'yen']);
  assert.equal(useOf(S, 'song', 3), 'dang');
  assert.equal(useOf(S, 'song', 4), 'choNoi');
  assert.equal(useOf(S, 'gom'), 'trong');
  assert.equal(finished(S, 4).length, 1);
  assert.deepEqual(households(S, 3), []);
  assert.equal(households(S, 4)[0], 'a');
  assert.ok(households(S, 4).includes('b'), 'chợ nổi thì gánh hàng bông dọn tới');
  assert.equal(arrivals(S, 4).length >= 6, true);
  const keys = Object.keys(BUILDINGS);
  for (const pick of [0, 1, 2]) {
    const all = built(...keys.map(k => [k, Object.keys(BUILDINGS[k])[pick]]));
    let had = [];
    for (let d = 3; d < 15; d++) {
      const now = households(all, d);
      assert.deepEqual(now.slice(0, had.length), had, 'ai tới rồi thì ở luôn, không đổi nhà');
      had = now;
    }
    assert.equal(had.length, 8);
  }
});
