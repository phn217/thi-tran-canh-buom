// Bản đồ vẽ tay: một ô nhỏ ở góc khi đi đường, và bản đồ lớn để chọn chỗ muốn tới.
import {
  HOUSES,
  LANE,
  WALK,
  ROADS,
  POND,
  PIER,
  DINH,
  BANYAN,
  MARKET,
  STALLS,
  SCHOOL,
  PITCH,
  STOP,
  BOARD,
  local,
  DEPTH,
  houseOf,
} from '../world/map.js';
import { h } from './dom.js';

const K = 14,
  R = 22,
  SIZE = R * 2 * K; // số điểm ảnh cho mỗi ô, nửa bề rộng thị trấn
const px = v => (v + R) * K;
export const PLACES = [
  ['Chợ', MARKET.x, MARKET.z],
  ['Ao sen', POND.x, POND.z],
  ['Đình', DINH.x, DINH.z],
  ['Trường', SCHOOL.x, SCHOOL.z],
  ['Bến xe', STOP.x, STOP.z - 2],
  ['Sân bóng', PITCH.x, PITCH.z],
  ['Ruộng', -6, 17.4],
  ['Bảng tin', BOARD.x, BOARD.z],
];

let base = null;
function town() {
  if (base) return base;
  base = document.createElement('canvas');
  base.width = base.height = SIZE;
  const c = base.getContext('2d'),
    box = (x0, z0, w, d, col) => {
      c.fillStyle = col;
      c.fillRect(px(x0), px(z0), w * K, d * K);
    };
  box(-R, -R, R * 2, R * 2, '#bcd39c');
  for (const [x, w] of [
    [-20.6, 7],
    [-10, 8.2],
    [1.9, 8.2],
  ])
    for (let z = 14.2; z < 21; z += 1.7) box(x, z, w, 1.45, z % 3.4 < 1.7 ? '#a9c673' : '#c9d583');
  box(18, 1.6, 2.8, 10, '#7dbdb8');
  for (const r of ROADS) {
    box(-R, r - WALK, R * 2, WALK * 2, '#e6dfcd');
    box(r - WALK, -R, WALK * 2, R * 2, '#e6dfcd');
  }
  for (const r of ROADS) {
    box(-R, r - LANE, R * 2, LANE * 2, '#a9b0ac');
    box(r - LANE, -R, LANE * 2, R * 2, '#a9b0ac');
  }
  c.fillStyle = '#6db3b0';
  c.beginPath();
  c.arc(px(POND.x), px(POND.z), POND.r * K, 0, 7);
  c.fill();
  c.fillStyle = '#e59ab8';
  for (let k = 0; k < 7; k++) {
    c.beginPath();
    c.arc(px(POND.x + Math.cos(k * 2.4) * 1.4), px(POND.z + Math.sin(k * 2.4) * 1.3), 4, 0, 7);
    c.fill();
  }
  box(PIER.x0, PIER.z0, PIER.x1 - PIER.x0, PIER.z1 - PIER.z0, '#a5815c');
  box(MARKET.x - MARKET.w / 2, MARKET.z - MARKET.d / 2, MARKET.w, MARKET.d, '#2f8a7f');
  for (const x of STALLS) box(x - 0.45, 8.7, 0.9, 0.7, '#f2c14e');
  box(DINH.x - DINH.d / 2, DINH.z - DINH.w / 2, DINH.d, DINH.w, '#b4452e');
  box(SCHOOL.x - SCHOOL.d / 2, SCHOOL.z - SCHOOL.w / 2, SCHOOL.d, SCHOOL.w, '#e6b84f');
  box(PITCH.x - PITCH.w / 2, PITCH.z - PITCH.d / 2, PITCH.w, PITCH.d, '#93bd6b');
  c.strokeStyle = '#f4f6ec';
  c.lineWidth = 2;
  c.strokeRect(px(PITCH.x - PITCH.w / 2) + 3, px(PITCH.z - PITCH.d / 2) + 3, PITCH.w * K - 6, PITCH.d * K - 6);
  c.fillStyle = '#4c8c5a';
  c.beginPath();
  c.arc(px(BANYAN.x), px(BANYAN.z), 1.15 * K, 0, 7);
  c.fill();
  HOUSES.forEach((o, i) => {
    const a = local(o, -o.w / 2, 0),
      b = local(o, o.w / 2, -DEPTH),
      x = Math.min(a.x, b.x),
      z = Math.min(a.z, b.z),
      w = Math.abs(a.x - b.x),
      d = Math.abs(a.z - b.z);
    box(x, z, w, d, '#8c3a28');
    box(x + 0.06, z + 0.06, w - 0.12, d - 0.12, ['#b4452e', '#c25a3c', '#a94a33', '#4d8f88'][i % 4]);
  });
  return base;
}
function dot(c, x, y, r, col, line) {
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fillStyle = col;
  c.fill();
  if (line) {
    c.strokeStyle = line;
    c.lineWidth = 2;
    c.stroke();
  }
}
function arrow(c, x, y, a, s) {
  c.save();
  c.translate(x, y);
  c.rotate(Math.PI - a);
  c.beginPath();
  c.moveTo(0, -s);
  c.lineTo(s * 0.75, s * 0.8);
  c.lineTo(0, s * 0.4);
  c.lineTo(-s * 0.75, s * 0.8);
  c.closePath();
  c.fillStyle = '#d8377a';
  c.strokeStyle = '#fff';
  c.lineWidth = 2.5;
  c.stroke();
  c.fill();
  c.restore();
}

/* Ô nhỏ ở góc, luôn đặt bạn ở giữa */
export function drawMini(canvas, { me, marks, people }) {
  const dpr = Math.min(2, devicePixelRatio || 1),
    w = canvas.clientWidth,
    H = canvas.clientHeight;
  if (!w) return;
  if (canvas.width !== w * dpr) {
    canvas.width = w * dpr;
    canvas.height = H * dpr;
  }
  const c = canvas.getContext('2d'),
    z = 0.72;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.fillStyle = '#a8c088';
  c.fillRect(0, 0, w, H);
  const X = v => w / 2 + (v - me.x) * K * z,
    Y = v => H / 2 + (v - me.z) * K * z;
  c.drawImage(town(), X(-R), Y(-R), SIZE * z, SIZE * z);
  for (const p of people) if (!p.hide) dot(c, X(p.x), Y(p.z), 1.8, '#fdfefd');
  for (const m of marks) {
    const x = Math.max(9, Math.min(w - 9, X(m.x))),
      y = Math.max(9, Math.min(H - 9, Y(m.z)));
    dot(c, x, y, m.main ? 6 : 5, m.main ? '#d8377a' : '#f2c14e', '#123532');
  }
  arrow(c, w / 2, H / 2, me.a, 7.5);
}

const title = t => t.toLocaleLowerCase('vi').replace(/(^|\s)\S/g, c => c.toLocaleUpperCase('vi'));

/* Bản đồ lớn và danh sách chỗ đến. pick(x, z, mark) được gọi khi bấm vào một chỗ */
export function bigMap({ me, marks, look, pick }) {
  const canvas = h('canvas', { width: SIZE, height: SIZE }),
    c = canvas.getContext('2d'),
    map = h('div', { class: 'ban-do' }, canvas);
  const at = (x, z) => `left:${((x + R) / R / 2) * 100}%;top:${((z + R) / R / 2) * 100}%`,
    home = local(houseOf('h1'), 0, 0.7);
  const shops = look.lots
    .map((l, i) => ({ ...local(HOUSES[i], 0, 0.7), l }))
    .filter(o => o.l.sign)
    .map((o, i) => ({ ...o, so: i + 1, ten: title(o.l.sign), mo: o.l.st === 'open' }));
  c.drawImage(town(), 0, 0);
  arrow(c, px(me.x), px(me.z), me.a, 13);
  map.append(
    ...PLACES.map(([t, x, z]) => h('span', { class: 'noi-chon', style: at(x, z) }, t)),
    ...shops.map(o =>
      h(
        'button',
        {
          type: 'button',
          class: 'so-quan' + (o.mo ? '' : ' nghi'),
          style: at(o.x, o.z),
          title: o.ten,
          'aria-label': o.ten,
          onclick: () => pick(o.x, o.z),
        },
        o.so,
      ),
    ),
    h(
      'button',
      { type: 'button', class: 'nha-ban', style: at(home.x, home.z), onclick: () => pick(home.x, home.z) },
      'Nhà bà Sáu',
    ),
    ...marks.map(m =>
      h(
        'button',
        { type: 'button', class: 'ghim' + (m.main ? ' chinh' : ''), style: at(m.x, m.z), onclick: () => pick(m.x, m.z, m) },
        h('i'),
        h('b', {}, m.title),
      ),
    ),
    h('span', { class: 'ban-day', style: at(me.x, me.z) }, 'Bạn'),
  );
  canvas.onclick = e => {
    const r = canvas.getBoundingClientRect();
    pick(((e.clientX - r.left) / r.width) * R * 2 - R, ((e.clientY - r.top) / r.height) * R * 2 - R);
  };

  const row = (cls, icon, text, note, run) =>
    h(
      'li',
      {},
      h(
        'button',
        { type: 'button', class: cls, onclick: run },
        h('i', {}, icon),
        h('span', {}, text),
        note && h('small', {}, note),
      ),
    );
  const list = h(
    'div',
    { class: 'cho-den' },
    marks.length > 0 &&
      h(
        'section',
        {},
        h('h3', {}, 'Đang có chuyện'),
        h(
          'ul',
          {},
          marks.map(m => row(m.main ? 'chinh' : 'viec', '', m.title, '', () => pick(m.x, m.z, m))),
        ),
      ),
    h(
      'section',
      {},
      h('h3', {}, 'Quán xá'),
      h(
        'ul',
        {},
        shops.map(o => row(o.mo ? '' : 'nghi', o.so, o.ten, o.mo ? '' : 'đóng cửa', () => pick(o.x, o.z))),
      ),
    ),
    h(
      'section',
      {},
      h('h3', {}, 'Chỗ khác'),
      h(
        'ul',
        {},
        row('', '', 'Nhà bà Sáu', '', () => pick(home.x, home.z)),
        PLACES.map(([t, x, z]) => row('', '', t, '', () => pick(x, z))),
      ),
    ),
  );
  return h('div', { class: 'ban-do-lon' }, map, list);
}
