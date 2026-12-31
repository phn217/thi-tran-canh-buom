// Bản đồ nhỏ ở góc: luôn đặt bạn ở giữa, ô nào chưa đi tới thì còn úp gạch.
import { HALF, REGIONS, SIZE, TILE, TILES, WORLD, centre, tileKey, toTile } from '../../world/area.js';
import { TILE_PICTURE } from './pictures.js';

const SCALE = 10; // một đơn vị dài bao nhiêu điểm trên màn hình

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

export function drawMini(canvas, app) {
  const { pictures, explore, walker, crowd } = app,
    me = walker.p,
    dpr = Math.min(2, devicePixelRatio || 1),
    w = canvas.clientWidth,
    H = canvas.clientHeight;
  if (!w) return;
  if (canvas.width !== Math.round(w * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(H * dpr);
  }
  const c = canvas.getContext('2d'),
    X = v => w / 2 + (v - me.x) * SCALE,
    Y = v => H / 2 + (v - me.z) * SCALE,
    far = w / 2 / SCALE;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.fillStyle = '#cbd8cf';
  c.fillRect(0, 0, w, H);
  /* Ảnh những vùng đang thấy. Mỗi lần chỉ chụp thêm một tấm cho khỏi khựng */
  let shots = 1;
  for (const k of REGIONS) {
    const o = centre(k);
    if (!explore.known.has(k) || Math.abs(o.x - me.x) > HALF + far || Math.abs(o.z - me.z) > HALF + far) continue;
    if (!pictures.fresh(k) && shots-- > 0) pictures.top(k);
    const top = pictures.old(k);
    if (top) c.drawImage(top, X(o.x - HALF), Y(o.z - HALF), SIZE * SCALE + 0.5, SIZE * SCALE + 0.5);
  }
  const c0 = Math.max(0, Math.floor(toTile(me.x - far))),
    c1 = Math.min(TILES - 1, Math.floor(toTile(me.x + far))),
    r0 = Math.max(0, Math.floor(toTile(me.z - far))),
    r1 = Math.min(TILES - 1, Math.floor(toTile(me.z + far)));
  for (let i = c0; i <= c1; i++)
    for (let j = r0; j <= r1; j++)
      if (!explore.open.has(tileKey(i, j)))
        c.drawImage(TILE_PICTURE, X(i * TILE - WORLD), Y(j * TILE - WORLD), TILE * SCALE + 0.5, TILE * SCALE + 0.5);
  for (const p of crowd.p) if (!p.hide && !p.veil && p !== me) dot(c, X(p.x), Y(p.z), 1.8, '#fdfefd');
  for (const m of app.around.marks()) {
    const x = Math.max(9, Math.min(w - 9, X(m.x))),
      y = Math.max(9, Math.min(H - 9, Y(m.z)));
    dot(c, x, y, m.main ? 6 : 5, m.main ? '#d8377a' : '#f2c14e', '#123532');
  }
  /* chỗ phải lấy hoặc giao món đang chở */
  const load = app.around.load();
  if (load) {
    const x = Math.max(9, Math.min(w - 9, X(load.x))),
      y = Math.max(9, Math.min(H - 9, Y(load.z)));
    c.fillStyle = '#fbfdfc';
    c.strokeStyle = '#123532';
    c.lineWidth = 2;
    c.fillRect(x - 5, y - 5, 10, 10);
    c.strokeRect(x - 5, y - 5, 10, 10);
  }
  arrow(c, w / 2, H / 2, me.a, 7.5);
}
