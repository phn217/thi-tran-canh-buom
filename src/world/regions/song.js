// Bến Sông: dãy phố nhìn ra sông, công viên hàng phượng, bến đò, bờ bên kia có nhà sàn.
import { E, along, bank, offset } from './kit/shapes.js';

export const banksOf = K => [bank(0, K.cx, K.cz, K.cz - E, K.cz + E), bank(1, K.cx, K.cz, K.cz - E, K.cz + E)];

export function buildSong(K) {
  const [west, east] = banksOf(K);
  K.sea();
  K.land([[-E, -E], ...west, [-E, E]]);
  K.land([[E, -E], ...east, [E, E]], '#a9c587');
  K.wet([...west, ...east.slice().reverse()], 'song');
  streets(K);
  park(K, west);
  ferry(K);
  backYards(K);
  boats(K);
  farBank(K, east);
}

function streets(K) {
  K.road('x', -E, 0.95);
  K.road('z', -E, E);
  K.zebra(-1.35, 0, 'x');
  K.zebra(0, 1.35, 'z');
  K.zebra(0, -1.35, 'z');
  K.row('z', -20.8, -2.1, 9, -1.9, Math.PI / 2, [2, 2, 3, 3, 4]);
  K.row('z', 2.1, 20.8, 9, -1.9, Math.PI / 2, [2, 3, 3, 4]);
  K.row('x', -20.9, -5.4, 8, -1.9, 0, [1, 2, 2, 3]);
  K.row('x', -20.9, -12, 4, 1.9, Math.PI, [1, 2, 3]);
}

/* Công viên bờ sông: tường kè, lan can, phượng, ghế đá */
function park(K, west) {
  const { S } = K;
  K.wall(west, 0.42, -0.3, 0.16, '#b3ac9a', 0.02);
  K.wall(west, 0.07, 0.1, 0.3, '#d3ccba', -0.1);
  for (let i = 0; i < west.length - 1; i++)
    K.pave(1.9, Math.min(west[i][0], west[i + 1][0]) - 0.05, west[i][1], west[i + 1][1], 0.128);
  along(offset(west, -0.22), 1.5, (u, v) => {
    if (Math.abs(v) < 1.1) return;
    K.at(u, v, 0, 0.12);
    S.cyl(0.035, 0.045, 0.5, '#2f6f68', 0, 0.25, 0, 7);
    S.ball(0.055, '#f2c14e', 0, 0.53, 0, 1, 1, 1, 0);
  });
  for (const [a, b] of [
    [-E, -1.1],
    [1.1, E],
  ]) {
    const line = offset(bank(0, K.cx, K.cz, a, b), -0.22);
    K.wall(line, 0.03, 0.48, 0.03, '#2f6f68');
    K.wall(line, 0.02, 0.3, 0.02, '#2f6f68');
  }
  [-19, -15.4, -6.8, -3.4, 3.6, 7.4, 11.2, 15, 18.8].forEach((v, k) => (k % 2 ? K.T.round(3.5, v, 0.95) : K.flame(3.6, v, 1.05)));
  for (const v of [-17, -5, 5.6, 9.4, 13.2, 17]) K.bench(4.9, v, Math.PI / 2);
  for (const v of [-18, -9.5, -2.4, 2.4, 9.4, 16.8]) K.lamp(2.2, v, -1, 0);
}

/* Bậc xuống nước, cầu tàu, đò ngang */
function ferry(K) {
  const { S } = K;
  K.pave(1.9, 5.95, -1.6, 1.6, 0.132);
  K.at(6.1, 0, 0, 0, false);
  for (let k = 0; k < 3; k++) S.box(0.42, 0.12, 2, '#cfc8b6', 0.1 + k * 0.34, 0.02 - k * 0.09, 0);
  for (let k = 0; k < 20; k++) S.box(0.15, 0.035, 1.05, k % 2 ? '#a5815c' : '#94714e', 1.05 + k * 0.165, 0, 0);
  for (const u of [1.3, 2.7, 4.1]) for (const v of [-0.5, 0.5]) S.cyl(0.05, 0.05, 0.95, '#6b4a33', u, 0, v, 6);
  K.deck([5.8, 0], [10.25, 0], 0.55, t => Math.max(0.035, 0.14 - t * 0.4));
  K.boat(8.9, 1.25, Math.PI / 2, { s: 1.35, son: '#2f6fa8' });
  K.board('BẾN ĐÒ', 5.71, 1.62, -1.32, Math.PI / 2, 1.5, 0.42);
  K.at(5.71, -1.32);
  for (const o of [-0.68, 0.68]) S.cyl(0.03, 0.03, 1.8, '#2f4a48', 0, 0.9, o, 6);
  K.post(5.71, -2, 0.05);
  K.post(5.71, -0.64, 0.05);
}

/* Sau dãy phố: vườn cây, luống rau, góc sân có gánh hàng */
function backYards(K) {
  const { T, rnd } = K;
  for (let k = 0; k < 13; k++) T.round(-20 + rnd() * 13, -19.5 + rnd() * 11.5, 0.9 + rnd() * 0.7);
  for (let k = 0; k < 10; k++) T.round(-20 + rnd() * 13, 7.5 + rnd() * 12.5, 0.9 + rnd() * 0.7);
  for (const [u, v] of [
    [-6.6, -5.6],
    [-9.5, -6.2],
    [-13, -5.7],
    [-17, -6],
    [-7, 14],
    [-16, 6.2],
  ])
    T.banana(u, v);
  K.beds(-10.6, 9.4, 3.2, 3.6);
  K.cottage(-15.6, 11.4, 0.5);
  K.cottage(-9.6, 16.8, -0.4, { mai: 'la' });
  for (let k = 0; k < 4; k++) K.bike(-6.4 - k * 0.3, 1.45, Math.PI);
  K.flame(-8.6, 3.8, 1);
  T.round(-6.4, 4.6, 0.85);
  K.bench(-7.6, 2.6, Math.PI);
}

function boats(K) {
  K.boat(7.4, 5.2, 0.05, { mui: true });
  K.boat(7.5, 8.6, -0.08, { hang: ['#5fa650', '#e8a83c'] });
  K.boat(7.7, 12.4, 0.1, { son: '#2f8a7f' });
  K.boat(8.8, 15.8, 0.4, { mui: true, son: '#8c3b26' });
  K.boat(12.6, 9.5, 2.7, { son: '#8a5a3c', hang: ['#d94f3a', '#5fa650'] });
  K.boat(13.6, 18, 0.3, { mui: true });
  for (const [u, v] of [
    [11, 4],
    [14.6, -3],
    [9.6, 18.8],
    [15.6, 13],
    [12, -19.2],
  ])
    K.weed(u, v, 10);
}

/* Bờ bên kia: dừa nước, nhà sàn. Chừa chỗ cho đầu cầu gỗ */
function farBank(K, east) {
  const { rnd } = K;
  along(offset(east, 0.1), 1.05, (u, v) => {
    if (Math.abs(v + 12) > 1.6 && Math.abs(v) > 0.8) K.nipa(u + 0.25 + rnd() * 0.3, v, 0.85 + rnd() * 0.5, -0.05);
  });
  for (const v of [-19, -6.5, -1.6, 4, 13, 19.6]) K.T.palm(20.3, v, 1.25 + rnd() * 0.3);
  K.cottage(19.7, 8.4, -Math.PI / 2, { mai: 'la', cao: 0.5, w: 2.8, d: 1.5 });
  K.cottage(19.6, -4.2, -Math.PI / 2, { mai: 'ton', cao: 0.45, w: 2.6, d: 1.5 });
}
