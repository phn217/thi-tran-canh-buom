// Tấm bản đồ: ảnh chín vùng ghép lại, gạch úp trên những ô chưa đi tới, nhãn và dấu chỉ chỗ.
import { calm, h, icon } from '../dom.js';
import { REGION } from '../../../data/regions.js';
import { REGIONS, SIZE, TILE, WORLD, centre, place, regionAt, tileKey, tilesOf, toTile } from '../../world/area.js';
import { homeSpot, homeSpots, shopSpots } from './places.js';
import { TILE_PICTURE } from './pictures.js';

const ARROW =
  '<svg viewBox="-12 -13 24 26" width="34" height="37" aria-hidden="true"><path d="M0-10L8 8.6 0 4.2-8 8.6z" fill="#d8377a" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/></svg>';
const part = v => ((v + WORLD) / (WORLD * 2)).toFixed(4);
const at = (x, z) => `--x:${part(x)};--y:${part(z)}`;
const cellOf = k => [REGIONS.indexOf(k) % 3, Math.floor(REGIONS.indexOf(k) / 3)];
/* Chín ô nhỏ nằm ở góc nào ít che nhãn nhất, góc dưới bên trái được ưu tiên. spots: những chỗ có nhãn, tính từ giữa vùng */
const CORNERS = [
  ['duoi trai', -1, 1],
  ['duoi phai', 1, 1],
  ['tren phai', 1, -1],
  ['tren trai', -1, -1],
];
function corner(spots) {
  const hides = ([, a, b]) => spots.filter(([u, v]) => u * a > 5 && v * b > 9).length;
  return CORNERS.reduce((best, o) => (hides(o) < hides(best) ? o : best))[0];
}
/* Chỗ sát mép bản đồ thì nhãn nép vào trong */
const tuck = u => (u > 12 ? ' nep-phai' : u < -12 ? ' nep-trai' : '');

export const count = n => h('i', { class: 'viec-so', title: `${n} chuyện đang diễn ra` }, n);
export const lotBadge = () => h('i', { class: 'dat-so', title: 'Có đất trống', html: icon('nha', 14) });

/* on: { go(x, z, cảnh), zoom(mã vùng), lot(mã vùng), home(mã nhà đất), pick(cảnh) } */
export function createSheet(app, on) {
  const { explore: X, pictures } = app,
    land = h('div', { class: 'tam' }),
    over = h('div', { class: 'lop' }),
    nine = h('div', { class: 'chin' }),
    word = h('p', { class: 'bao', role: 'status', hidden: true }),
    el = h('div', { class: 'khung' }, land, over, nine, word),
    S = { el };
  let zoomed = null,
    timer = 0;
  el.style.setProperty('--gach', `url(${TILE_PICTURE.toDataURL()})`);
  const open = (x, z) => X.open.has(tileKey(Math.floor(toTile(x)), Math.floor(toTile(z))));

  /* ---------- Đất và gạch ---------- */
  function cover() {
    land.replaceChildren();
    for (const k of X.known) {
      const [c, r] = cellOf(k),
        p = pictures.top(k);
      p.className = 'dat';
      p.style.cssText = `--c:${c};--r:${r}`;
      land.append(p);
    }
    const fresh = new Set(X.fresh);
    X.fresh = [];
    for (let c = 0; c < 12; c++)
      for (let r = 0; r < 12; r++) {
        const t = tileKey(c, r);
        if (X.open.has(t) && (!fresh.has(t) || calm.matches)) continue;
        const o = h('i', { class: 'o', style: `--c:${c};--r:${r}` }, h('b', { class: 't' }));
        land.append(o);
        if (X.open.has(t)) flip(o, c, r);
      }
  }
  /* Ô mới đi tới thì lật lên, ô gần chỗ bạn đứng lật trước */
  function flip(o, c, r) {
    const me = app.walker.p,
      dx = c + 0.5 - toTile(me.x),
      dy = r + 0.5 - toTile(me.z),
      L = Math.hypot(dx, dy) || 1,
      axis = `${(-dy / L).toFixed(3)},${(dx / L).toFixed(3)},0`,
      k = regionAt((c + 0.5) * TILE - WORLD, (r + 0.5) * TILE - WORLD),
      face = pictures.crop(k, 96, c % 4, r % 4),
      turn = (lift, deg) => ({ transform: `perspective(520px) translateZ(${lift}px) rotate3d(${axis},${deg}deg)` });
    face.className = 's';
    face.style.transform = `rotate3d(${axis},180deg)`;
    o.append(face);
    o.classList.add('lat');
    o.animate([turn(0, 0), turn(44, 90), turn(0, 180)], {
      duration: 600,
      delay: 350 + Math.min(900, L * 90),
      easing: 'cubic-bezier(.4,.1,.4,1)',
      fill: 'both',
    }).onfinish = () => o.remove();
  }

  /* ---------- Nhãn khi xem cả tấm ---------- */
  /* Nhãn nằm ở mép trên của phần đất đã mở */
  function nameSpot(k) {
    const { x, z } = centre(k),
      L = tilesOf(k)
        .map((t, i) => [X.open.has(t), i % 4, i >> 2])
        .filter(o => o[0]),
      cs = L.map(o => o[1]),
      left = Math.min(...cs),
      right = Math.max(...cs),
      top = Math.min(...L.map(o => o[2]));
    return at(x - SIZE / 2 + ((left + right + 1) / 2) * TILE, z - SIZE / 2 + (top + 0.42) * TILE);
  }
  function whole(marks) {
    for (const k of X.known) {
      const n = marks.filter(m => regionAt(m.x, m.z) === k).length;
      over.append(
        h(
          'button',
          { type: 'button', class: 'nhan lon', style: nameSpot(k), onclick: () => on.zoom(k) },
          h('b', {}, REGION[k].ten),
          n > 0 && count(n),
          app.lots.free(k) && lotBadge(),
        ),
      );
    }
  }

  /* ---------- Nhãn khi xem một vùng ---------- */
  function near(k, marks, picked) {
    const V = REGION[k],
      tag = (text, u, v, cls = '') => {
        const p = place(k, u, v);
        if (open(p.x, p.z)) over.append(h('span', { class: 'noi-chon gan' + cls + tuck(u), style: at(p.x, p.z) }, text));
      };
    for (const [t, u, v] of V.cho) tag(t, u, v);
    if (k === 'pho') old();
    const { dat } = V,
      c = centre(k),
      homes = app.mode === 'choi' ? homeSpots(app, k) : [],
      spot = place(k, dat.u, dat.v);
    nine.className =
      'chin ' +
      corner([
        ...V.cho.map(([, u, v]) => [u, v]),
        [dat.u, dat.v],
        ...[...homes, ...marks.filter(m => regionAt(m.x, m.z) === k)].map(o => [o.x - c.x, o.z - c.z]),
      ]);
    if (open(spot.x, spot.z)) {
      const now = app.lots.word(k);
      if (now) tag(now, dat.u, dat.v, ' da-xay');
      else
        over.append(
          h(
            'button',
            {
              type: 'button',
              class: 'lo gan' + tuck(dat.u),
              'aria-label': 'Đất trống: ' + dat.ten,
              style: at(spot.x, spot.z) + `;width:${(dat.w / SIZE) * 100}%;height:${(dat.d / SIZE) * 100}%`,
              onclick: () => on.lot(k),
            },
            h('span', {}, 'Đất trống'),
          ),
        );
    }
    for (const o of homes)
      over.append(
        h(
          'button',
          {
            type: 'button',
            class: 'nha-ban gan' + (o.cua ? '' : ' rao') + tuck(o.x - c.x),
            style: at(o.x, o.z),
            onclick: () => on.home(o.id),
          },
          o.ten,
        ),
      );
    const load = app.mode === 'choi' && app.around.load();
    for (const m of load ? [...marks, load] : marks) {
      if (regionAt(m.x, m.z) !== k) continue;
      const b = h(
        'button',
        {
          type: 'button',
          class:
            'ghim gan' + (m.main ? ' chinh' : m.edge ? ' cho' : '') + (m.c && m.c === picked ? ' chon' : '') + tuck(m.x - c.x),
          style: at(m.x, m.z),
          onclick: () => on.go(m.x, m.z, m.c),
        },
        h('b', {}, m.title),
        h('i'),
      );
      b.scene = m.c;
      over.append(b);
    }
  }
  /* Quán xá đánh số và nhà bà Sáu ở Phố Cũ */
  function old() {
    for (const o of shopSpots(app))
      over.append(
        h(
          'button',
          {
            type: 'button',
            class: 'so-quan gan' + (o.mo ? '' : ' nghi'),
            style: at(o.x, o.z),
            title: o.ten,
            'aria-label': o.ten,
            onclick: () => on.go(o.x, o.z),
          },
          o.so,
        ),
      );
    const p = homeSpot();
    over.append(
      h('button', { type: 'button', class: 'nha-ban gan', style: at(p.x, p.z), onclick: () => on.go(p.x, p.z) }, 'Nhà bà Sáu'),
    );
  }
  /* Chín ô nhỏ ở góc: đang xem vùng nào, bấm để sang vùng khác */
  function switcher() {
    nine.replaceChildren(
      ...REGIONS.map(k => {
        const known = X.known.has(k),
          b = h('button', {
            type: 'button',
            class: (k === zoomed ? 'day' : '') + (known ? '' : ' chua'),
            title: known ? REGION[k].ten : 'Chưa tới',
            'aria-label': known ? REGION[k].ten : 'Chưa tới: ' + REGION[k].goi,
            'aria-current': k === zoomed ? 'true' : null,
            onclick: () => (known ? on.zoom(k) : S.say(REGION[k].goi + '. Bạn chưa tới đó')),
          });
        if (known) b.append(pictures.crop(k, 64));
        return b;
      }),
    );
  }

  /* ---------- Dùng từ ngoài ---------- */
  S.zoom = (k, marks, me, picked) => {
    zoomed = k;
    const [c, r] = k ? cellOf(k) : [0, 0];
    el.style.setProperty('--z', k ? 3 : 1);
    el.style.setProperty('--cx', c);
    el.style.setProperty('--cy', r);
    el.classList.toggle('vao-gan', !!k);
    word.hidden = true;
    over.replaceChildren();
    whole(marks);
    if (k) {
      near(k, marks, picked);
      switcher();
    }
    if (me)
      over.append(
        h('div', {
          class: 'dang-dung',
          role: 'img',
          'aria-label': 'Bạn đang ở đây',
          style: `${at(me.x, me.z)};--a:${(180 - (me.a * 180) / Math.PI).toFixed(1)}deg`,
          html: ARROW,
        }),
      );
  };
  /* Làm nổi dấu của một cảnh */
  S.pick = c => {
    for (const b of over.querySelectorAll('.ghim')) b.classList.toggle('chon', b.scene === c);
  };
  S.say = text => {
    word.textContent = text;
    word.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => {
      word.hidden = true;
    }, 2800);
  };
  /* Điểm vừa bấm trên bản đồ là chỗ nào trong thung lũng */
  const where = e => {
    const o = el.getBoundingClientRect(),
      [c, r] = zoomed ? cellOf(zoomed) : [0, 0],
      z = zoomed ? 3 : 1,
      real = (v, i) => ((v + i) / z) * WORLD * 2 - WORLD;
    return { x: real((e.clientX - o.left) / o.width, c), z: real((e.clientY - o.top) / o.height, r) };
  };
  el.addEventListener('click', e => {
    if (e.target.closest('button')) return;
    const p = where(e);
    on.go(p.x, p.z);
  });
  el.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      if (e.deltaY > 12 && zoomed) on.zoom(null);
      else if (e.deltaY < -12 && !zoomed) {
        const p = where(e),
          k = regionAt(p.x, p.z);
        if (X.known.has(k)) on.zoom(k);
      }
    },
    { passive: false },
  );
  cover();
  return S;
}
