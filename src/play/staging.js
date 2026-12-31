// Dựng cảnh cho màn kết: ai đứng đâu, dáng gì, và máy quay đặt chỗ nào để thấy rõ họ.
import { PROPERTY } from '../../data/property.js';
import { REGION } from '../../data/regions.js';
import { CAST, byName } from '../../data/residents.js';
import { centre } from '../world/area.js';
import { HOUSES, STALLS, houseOf, local } from '../world/map.js';
import { clear, hidden } from '../world/solid.js';
import { ME } from '../world/util.js';
import { between } from '../player/camera.js';
import { calm } from '../ui/dom.js';

const STALL = ['rau', 'ca', 'thit', 'traicay', 'trau'];
const side = (at, dx, far = 0) => ({
  x: at.x + Math.cos(at.a) * dx + Math.sin(at.a) * far,
  z: at.z - Math.sin(at.a) * dx + Math.cos(at.a) * far,
});

export function createStaging(app) {
  const G = {};
  let borrowed = []; // những người đang mượn ra đứng tạo dáng: [đám đông, số]

  /* ---------- Mượn người, trả người ---------- */
  function put(crowd, i, at, dx, turn, act, mood = 1) {
    const { x, z } = side(at, dx);
    crowd.put(i, x, z, at.a + turn, { act });
    crowd.p[i].mood = mood;
    borrowed.push([crowd, i]);
  }
  G.release = () => {
    for (const [crowd, i] of borrowed) {
      crowd.give(i);
      crowd.p[i].mood = 0;
    }
    borrowed = [];
  };
  /* Những người quý bạn từ mức min trở lên, thân nhất đứng trước */
  G.friends = min =>
    Object.entries(app.game.S.me.rel)
      .map(([i, m]) => [+i, m.a])
      .filter(([, a]) => a >= min)
      .sort((a, b) => b[1] - a[1])
      .map(([i]) => i);
  /* Người ngoài đi ngang ngay trước ống kính thì ẩn đi. at là chỗ đang nhìn, không có thì thôi */
  G.unveil = (crowd, lens, at) => {
    const cast = new Set(borrowed.filter(([c]) => c === crowd).map(([, i]) => i)),
      eye = lens.position;
    for (const p of crowd.p)
      p.veil =
        !app.town.regions.shown(p.x, p.z) ||
        (!!at && p.i !== ME && !cast.has(p.i) && (Math.hypot(p.x - eye.x, p.z - eye.z) < 2.3 || between(p, at, eye) < 0.4));
  };

  /* ---------- Bến xe: mọi người ra tiễn ---------- */
  G.farewell = () => {
    const { crowd } = app,
      all = [...new Set([byName['Bà Sáu'], byName['Hạnh'], byName['Tuấn'], ...G.friends(8)])];
    const kids = all.filter(i => CAST[i].age < 14).slice(0, 3),
      adults = all.filter(i => CAST[i].age >= 14).slice(0, 7);
    adults.forEach((i, k) => put(crowd, i, { x: 1.5 + k * 0.3, z: 1.24 + (k % 2) * 0.34, a: Math.PI / 2 }, 0, 0, 'vay'));
    kids.forEach((i, k) => {
      // con nít thì chạy theo xe một đoạn
      crowd.put(i, 3.8 + k * 0.5, 1.3 + (k % 2) * 0.3, Math.PI / 2);
      crowd.give(i);
      crowd.walk(i, { x: 10 + k * 0.5, z: 1.45, a: Math.PI / 2, act: 'vay' }, { run: true });
    });
  };

  /* ---------- Một chỗ khác nhau giữa hai thị trấn ---------- */
  const front = h => ({ ...local(h, 0, 0.82), a: h.ry });
  function shopAt(b) {
    // mặt bằng ngoài phố, hoặc sạp trong chợ
    if (b?.lot >= 0) return front(HOUSES[b.lot]);
    const k = STALL.indexOf(b?.k);
    return k < 0 ? null : { x: STALLS[k], z: 9.72, a: 0 };
  }
  /* Nên nhìn vào đâu ở thị trấn S. f là một mục trong src/sim/compare.js */
  G.place = (f, S, without) => {
    const p = S.p[f.who[0]],
      home = front(houseOf(app.game.S.p[f.who[0]].home));
    if (f.loai === 'quan') return shopAt((without && f.cho) || f) || home;
    if (f.loai === 'viec') return shopAt(S.b[p.boss]) || front(houseOf(p.home));
    return home;
  };
  /* Hai người đứng gần hay xa, quay vào nhau hay quay lưng, tùy họ đang ra sao ở thị trấn đó */
  G.pose = (crowd, f, v, place, toward) => {
    const [i, j] = f.who,
      at = { ...place, a: place.a + toward * 0.75 }; // xoay người về phía ống kính
    if (f.loai === 'quan') {
      if (v) put(crowd, i, at, 0.42, -0.2, v > 0 ? 'vay' : 'buon', v);
      return;
    }
    if (j === undefined) {
      put(crowd, i, at, 0.1, 0, v >= 0 ? 'vay' : 'buon', v);
      return;
    }
    const [far, turn, a, b] =
      v >= 0.95
        ? [0.17, 0.25, 'vui', 'vui']
        : v >= 0.5
          ? [0.2, 0.7, 'noi', 'nghe']
          : v > 0
            ? [0.36, 1.1, 'noi', 'nghe']
            : v > -0.1
              ? [0.95, 0, 'dung', 'dt']
              : [0.62, -1.25, 'khoanh', 'buon'];
    put(crowd, i, at, -far, turn, a, v);
    put(crowd, j, at, far, -turn, b, v);
  };
  /*
   * Bay tới một góc thoáng, cách chỗ đang xem chừng far. Hai thị trấn có thể nhìn hai chỗ khác nhau,
   * nên góc nào cũng phải thử ở cả hai chỗ: không bị nhà bên kia đường, mái chợ, cột đèn hay tán cây che.
   * spread là những người trong cảnh đứng lệch trái, lệch phải bao nhiêu. Trả về góc lệch của máy quay so với mặt tiền.
   */
  G.look = (places, far, spread, y = 0.6) => {
    const [at] = places,
      t = { x: at.x, y, z: at.z };
    let best = null;
    for (const up of [0.3, 0.42, 0.58, 0.78, 1])
      for (const turn of [0.3, -0.3, 0, 0.55, -0.55, 0.8, -0.8])
        for (const want of [far, far * 0.8]) {
          const c = Math.cos(up);
          let d = want,
            cost = Math.abs(turn) * 0.3 + up * 1.1;
          const from = places.map(q => {
            const dir = { x: Math.sin(q.a + turn) * c, y: Math.sin(up), z: Math.cos(q.a + turn) * c };
            d = Math.min(d, Math.max(3.6, clear({ x: q.x, y, z: q.z }, dir, want + 0.3) - 0.2));
            return [q, dir];
          });
          for (const [q, dir] of from) {
            const eye = { x: q.x + dir.x * d, y: y + dir.y * d, z: q.z + dir.z * d };
            for (const dx of spread) cost += (hidden({ ...side(q, dx), y }, eye) * 1.6) / spread.length;
            cost += hidden({ x: q.x + dir.x * 1.7, y: 0.1, z: q.z + dir.z * 1.7 }, eye) * 0.5; // phần đường phía trước cũng nên trống
          }
          if (!best || d - cost > best.score) best = { score: d - cost, dir: from[0][1], d, turn };
        }
    const { dir, d } = best;
    app.view.auto = false;
    app.cam.go('tren', calm.matches ? 0.01 : 1.5, { t, p: { x: t.x + dir.x * d, y: t.y + dir.y * d, z: t.z + dir.z * d } });
    return best.turn;
  };

  /* Bay tới lô đất của vùng k, hoặc nhìn cả vùng nếu đang kể chuyện nhà mới. Trả về chỗ đang nhìn */
  G.region = (k, homes) => {
    const { x, z } = centre(k),
      [p, t] = homes ? REGION[k].mat : REGION[k].dat.may,
      at = ([a, b, c]) => (homes ? { x: a, y: b, z: c } : { x: x + a, y: c, z: z + b });
    app.view.auto = false;
    /* Ống kính lúc này hẹp hơn, mỗi bên lại chỉ được nửa khung hình, nên lùi ra xa và nhấc lên cao thêm */
    const a = at(p),
      b = at(t),
      back = o => b[o] + (a[o] - b[o]) * 1.6;
    app.cam.go('tren', calm.matches ? 0.01 : 1.5, { t: b, p: { x: back('x'), y: Math.max(back('y'), 2.4) + 1, z: back('z') } });
    return { ...b, a: 0 };
  };

  /* Bay tới nhà đất bạn đã mua, nhìn từ ngoài vô. Mỗi bên chỉ được nửa khung hình nên phải đứng xa */
  G.estate = id => {
    const { vung, q } = PROPERTY[id],
      at = { ...app.property.at(id, 0, 0.6), a: q };
    app.town.regions.build(vung);
    G.look([at], 12, [-1.3, 0, 1.3], 0.7);
    return at;
  };

  /* ---------- Tấm hình chia tay: bạn đứng giữa những người quý bạn, trước nhà bà Sáu ---------- */
  G.group = () => {
    const all = [...new Set([byName['Bà Sáu'], byName['Hạnh'], ...G.friends(10)])].slice(0, 9),
      h = houseOf('h1');
    const kids = all.filter(i => CAST[i].age < 13),
      adults = all.filter(i => CAST[i].age >= 13);
    const few = all.length < 5, // ít người thì đứng một hàng, đông thì hai hàng
      first = few ? all : [...kids, ...adults].slice(0, Math.min(4, Math.floor(all.length / 2))),
      back = all.filter(i => !first.includes(i));
    first.splice(Math.ceil(first.length / 2), 0, ME); // bạn đứng giữa hàng trước
    const shift = (first.length - back.length) % 2 ? 0 : 0.19; // hàng sau đứng vào khoảng hở của hàng trước
    for (const [row, z, gap, off] of [
      [first, 0.98, 0.37, 0],
      [back, 0.52, 0.4, shift],
    ])
      row.forEach((i, k) => {
        const dx = (k - (row.length - 1) / 2) * gap + off,
          at = { ...local(h, dx, z), a: h.ry };
        if (i !== ME) {
          put(app.crowd, i, at, 0, dx * -0.12, ['vui', 'vay', 'dung', 'vay'][(i + k) % 4]);
          return;
        }
        app.walker.place(at.x, at.z, at.a);
        app.walker.p.act = 'vui';
        app.posing = true;
      });
    const at = { ...local(h, 0, 0.9), a: h.ry };
    app.town.life.hush(true);
    app.view.auto = false;
    app.cam.go('tren', calm.matches ? 0.01 : 1.8, {
      t: { x: at.x, y: 0.7, z: at.z },
      p: { x: at.x + Math.sin(at.a) * 3.9, y: 1.2, z: at.z + Math.cos(at.a) * 3.9 + 0.5 },
    });
    Object.assign(app.cam.orbit, { minAzimuthAngle: at.a - 1.15, maxAzimuthAngle: at.a + 1.15, maxDistance: 9 });
    return at;
  };
  /* Thôi chụp hình, máy quay lại được đi khắp nơi */
  G.free = () => {
    app.posing = false;
    app.town.life.hush(false);
    Object.assign(app.cam.orbit, { minAzimuthAngle: -Infinity, maxAzimuthAngle: Infinity, maxDistance: app.cam.far });
  };
  return G;
}
