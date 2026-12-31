// Khám phá: đi tới đâu mở bản đồ tới đó, bước vào vùng mới thì thị trấn lớn thêm. Và dựng dần các vùng cho máy khỏi khựng.
import { REGION } from '../../data/regions.js';
import { HALF, REGIONS, TILE, TILES, WORLD, centre, regionAt, tileKey, tilesOf } from '../world/area.js';

const REACH = TILE * 1.28; // đứng cách giữa viên gạch bấy nhiêu là mở được viên đó
const SIGHT = [330, 150, 96, 60]; // theo mức hình: từ đẹp nhất tới nhẹ nhất, nhìn xa được bao nhiêu

export function createExplore(app) {
  const X = { open: new Set(), known: new Set(), here: 'pho', fresh: [] };
  const { regions } = app.town;
  let rest = 0,
    level = -1;

  function survey() {
    X.known = new Set(REGIONS.filter(k => tilesOf(k).some(t => X.open.has(t))));
    app.cam.bound([...X.known].map(centre));
  }
  /* Ván mới thì chỉ có Phố Cũ. Chơi tiếp thì mở lại những ô đã đi qua */
  X.load = list => {
    X.open = new Set([...tilesOf('pho'), ...(list || [])]);
    X.fresh = [];
    survey();
  };
  X.save = () => [...X.open].filter(t => !tilesOf('pho').includes(t));
  X.count = k => tilesOf(k).filter(t => X.open.has(t)).length;
  X.full = k => X.count(k) === 16;

  /* Mở những ô quanh chỗ đang đứng. Trả về những ô vừa mở */
  X.look = (x, z) => {
    const out = [],
      c0 = Math.floor((x - REACH + WORLD) / TILE),
      r0 = Math.floor((z - REACH + WORLD) / TILE);
    for (let r = Math.max(0, r0); r < Math.min(TILES, r0 + 4); r++)
      for (let c = Math.max(0, c0); c < Math.min(TILES, c0 + 4); c++) {
        const t = tileKey(c, r);
        if (X.open.has(t) || Math.hypot((c + 0.5) * TILE - WORLD - x, (r + 0.5) * TILE - WORLD - z) > REACH) continue;
        /* Đứng bên này ranh giới thì chưa thấy được vùng bên kia, phải bước hẳn qua */
        const k = REGIONS[Math.floor(r / 4) * 3 + Math.floor(c / 4)];
        if (!X.known.has(k) && k !== regionAt(x, z)) continue;
        X.open.add(t);
        out.push(t);
      }
    return out;
  };

  function enter(k) {
    X.here = k;
    if (X.known.has(k)) return;
    X.look(app.walker.p.x, app.walker.p.z);
    survey();
    app.onRegion?.(k);
  }
  X.name = k => REGION[k].ten;

  /* ---------- Mỗi khung hình ---------- */
  /* Dựng vùng gần nhất trước. Dưới phố thì ba giây dựng một vùng, ở màn mở đầu thì nhanh hơn */
  function grow(dt, x, z) {
    const now = regionAt(x, z);
    if (!regions.ready(now)) regions.build(now);
    rest -= dt;
    if (rest > 0) return;
    rest = app.mode === 'choi' ? 1.6 : 0.7;
    regions.next(x, z);
  }
  X.step = dt => {
    const { cam, walker, loop, town } = app,
      p = walker.p,
      playing = app.mode === 'choi',
      at = cam.centre(p);
    if (level !== loop.level) {
      level = loop.level;
      town.sky.see(SIGHT[level]);
    }
    grow(dt, playing || app.posing ? p.x : 0, playing || app.posing ? p.z : 0);
    if (playing) {
      const k = regionAt(p.x, p.z),
        c = centre(k);
      if (k !== X.here && Math.max(Math.abs(p.x - c.x), Math.abs(p.z - c.z)) < HALF - 0.4) enter(k);
      const got = X.look(p.x, p.z);
      if (got.length) {
        X.fresh.push(...got);
        app.ontile?.(got);
      }
    }
    town.view(cam.street, X.known, at.x, at.z, SIGHT[level]);
  };
  X.load();
  return X;
}
