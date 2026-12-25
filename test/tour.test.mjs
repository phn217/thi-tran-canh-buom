// Cho máy tự chơi thử từ lúc xuống xe tới ngày cưới, ở vài thị trấn và vài kiểu người khác nhau.
// Xem từng bước: đặt biến môi trường XEM=1 rồi chạy lại.
import test from 'node:test';
import assert from 'node:assert/strict';
import { missing } from '../src/sim/acts.js';
import { R } from '../src/sim/rng.js';
import { Game } from '../src/game.js';
import { tour } from './rig.mjs';

const byTag = tag => (free, opts, c) => {
  const L = c.s?.chon || c.L?.chon || [];
  const k = free.findIndex(i => L.find(o => o.cau.slice(0, 12) === opts[i].text.slice(0, 12))?.nhan === tag);
  return free[Math.max(0, k)];
};

for (const [name, seed, choose, score] of [
  ['tử tế', 58, byTag('hoa'), 0.9],
  ['liều', 58, byTag('lieu'), 0.2],
  ['im lặng', 7, f => f[f.length - 1], 0.5],
  ['ngẫu nhiên', 1, (f, o, c) => f[Math.floor(R(c.x, c.z, o.length) * f.length)], 0.7],
])
  test(`chơi thử từ đầu tới cuối, kiểu ${name}, thị trấn ${seed}`, async () => {
    const { game, seen, text } = await tour(seed, choose, score);
    const own = seen.filter(s => !s.includes('song:')).length;
    assert.ok(own >= 25, `chỉ gặp ${own} tình huống`);
    for (const p of game.S.p) assert.ok(Number.isFinite(p.$) && p.$ >= 0 && Math.abs(p.mood) <= 100);
    assert.ok(game.money >= 0);
    const again = Game.load(
      JSON.parse(
        JSON.stringify({
          seed: game.seed,
          over: game.B.over,
          me: game.me,
          log: game.log,
          echo: [],
          day: game.day,
          hour: game.hour,
        }),
      ),
    );
    assert.equal(JSON.stringify(again.S), JSON.stringify(game.S), 'lưu rồi mở lại phải ra đúng như cũ');
    if (process.env.XEM)
      console.log(
        name,
        seed,
        `\n${seen.join('\n')}\n`,
        text.length,
        'câu',
        Object.keys(game.flags).join(' '),
        'còn thiếu',
        missing(game.S),
      );
  });
test('đổi một lựa chọn cũ thì những việc làm sau đó được bỏ đi', async () => {
  const { game } = await tour(58, f => f[0], 0.9),
    k = 4,
    l = game.log[k],
    n = Object.keys(game.B.over).length;
  game.rewind(k);
  assert.equal(game.log.length, k);
  assert.equal(game.day, l.day);
  assert.ok(Object.keys(game.B.over).length < n);
});
