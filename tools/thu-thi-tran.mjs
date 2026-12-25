// Máy tự chơi thử một thị trấn để xem nó có đáng chơi không, trước khi thêm số vào data/towns.js.
//   node tools/thu-thi-tran.mjs 58 77 135
// Mỗi thị trấn được chơi hai lần: một người lúc nào cũng hòa giải, một người chọn bừa. Mỗi giờ gặp một chuyện, như người thật.
import { tour } from '../test/rig.mjs';
import { compare, changed } from '../src/sim/compare.js';
import { missing } from '../src/sim/acts.js';
import { tien, plain } from '../src/sim/text.js';
import { R } from '../src/sim/rng.js';
import { byName } from '../data/residents.js';

const seeds = process.argv.slice(2).map(Number).filter(Boolean);
if (!seeds.length) {
  console.log('Gõ kèm số của thị trấn, ví dụ: node tools/thu-thi-tran.mjs 58 77');
  process.exit(1);
}
/* Lựa chọn nào có nhãn này thì chọn nó, không có thì chọn cái đầu */
const byTag = tag => (free, opts, c) => {
  const all = c.s?.chon || c.L?.chon || [];
  return free.find(i => all.find(o => o.cau.slice(0, 12) === opts[i].text.slice(0, 12))?.nhan === tag) ?? free[0];
};
const STYLES = [
  ['hay hòa giải', byTag('hoa'), 0.9],
  ['chọn bừa', (free, opts, c) => free[Math.floor(R(c.x, c.z, opts.length) * free.length)], 0.5],
];

for (const seed of seeds)
  for (const [name, choose, score] of STYLES) {
    const { game, seen } = await tour(seed, choose, score, 1);
    const short = missing(game.S);
    const days = [1, 2, 3, 4, 5].map(d => seen.filter(s => s.startsWith(d + '.')).length);
    game.jump(game.day + 30, 8);
    const facts = compare(game.A, game.B, game.SA, game.S);
    const lives = game.S.p.filter((_, i) => changed(game.SA, game.S, i)).length;
    const wed = S => (S.p[byName['Hạnh']].lt === 'vc' ? 'thành' : 'không thành');
    console.log(`\nThị trấn ${seed}, ${name}`);
    console.log(
      `  Gặp ${seen.length} chuyện, từng ngày: ${days.join(', ')}. Có ${seen.filter(s => s.includes('song:')).length} chuyện xảy ra thật.`,
    );
    console.log(
      `  Tiền cưới ${short ? 'còn thiếu ' + tien(short) : 'đủ'}. Đám cưới: có bạn ${wed(game.S)}, không có bạn ${wed(game.SA)}.`,
    );
    console.log(`  Sau ba mươi ngày: ${facts.length} chỗ khác nhau, đời ${lives} người đổi hướng.`);
    for (const f of facts.slice(0, 4))
      console.log(`    ${plain(f.ten)}: không có bạn thì ${plain(f.a)} / có bạn thì ${plain(f.b)}`);
  }
