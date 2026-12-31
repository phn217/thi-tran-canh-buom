// Nhớ món: bảng ghi món nào của ai úp lại sau vài giây, bạn nhớ rồi chọn. Danh sách ở data/games.js.
import { $, h } from '../dom.js';
import { ORDERS } from '../../../data/games.js';

export async function nho(g, tro) {
  const { app, stage } = g,
    set = ORDERS[tro.mon] || ORDERS.pho,
    seed = Math.floor(app.random() * 1e6),
    take = (L, n, k) =>
      [...L]
        .map((v, i) => [(Math.sin(seed + k * 99 + i * 12.9898) * 43758.5453) % 1, v])
        .sort((a, b) => a[0] - b[0])
        .slice(0, n)
        .map(x => x[1]);
  const n = 4,
    who = take(set.khach, n, 1),
    what = take(set.mon, n, 2),
    cards = who.map((w, i) => h('div', { class: 'khach' }, h('b', {}, w), h('span', {}, what[i])));
  g.put(h('div', { class: 'ban' }, cards));
  g.say(set.nhin || 'Nhìn kỹ ai gọi món gì. Bảng úp lại sau vài giây.');
  await g.wait(app.fast ? 50 : 5200);
  cards.forEach(c => c.classList.add('up'));
  let right = 0;
  for (const [q, i] of take(
    who.map((_, i) => i),
    n,
    3,
  ).entries()) {
    g.say(set.hoi ? set.hoi.replace('{k}', who[i]) : `${set.goi} thứ ${q + 1}: ${who[i]} gọi gì?`);
    cards.forEach((c, k) => c.classList.toggle('dang-hoi', k === i));
    const k = await new Promise(r => {
      const btns = take(what, n, 4 + q).map(w => h('button', { type: 'button', onclick: () => r(w) }, w));
      g.pick = b => btns[b]?.click();
      $('.mon', stage)?.remove();
      stage.append(h('div', { class: 'mon' }, btns));
      if (!app.touch) btns[0].focus();
    });
    const ok = k === what[i];
    if (ok) right++;
    cards[i].classList.add(ok ? 'trung' : 'truot');
    cards[i].classList.remove('up');
    g.sound(ok ? 'trung' : 'hut', q);
  }
  $('.mon', stage)?.remove();
  return right / n;
}
