// Kiểm tra câu chữ: không câu nào còn chỗ trống chưa điền, ở mọi chuyện xảy ra trong ba mươi ngày.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Timeline } from '../src/sim/timeline.js';
import { stepHour } from '../src/sim/sim.js';
import * as T from '../src/sim/text.js';
import { compare } from '../src/sim/compare.js';
import { CAST, NATIVES } from '../data/residents.js';
const bad = s => typeof s !== 'string' || !s.length || /[{}⟦⟧]|undefined|NaN|null|  /.test(s);
for (const seed of [58, 4, 77])
  test('mọi câu chữ đều đủ chỗ trống, thị trấn ' + seed, () => {
    const tl = new Timeline(seed).ensure(31),
      seen = new Set();
    for (const e of tl.log) {
      for (const s of [
        T.line(tl, e),
        T.news(tl, e).h,
        T.news(tl, e).p,
        ...T.alts(tl, e).flatMap(a => [a.h, a.n]),
        ...T.whys(tl, e).map(w => w[0]),
        ...(e.why ? [T.ask(tl, e)] : []),
        ...(e.t === 'ke' || e.t === 'ram' ? [T.rumorText(tl, e)] : []),
      ])
        assert.ok(!bad(T.plain(s)), e.t + ' ' + JSON.stringify(e.x) + ' → ' + T.plain(String(s)));
      seen.add(e.t);
    }
    const S = tl.world(1);
    let n = 0;
    while (S.day < 31) {
      tl.step(S);
      for (const t of S.talk) {
        const s = T.plain(T.bubble(S, tl, t));
        n++;
        assert.ok(!bad(s), t.k + ' ' + s);
      }
      if (S.hour % 3 === 0)
        CAST.slice(0, NATIVES).forEach((c, i) => {
          for (const s of [T.doing(S, i, (S.hour + 23) % 24), T.jobName(S, i), T.moodWord(S.p[i])])
            assert.ok(!bad(T.plain(s)), c.short + ' ' + s);
          const m = T.mind(S, i);
          assert.ok(m === '' || !bad(T.plain(m)), m);
        });
    }
    assert.ok(n > 5000);
  });
test('so sánh hai thị trấn ra câu đầy đủ', () => {
  const A = new Timeline(58).ensure(31);
  for (const t of ['cai', 'om', 'to', 'giup', 'phi'])
    for (const e of A.log.filter(e => e.t === t).slice(0, 3))
      for (const o of T.alts(A, e)) {
        const B = A.fork(e.d, e.key, o.alt).ensure(26),
          r = B.log.find(e => e.t === 'doi');
        assert.ok(!bad(T.plain(T.line(B, r))));
        assert.ok(!bad(T.plain(T.altTitle(B, r))));
        for (const f of compare(A, B, A.world(25), B.world(25))) {
          for (const s of [f.ten, f.a, f.b]) assert.ok(!bad(T.plain(s)), JSON.stringify(f));
          assert.notEqual(f.a, f.b);
        }
      }
});
