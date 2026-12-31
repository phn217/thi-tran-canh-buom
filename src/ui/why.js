// Vì sao: mở một chuyện ra, xem điều gì thúc đẩy, điều gì níu lại, và chuỗi nguyên nhân từ đầu tới cuối.
import { h, esc } from './dom.js';
import { line, plain, rich, cap, ask, whys, placeName } from '../sim/text.js';

/* Hai cột kéo và níu: đỏ thúc đẩy, xanh níu lại */
export function reasons(tl, e) {
  const L = whys(tl, e);
  if (!L.length) return '';
  const max = Math.max(...L.map(w => Math.abs(w[1])));
  const bar = ([text, v]) => {
    const size = Math.min(v > 0 ? 75 : 25, (Math.abs(v) / max) * (v > 0 ? 75 : 40));
    return `<div class="thanh-so"><span>${text}</span><i style="--mau:var(${v > 0 ? '--roof' : '--teal'});--tu:${v > 0 ? 25 : 25 - size}%;--dai:${size}%"></i></div>`;
  };
  return `<section class="vi-sao"><h3>${plain(ask(tl, e))}</h3>${L.map(bar).join('')}<p class="nho">Đỏ thúc đẩy, xanh níu lại.</p></section>`;
}
const isMine = e => e.t === 'ban' || e.t === 'doi';

export function createWhy(app) {
  /* Đánh số ngày cho dễ hiểu: đếm từ hôm bạn tới, trước đó là số trừ, sau khi bạn lên xe về là số cộng */
  function day(d) {
    const { day0, me } = app.game,
      n = d - day0 + 1,
      gone = app.mode === 'ket' ? d - app.finale.left.day : 0;
    if (!me) return [d, `ngày ${d}`];
    if (gone > 0) return ['+' + gone, `${gone} ngày sau khi bạn đi`];
    return n > 0 ? [n, `ngày ${n} bạn ở đây`] : ['−' + (1 - n), `${1 - n} ngày trước khi bạn tới`];
  }
  /* Chuỗi sự kiện, mỗi viên gạch bông là một ngày */
  function chain(list, tl) {
    const step = e => {
      const [num, words] = day(e.d);
      return `<li class="${isMine(e) ? 'ban' : ''}"><button type="button" class="gach" data-chuyen="${e.id}" aria-label="Xem chuyện ${words}">${num}</button><p>${rich(line(tl, e))}</p></li>`;
    };
    return `<ol class="chuoi">${list.filter(Boolean).map(step).join('')}</ol>`;
  }

  /* tl là dòng thời gian chứa sự kiện đó: game.B có bạn, game.A không có bạn */
  return function open(id, tl = app.game.B) {
    const e = tl.ev(id);
    if (!e) return;
    const G = app.game,
      back = tl.back(id),
      next = tl
        .after(id, G.day, G.h)
        .filter(n => n.t !== 'ke')
        .sort((a, b) => b.w - a.w)
        .slice(0, 4)
        .sort((a, b) => a.id - b.id);
    const long = back.length > 9 ? [...back.slice(0, 4), ...back.slice(-5)] : back;
    const body = h('div', {
      class: 'giay',
      html: `<p class="lon">${rich(line(tl, e))}</p>${reasons(tl, e)}
      ${
        back.length > 1
          ? `<section><h3>Dò ngược lại, mọi chuyện bắt đầu từ ${day(tl.ev(back[0]).d)[1]}</h3>${chain(
              long.map(n => tl.ev(n)),
              tl,
            )}</section>`
          : ''
      }
      ${next.length ? `<section><h3>Rồi dẫn tới</h3>${chain(next, tl)}</section>` : ''}
      ${back.length < 2 && !next.length ? `<p class="nho">${isMine(e) ? 'Chuyện này do chính bạn làm' : 'Chuyện này tự nhiên mà có'}, chưa dẫn tới đâu.</p>` : ''}`,
    });
    body.addEventListener('click', ev => {
      const b = ev.target.closest('[data-chuyen]');
      if (b) open(+b.dataset.chuyen, tl);
    });
    app.panel.open('chuyen', 'Vì sao có chuyện này', body, {
      sub: esc(`${cap(day(e.d)[1])}, ${e.h} giờ, ở ${placeName(tl, e.pl)}`),
    });
  };
}
