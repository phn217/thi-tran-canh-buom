// Hồ sơ một người: đang làm gì, nghĩ gì, quý bạn tới đâu, thân với ai, nhớ chuyện gì.
import { h, icon } from './dom.js';
import { portrait } from './face.js';
import { reasons } from './why.js';
import { CAST, NATIVES } from '../../data/residents.js';
import { REGION } from '../../data/regions.js';
import { line, rich, plain, P, low, jobName, doing, mind, moodWord, traitWords, relWord, topRels, dong } from '../sim/text.js';

/* Người này coi bạn là gì */
export function bond(m) {
  if (!m || (!m.k && !m.a)) return ['Chưa gặp nhau', 0];
  const a = m.a;
  if (a < -40) return ['Không muốn thấy mặt bạn', a];
  if (a < -8) return ['Đang giận bạn', a];
  if (a < 6) return ['Biết mặt bạn', a];
  if (a < 18) return ['Thấy mến bạn', a];
  if (a < 36) return ['Quý bạn', a];
  if (a < 60) return ['Coi bạn là bạn thân', a];
  return ['Coi bạn như người nhà', a];
}
export const heart = (m, name) => {
  const [text, a] = bond(m);
  return `<div class="tim" title="${name ? name + ': ' : ''}${text}"><i style="width:${Math.min(100, Math.abs(a) * 1.4)}%" class="${a < 0 ? 'gian' : ''}"></i></div>`;
};

export function createPerson(app) {
  return function open(i) {
    const { game: G } = app,
      S = G.S,
      p = S.p[i],
      c = CAST[i],
      tl = G.B,
      me = S.me?.rel[i],
      look = !S.me,
      open = look || (me?.a || 0) >= 8;
    const past = i < NATIVES ? p.mem.map(m => tl.ev(m[0])) : tl.log.filter(e => e.t === 'ban' && e.who.includes(i)),
      events = past.filter(e => e && (e.d < G.day || (e.d === G.day && e.h <= G.h)));
    const last = events
      .filter(e => e.who[0] === i && e.why?.length && G.day - e.d < 9)
      .sort((x, y) => y.w - (G.day - y.d) * 2 - x.w + (G.day - x.d) * 2)[0];
    const keep = [...events]
      .sort((x, y) => y.w - x.w)
      .slice(0, 6)
      .sort((x, y) => y.id - x.id);
    const rels = topRels(S, i)
      .map(
        ([j, o]) =>
          `<div class="thanh-so"><span>${rich(P(j))}, ${relWord(S, i, j)}</span><i class="giua" style="--mau:var(${o.a > 0 ? '--teal' : '--roof'});--tu:${o.a > 0 ? 50 : 50 + o.a / 2}%;--dai:${Math.abs(o.a) / 2}%"></i></div>`,
      )
      .join('');
    const thought = open ? rich(mind(S, i)) : '';
    const html = `<p class="lon">${rich(doing(S, i, G.h))}. ${thought}</p>
      ${look ? '' : `<section><h3>${bond(me)[0]}</h3>${heart(me)}</section>`}
      <p class="mo">${c.bio}</p>${last && open ? reasons(tl, last) : ''}
      <dl class="hai"><div><dt>Tâm trạng</dt><dd>${moodWord(p)}</dd></div><div><dt>Trong ví</dt><dd>${open ? dong(p.$) : 'Chưa thân để hỏi'}</dd></div>
      <div><dt>Tính cách</dt><dd>${traitWords(i)
        .map((t, k) => (k ? low(t) : t))
        .join(
          ', ',
        )}</dd></div><div><dt>Mong muốn</dt><dd>${!open ? 'Nói chuyện thêm sẽ biết' : p.lt === 'vc' && c.goal.startsWith('Cưới ') ? 'Cưới được rồi, giờ chỉ mong yên ổn' : c.goal}</dd></div></dl>
      <section><h3>Quan hệ</h3>${rels || '<p>Chưa thân với ai.</p>'}<p class="nho">Bên trái là ghét, bên phải là quý.</p></section>
      ${keep.length ? `<section><h3>Chuyện còn nhớ</h3><ul class="nho-lai">${keep.map(e => `<li><button type="button" class="link" data-chuyen="${e.id}">Vì sao?</button><span>${rich(line(tl, e))}</span></li>`).join('')}</ul></section>` : ''}`;
    const body = h('div', { class: 'giay', html });
    body.addEventListener('click', ev => {
      const b = ev.target.closest('[data-chuyen]');
      if (b) app.why(+b.dataset.chuyen);
    });
    const q = app.crowd.p[i];
    if (!q.hide && app.mode !== 'ket')
      body.prepend(
        h(
          'button',
          {
            type: 'button',
            class: 'nut chinh rong',
            onclick: () => {
              app.panel.close();
              app.goMeet(i);
            },
          },
          `${look ? 'Đi theo' : 'Tới gặp'} ${plain('x ' + P(i)).slice(2)}`,
        ),
      );
    app.panel.open('nguoi', c.name, body, {
      sub: `${c.age} tuổi, ${low(jobName(S, i))}${c.vung ? ', ở ' + REGION[c.vung].ten : ''}`,
      hinh: portrait(app.looks(i), { vui: p.mood / 45, size: 64 }),
    });
  };
}
/* Danh sách mọi người, gõ để tìm */
const bare = s =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase();
export function peopleList(app) {
  const S = app.game.S,
    input = h('input', { type: 'search', placeholder: 'Tìm theo tên, nghề hoặc vùng', 'aria-label': 'Tìm người' }),
    box = h('div', { class: 'nguoi-ds' });
  const score = (i, q) => {
    const n = bare(CAST[i].name),
      all = n + ' ' + bare(CAST[i].short + ' ' + jobName(S, i) + ' ' + REGION[app.folk.region(i)].ten);
    return !q
      ? 0
      : n.split(' ').pop() === q
        ? 1
        : (' ' + n).includes(' ' + q)
          ? 2
          : (' ' + all).includes(' ' + q)
            ? 3
            : all.includes(q)
              ? 4
              : 9;
  };
  const fill = () => {
    const q = bare(input.value.trim()),
      rel = i => S.me?.rel[i]?.a || 0;
    const L = app.folk
      .all()
      .map(i => [i, score(i, q)])
      .filter(x => x[1] < 9)
      .sort((a, b) => a[1] - b[1] || rel(b[0]) - rel(a[0]) || a[0] - b[0]);
    box.innerHTML =
      L.map(
        ([i]) =>
          `<button type="button" data-person="${i}">${portrait(app.looks(i), { size: 40, vui: S.p[i].mood / 45 })}<span><b>${CAST[i].name}</b><small>${S.me ? bond(S.me.rel[i])[0] : jobName(S, i)}</small></span>${S.me ? heart(S.me.rel[i]) : ''}</button>`,
      ).join('') || '<p class="nho">Không có ai khớp. Thử tên ngắn hơn, ví dụ "Lan".</p>';
  };
  input.oninput = fill;
  fill();
  return h('div', { class: 'giay' }, input, box);
}
/* Tờ giấy ghi tên mọi người */
export const createEveryone = app => () =>
  app.panel.open('moi-nguoi', 'Mọi người', peopleList(app), {
    sub: `${app.folk.total()} người đang sống ở đây`,
    hinh: icon('nhom', 26),
  });
