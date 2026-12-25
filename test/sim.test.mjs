// Kiểm tra bộ mô phỏng: cùng số thì ra cùng lịch sử, đổi quá khứ chỉ đổi từ ngày đó trở đi, nguyên nhân đi trước kết quả.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Timeline } from '../src/sim/timeline.js';
import { CAST } from '../data/residents.js';
import { R } from '../src/sim/rng.js';
const id = n => CAST.findIndex(c => c.short === n),
  A = new Timeline(58).ensure(31);
const q = A.log.find(e => e.t === 'cai' && e.who[0] === id('Lan') && e.who[1] === id('Minh'));
test('cùng số thị trấn cho cùng lịch sử', () => {
  const B = new Timeline(58).ensure(31);
  assert.deepEqual(B.snaps, A.snaps);
  assert.deepEqual(B.log, A.log);
});
test('tua lại rồi chạy tiếp ra đúng như cũ', () => {
  const S = A.world(9);
  while (S.day < 12) A.step(S);
  assert.equal(JSON.stringify(S), A.snaps[12]);
  assert.equal(JSON.stringify(A.world(9, 14)), JSON.stringify(A.world(9, 14)));
});
test('nhánh giữ nguyên quá khứ và chỉ khác từ ngày bị đổi', () => {
  const B = A.fork(q.d, q.key, 'xinloi').ensure(31);
  assert.deepEqual(B.snaps.slice(0, q.d + 1), A.snaps.slice(0, q.d + 1));
  assert.deepEqual(
    B.log.filter(e => e.id < q.id),
    A.log.filter(e => e.id < q.id),
  );
  assert.notEqual(B.snaps[31], A.snaps[31]);
  assert.ok(B.log.some(e => e.t === 'doi'));
});
test('nhánh chạy lại từ đầu ra cùng kết quả (để lưu và chia sẻ)', () => {
  const B = A.fork(q.d, q.key, 'xinloi').ensure(20),
    C = new Timeline(58, { [q.key]: 'xinloi' }).ensure(20);
  assert.equal(B.snaps[20], C.snaps[20]);
  assert.deepEqual(
    B.log.filter(e => e.d < 20),
    C.log.filter(e => e.d < 20),
  );
});
test('đổi rồi mà không ai liên quan thì phần còn lại gần như không xáo trộn', () => {
  const e = A.log.find(e => e.t === 'giup' && e.d === 1),
    B = A.fork(1, e.key, 'lo').ensure(3),
    a = A.world(2),
    b = B.world(2);
  const same = a.p.filter((p, i) => p.pl === b.p[i].pl && p.job === b.p[i].job && p.love === b.p[i].love).length;
  assert.ok(same >= 95, same + ' người giữ nguyên');
});
test('câu chuyện mở đầu: cãi nhau ngày 5 dẫn tới quán đóng và chia tay, xin lỗi thì cưới', () => {
  const shut = A.log.find(e => e.t === 'dong' && e.who[0] === id('Lan')),
    split = A.log.find(e => e.t === 'chia' && e.who.includes(id('Hạnh'))),
    B = A.fork(q.d, q.key, 'xinloi').ensure(31);
  assert.equal(q.d, 5);
  assert.ok(A.chain(shut.id, q.id));
  assert.ok(A.chain(split.id, q.id));
  assert.ok(!B.log.some(e => e.t === 'dong' && e.who[0] === id('Lan')));
  assert.ok(B.log.some(e => e.t === 'cuoi' && e.who.includes(id('Hạnh'))));
});
test('nguyên nhân luôn xảy ra trước kết quả', () => {
  for (const e of A.log) for (const c of e.c) assert.ok(c < e.id && A.ev(c), `${e.t} ${e.id} <- ${c}`);
});
for (const s of [1, 7, 23, 999])
  test('30 ngày không lỗi, thị trấn ' + s, () => {
    const T = new Timeline(s).ensure(31),
      S = T.world(31);
    S.p.forEach((p, i) => {
      assert.ok(Number.isFinite(p.$) && p.$ >= 0, CAST[i].short + ' ' + p.$);
      assert.ok(Math.abs(p.mood) <= 100);
      assert.ok(p.love < 0 || S.p[p.love].love === i, 'yêu một phía ' + CAST[i].short);
      if (CAST[i].age < 20) {
        assert.equal(p.love, -1);
      }
      for (const k in p.rel) {
        assert.ok(Math.abs(p.rel[k].a) <= 100);
        if (CAST[i].age < 20 || CAST[k].age < 20) assert.equal(p.rel[k].r, 0);
      }
      if (p.boss >= 0) assert.ok(S.b[p.boss].open);
    });
    const lots = S.b.filter(b => b.open && b.lot >= 0).map(b => b.lot);
    assert.equal(new Set(lots).size, lots.length);
    assert.ok(S.b.every(b => Number.isFinite(b.cash)));
  });
test('mọi cách đổi đều chạy được', () => {
  const ALT = {
    cai: ['xinloi', 'tranh', 'lon'],
    ke: ['im', 'them'],
    giup: ['lo'],
    om: ['khoe'],
    dong: ['vay', 'giam'],
    to: ['im', 'nguoc'],
    vay: ['tuchoi'],
    tuchoi: ['chovay'],
    hoa: ['khong'],
    hoan: ['cuoi'],
    chia: ['khoan'],
    nhan: ['khong'],
    chonghi: ['giu'],
    phi: ['khong'],
    bao: ['khong'],
    le: ['khong'],
    dien: ['khong'],
    gat: ['matmua'],
    bong: ['thua'],
    mo2: ['khong'],
  };
  for (const [t, as] of Object.entries(ALT)) {
    const e = A.log.find(e => e.t === t);
    if (!e) continue;
    for (const a of as) {
      const B = A.fork(e.d, e.key, a).ensure(e.d + 2);
      assert.ok(
        B.log.some(x => x.t === 'doi' && x.x.of === t && x.x.alt === a),
        t + ' ' + a,
      );
    }
  }
  for (const t of ['tien', 'mat', 'om', 'gap']) {
    const B = A.fork(6, `+|6|${t}|0,3`, 1).ensure(8);
    assert.ok(B.log.some(x => x.t === 'doi' && x.x.alt === t));
  }
});
test('số ngẫu nhiên phân bố đều', () => {
  let s = 0;
  for (let i = 0; i < 20000; i++) s += R(5, i, 'x');
  assert.ok(Math.abs(s / 20000 - 0.5) < 0.01);
});
test('nhặt được tiền rồi cưới được thì dò ra đường nối', () => {
  const B = A.fork(5, `+|5|tien|${id('Hạnh')}`, 1).ensure(26),
    root = B.log.find(e => e.t === 'doi' && e.d === 5),
    wed = B.log.find(e => e.t === 'cuoi' && e.who.includes(id('Hạnh')));
  assert.ok(wed, 'Hạnh cưới được');
  assert.ok(B.chain(wed.id, root.id), 'có đường nối từ túi tiền tới đám cưới');
});
