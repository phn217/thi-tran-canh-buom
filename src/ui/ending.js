// Màn kết, phần chữ: lịch ba mươi ngày, thư bà Sáu, so hai thị trấn, và tấm hình mang về.
// Phần hình ở src/play/finale.js, câu chữ của thư và tên gọi ở data/ending.js.
import { $, h, show, icon } from './dom.js';
import { portrait } from './face.js';
import { DAYS, LETTER, STILL, NAMES, NOBODY } from '../../data/ending.js';
import { SITUATIONS } from '../../data/situations/index.js';
import { byName } from '../../data/residents.js';
import { compare, changed } from '../sim/compare.js';
import { line, plain, rich } from '../sim/text.js';

const TABS = [
  ['thu', 'Thư bà Sáu'],
  ['so', 'Nếu bạn không tới'],
  ['hinh', 'Mang về'],
];
const MOST = { xay: 3, dat: 3, quan: 3, doi: 3, ban: 3, viec: 2, tien: 1 }; // mỗi loại kể nhiều nhất mấy chuyện
const LINES = 5; // thư nhắc lại nhiều nhất mấy việc bạn đã làm

/* Đếm mỗi kiểu lựa chọn có bao nhiêu trong trò chơi, để kiểu ít gặp không bị thiệt */
const supply = {};
(function count(o) {
  if (Array.isArray(o)) o.forEach(count);
  else if (o && typeof o === 'object') {
    if (typeof o.nhan === 'string') supply[o.nhan] = (supply[o.nhan] || 0) + 1;
    Object.values(o).forEach(count);
  }
})(SITUATIONS);

/* Người ta gọi bạn là gì, và lúc bạn giống như vậy nhất */
export function nameOf(log) {
  const n = {};
  for (const l of log) if (NAMES[l.tag]) n[l.tag] = (n[l.tag] || 0) + 1;
  const best = Object.keys(n).sort((a, b) => n[b] / Math.sqrt(supply[b]) - n[a] / Math.sqrt(supply[a]))[0];
  if (!best) return { ...NOBODY, luc: '' };
  const like = log.filter(l => l.tag === best && l.txt);
  return { ...NAMES[best], luc: (like.find(l => l.thu) || like.at(-1))?.txt || '' };
}
/* Ghép thư: mở đầu, những việc bạn đã làm, rồi lời kết */
export function letterOf(G, before) {
  const S = G.S,
    say = L => L.map(f => f(S, G, before)).filter(Boolean);
  const true30 = l =>
    l.thu &&
    (!l.doi || S.p[byName[l.doi[0]]].love === byName[l.doi[1]]) &&
    STILL.every(([who, ok]) => !l.thu.includes(who) || ok(S));
  const all = [...new Set(G.log.filter(true30).map(l => l.thu))],
    step = Math.max(1, (all.length - 1) / (LINES - 1));
  const some = all.length <= LINES ? all : Array.from({ length: LINES }, (_, k) => all[Math.round(k * step)]);
  return [...say(LETTER.mo), ...some, ...say(LETTER.ket)];
}
/* Chọn những chỗ khác nhau đáng kể nhất, mỗi loại vài chuyện */
export function pickFacts(L) {
  const n = {};
  return L.filter(f => (n[f.loai] = (n[f.loai] || 0) + 1) <= MOST[f.loai]).slice(0, 10);
}

export function createEnding(app) {
  const box = $('#ket'),
    E = {},
    F = app.finale;
  let tab = '',
    facts = [],
    lives = 0,
    before = {},
    stay = 0;
  const sheet = h('article', { class: 'to-ket', 'aria-label': 'Ba mươi ngày sau' });

  /* ---------- Vạch chia hai thị trấn ---------- */
  const sideA = h('span', { class: 'ben a' }, 'Không có bạn'),
    sideB = h('span', { class: 'ben b' }, 'Có bạn');
  const bar = h(
    'div',
    {
      class: 'vach',
      role: 'slider',
      tabIndex: 0,
      'aria-label': 'Vạch chia hai thị trấn',
      'aria-valuemin': '0',
      'aria-valuemax': '100',
    },
    h('i', {
      html: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6"/></svg>',
    }),
  );
  const cut = v => F.sweep(Math.max(0.04, Math.min(0.96, v)));
  function place() {
    const x = F.cut * F.wide;
    bar.style.transform = `translateX(${x}px)`;
    bar.setAttribute('aria-valuenow', Math.round(F.cut * 100));
    sideA.style.right = `calc(100% - ${x - 14}px)`;
    sideB.style.left = `${x + 14}px`;
    sideA.classList.toggle('chat', x < sideA.offsetWidth + 20); // nửa bên đó hẹp quá thì cất nhãn đi
    sideB.classList.toggle('chat', F.wide - x < sideB.offsetWidth + 20);
  }
  F.oncut = place;
  bar.onpointerdown = e => {
    bar.setPointerCapture(e.pointerId);
    e.preventDefault();
    bar.focus({ preventScroll: true });
  };
  bar.onpointermove = e => {
    if (bar.hasPointerCapture(e.pointerId)) cut(e.clientX / F.wide);
  };
  bar.onkeydown = e => {
    const d = { ArrowLeft: -0.05, ArrowRight: 0.05 }[e.key];
    if (!d) return;
    e.preventDefault();
    e.stopPropagation();
    cut(F.cut + d);
  };
  const halves = h('div', { class: 'hai-ben' }, sideA, sideB, bar);

  /* ---------- Chia màn hình: hình một bên, giấy một bên ---------- */
  function room(sec) {
    const W = innerWidth,
      H = innerHeight,
      wide = W > H * 1.05,
      w = wide ? Math.round(Math.min(450, W * 0.47)) : W,
      k = tab === 'thu' ? 0.62 : 0.55,
      tall = wide ? H : Math.round(H * k);
    box.classList.toggle('doc', !wide);
    for (const [name, v] of [
      ['--giay-w', w],
      ['--giay-h', tall],
      ['--hinh-w', wide ? W - w : W],
      ['--hinh-h', wide ? H : H - tall],
    ])
      document.body.style.setProperty(name, v + 'px');
    F.room(wide ? W - w : W, wide ? H : H - tall, sec);
  }
  E.size = () => {
    if (tab) room(0);
    else F.start();
  };

  /* ---------- Từ lúc lên xe tới ngày thứ ba mươi ---------- */
  E.run = async () => {
    const G = app.game;
    app.mode = 'ket';
    app.panel.close();
    app.hud.show(false);
    app.labels.clear();
    F.start();
    tab = '';
    stay = G.stay;
    before = { cuoiTruoc: G.S.p[byName['Hạnh']].lt === 'vc' };
    const skip = h('button', { type: 'button', class: 'nut', onclick: F.hurry }, 'Bỏ qua');
    box.replaceChildren(
      h(
        'div',
        { class: 'roi' },
        h('p', {}, stay > 1 ? `Bạn lên xe, sau ${stay} ngày ở thị trấn.` : 'Bạn lên xe, ngay trong ngày đầu tiên.'),
        skip,
      ),
    );
    show(box);
    await F.depart();
    const num = h('strong', {}, '1'),
      list = h('ol', { class: 'tin-troi' });
    box.replaceChildren(
      h(
        'div',
        { class: 'troi' },
        h('section', { class: 'lich-troi' }, h('b', {}, 'Bạn đi được'), num, h('span', {}, 'ngày')),
        list,
        skip,
      ),
    );
    await F.pass((n, text) => {
      num.textContent = n;
      if (!text) return;
      list.append(h('li', {}, h('small', {}, `Ngày ${n}`), h('p', {}, plain(text))));
      while (list.children.length > (innerWidth < 760 ? 3 : 5)) list.firstChild.remove();
    });
    measure();
    box.replaceChildren(halves, sheet);
    open('thu');
  };
  function measure() {
    const G = app.game,
      met = new Set(G.B.log.filter(e => e.t === 'ban').flatMap(e => e.who));
    facts = pickFacts(compare(G.A, G.B, G.SA, G.S, met));
    lives = G.S.p.filter((_, i) => changed(G.SA, G.S, i)).length;
  }

  /* ---------- Tờ giấy ---------- */
  function open(k) {
    const from = tab;
    tab = k;
    halves.classList.toggle('mo', k === 'so');
    const nav = h(
      'div',
      { class: 'the', role: 'tablist' },
      TABS.map(([id, text]) =>
        h(
          'button',
          {
            type: 'button',
            role: 'tab',
            'aria-selected': String(id === k),
            onclick: () => {
              if (id !== tab) open(id);
            },
          },
          text,
        ),
      ),
    );
    const body = h('div', { class: 'than', role: 'tabpanel', tabIndex: -1 }, { thu: letter, so: contrast, hinh: keepsake }[k]());
    sheet.replaceChildren(nav, body);
    body.focus({ preventScroll: true });
    room(from ? 0.5 : 0.8);
    F.sweep(k === 'so' ? 0.5 : 0, 1.4);
    if (k === 'hinh') F.group();
    else F.whole();
  }
  const next = (k, text) => h('button', { type: 'button', class: 'nut chinh to rong', onclick: () => open(k) }, text);

  function letter() {
    const G = app.game,
      bs = byName['Bà Sáu'];
    return [
      h(
        'div',
        { class: 'thu' },
        h(
          'header',
          {},
          h('span', { html: portrait(app.looks(bs), { size: 60, vui: 0.8 }) }),
          h('p', {}, `Nhà bà Sáu, ${DAYS} ngày sau khi bạn đi`),
        ),
        h('p', {}, `${G.me.ten} à,`),
        letterOf(G, before).map(t => h('p', {}, t)),
        h('p', { class: 'ky' }, 'Bà Sáu'),
      ),
      h('div', { class: 'cuoi' }, next('so', 'Nếu bạn không tới thì sao?')),
    ];
  }

  /* Việc bạn làm đã dẫn tới chỗ khác nhau này */
  function cause(f) {
    const { B, log } = app.game,
      lower = t => (t.startsWith('Bạn ') ? 'b' + t.slice(1) : t),
      m = f.ib && B.mine(f.ib);
    if (m) {
      const e = B.ev(m),
        told = log.find(l => l.key === e.key)?.txt || plain(line(B, e));
      return told.startsWith('Bạn ') ? 'Từ lúc ' + lower(told) : 'Nhờ bạn: ' + told;
    }
    const e = B.log.findLast(e => e.t === 'ban' && e.w > 8 && f.who.some(i => e.who.includes(i))),
      told = e ? plain(line(B, e)) : '';
    return told.startsWith('Bạn ') ? 'Trước đó ' + lower(told) : '';
  }
  function contrast() {
    const G = app.game,
      list = h(
        'ul',
        { class: 'khac' },
        facts.map(f => {
          const from = cause(f),
            id = f.ib || f.ia,
            go = h('button', { type: 'button', class: 'nut', onclick: () => visit(f, li) }, 'Tới xem');
          const li = h(
            'li',
            {},
            h('h3', { html: rich(f.ten) }),
            h(
              'dl',
              {},
              h('div', {}, h('dt', {}, 'Không có bạn'), h('dd', {}, plain(f.a))),
              h('div', { class: 'co' }, h('dt', {}, 'Có bạn'), h('dd', {}, plain(f.b))),
            ),
            from && h('p', { class: 'nho' }, from),
            h(
              'div',
              { class: 'hang' },
              go,
              id &&
                !f.dat &&
                h('button', { type: 'button', class: 'link', onclick: () => app.why(id, f.ib ? G.B : G.A) }, 'Vì sao?'),
            ),
          );
          return li;
        }),
      );
    const back = h(
      'button',
      {
        type: 'button',
        class: 'link lui',
        hidden: true,
        onclick: () => {
          visit(null);
        },
      },
      'Lùi ra xem cả thị trấn',
    );
    function visit(f, li) {
      for (const o of list.children) o.classList.toggle('dang', o === li);
      show(back, !!f);
      if (f) {
        F.visit(f);
        if (F.cut < 0.2 || F.cut > 0.8) F.sweep(0.5, 0.6);
      } else F.whole();
    }
    return [
      h(
        'div',
        { class: 'giay' },
        h(
          'p',
          { class: 'lon' },
          facts.length
            ? 'Hai thị trấn này giống hệt nhau tới sáng bạn xuống xe. Bên trái là thị trấn không có bạn. Kéo vạch ở giữa để so.'
            : 'Hai thị trấn vẫn giống nhau. Bạn đi nhẹ quá, không ai kịp đổi đời.',
        ),
        back,
        list,
        facts.length > 0 && lives > 0 && h('p', {}, `Tính ra, đời của ${lives} người đã rẽ sang hướng khác.`),
        next('hinh', 'Chụp tấm hình chia tay'),
      ),
    ];
  }

  const mixed = () => (app.game.log.length ? `dính vào ${app.game.log.length} chuyện` : 'chưa dính vào chuyện nào');
  function keepsake() {
    const G = app.game,
      me = nameOf(G.log),
      fond = Object.values(G.S.me.rel).filter(m => m.a >= 18).length,
      shots = h('div', { class: 'da-chup' });
    const snap = h('button', {
      type: 'button',
      class: 'nut hong to rong',
      onclick: async () => {
        const pic = picture(me),
          a = h('a', { href: pic.toDataURL('image/jpeg', 0.92), download: 'thi-tran-canh-buom.jpg' });
        app.sound.play('duoc');
        a.click();
        shots.replaceChildren(
          h('img', { src: a.href, alt: 'Tấm hình bạn vừa chụp với cả nhóm' }),
          h('p', { class: 'nho' }, 'Đã tải hình về máy. Nếu chưa thấy, nhấn giữ vào hình để lưu.'),
        );
      },
    });
    snap.innerHTML = icon('anh', 22) + '<span>Chụp và lưu hình</span>';
    return [
      h(
        'div',
        { class: 'giay mang-ve' },
        h(
          'div',
          {},
          h('p', {}, 'Ở đây người ta gọi bạn là'),
          h('h2', {}, me.ten),
          h('p', { class: 'lon' }, me.ta),
          me.luc && h('p', { class: 'nho' }, 'Nhất là lúc ' + (me.luc.startsWith('Bạn ') ? 'b' + me.luc.slice(1) : me.luc)),
        ),
        h(
          'p',
          {},
          `Bạn ở lại ${stay} ngày, ${mixed()}, và ${fond ? `${fond} người quý bạn thật lòng` : 'chưa kịp thân với ai'}.`,
        ),
        h('p', { class: 'nho' }, 'Xoay hình tới góc bạn thích rồi hãy chụp.'),
        snap,
        shots,
        h(
          'section',
          {},
          h('h3', {}, 'Rồi sao nữa?'),
          h(
            'div',
            { class: 'loi-ra' },
            h('button', { type: 'button', class: 'nut chinh', onclick: () => app.flow.stay(F.left) }, 'Ở lại thêm vài ngày'),
            h('button', { type: 'button', class: 'nut', onclick: app.flow.other }, 'Tới một thị trấn khác'),
            h('button', { type: 'button', class: 'nut', onclick: app.flow.again }, 'Chơi lại từ đầu'),
          ),
          h('p', { class: 'nho' }, 'Thị trấn khác cũng có từng ấy người, nhưng duyên nợ và chuyện xảy ra thì khác.'),
        ),
      ),
    ];
  }

  /* Tấm hình lưu về: cảnh đang thấy ở trên, lời ở dưới */
  function picture(me) {
    const W = 1080,
      H = 1350,
      top = 900,
      m = 44,
      out = Object.assign(document.createElement('canvas'), { width: W, height: H }),
      g = out.getContext('2d'),
      lens = app.cam.cam.clone();
    lens.aspect = (W - m * 2) / top;
    lens.updateProjectionMatrix();
    app.people.g.visible = true;
    g.fillStyle = '#fbfdfc';
    g.fillRect(0, 0, W, H);
    g.drawImage(app.loop.shoot(lens, W - m * 2, top), m, m);
    g.fillStyle = '#0f5a55';
    g.font = '400 58px Bungee';
    g.fillText('Thị trấn Cánh Bướm', m, top + m + 92, W - m * 2);
    g.fillStyle = '#123532';
    g.font = '800 44px "Be Vietnam Pro"';
    g.fillText(`${app.game.me.ten}, ${me.ten.toLowerCase()}`, m, top + m + 170, W - m * 2);
    g.fillStyle = '#4b6662';
    g.font = '400 32px "Be Vietnam Pro"';
    wrap(g, me.ta, m, top + m + 226, W - m * 2, 44);
    g.fillText(`Ở lại ${stay} ngày, ${mixed()}`, m, H - m - 8, W - m * 2);
    return out;
  }

  E.close = () => {
    tab = '';
    F.leave();
    show(box, false);
    box.replaceChildren();
  };
  return E;
}
/* Viết chữ xuống dòng khi hết bề ngang */
function wrap(g, text, x, y, max, step) {
  let row = '';
  for (const w of text.split(' ')) {
    if (row && g.measureText(row + ' ' + w).width > max) {
      g.fillText(row, x, y);
      y += step;
      row = w;
    } else row = row ? row + ' ' + w : w;
  }
  g.fillText(row, x, y);
}
