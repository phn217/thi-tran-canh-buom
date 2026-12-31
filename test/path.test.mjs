// Tìm đường đi bộ ngoài Phố Cũ: vòng qua vật cản, và không bao giờ trả về một đường rỗng.
import test from 'node:test';
import assert from 'node:assert/strict';
import { place } from '../src/world/area.js';
import { findPath, forget } from '../src/world/path.js';
import { blocked, rect } from '../src/world/solid.js';

const at = (u, v) => place('tre', u, v); // Rừng Tre lúc chưa trồng cây nào, chỉ có mấy bức tường dựng ngay dưới đây
const wall = (u0, u1, v0, v1) => {
  const a = at(u0, v0),
    b = at(u1, v1);
  rect(a.x, b.x, a.z, b.z, 2);
};
wall(-6, 6, 0, 0.6); // một bức tường dài
for (const [a, b, c, d] of [
  [9, 15, 9, 9.4],
  [9, 15, 14.6, 15],
  [9, 9.4, 9, 15],
  [14.6, 15, 9, 15],
])
  wall(a, b, c, d); // một cái sân kín bốn bề
forget();

test('đi vòng qua bức tường và tới đúng chỗ', () => {
  const p = at(0, -3),
    q = at(0, 4),
    way = findPath(p, q);
  assert.ok(way.length > 1, 'phải đi vòng');
  assert.deepEqual(way.at(-1), { x: q.x, z: q.z });
  let here = p;
  for (const t of way) {
    for (let k = 0; k <= 40; k++) {
      const x = here.x + ((t.x - here.x) * k) / 40,
        z = here.z + ((t.z - here.z) * k) / 40;
      assert.ok(!blocked(x, z, 0.05), 'đi xuyên tường');
    }
    here = t;
  }
});

test('chỗ kín không vào được thì dừng ở ngay bên ngoài', () => {
  const end = findPath(at(4, 12), at(12, 12)).at(-1),
    q = at(12, 12),
    d = Math.max(Math.abs(end.x - q.x), Math.abs(end.z - q.z));
  assert.ok(d > 3 && d < 3.6, `dừng cách giữa sân ${d}`);
});

test('đang đứng ở chỗ gần đích nhất rồi thì không trả về đường rỗng', () => {
  const out = findPath(at(4, 12), at(12, 12)).at(-1); // sát tường, muốn vào trong
  assert.equal(findPath(out, at(12, 12)), null);
  const inside = at(12, 12);
  assert.deepEqual(findPath(inside, inside), [inside]); // tới đúng chỗ đang đứng
  for (let k = 0; k < 200; k++) {
    const way = findPath(
      at(8 + (k % 20) * 0.41, 8 + ((k * 7) % 20) * 0.41),
      at(8 + ((k * 3) % 20) * 0.41, 8 + ((k * 11) % 20) * 0.41),
    );
    assert.ok(way === null || way.length > 0);
  }
});
