// Những gì ở quanh bạn: dấu chỉ đường, tên người, lời nói trên đầu, nút hành động, và chạm một chỗ để đi tới.
import * as THREE from 'three';
import { CAST } from '../../data/residents.js';
import { bubble, jobName, low } from '../sim/text.js';
import { rumorKey } from '../sim/acts.js';
import { BOARD, HOUSES, houseOf, local, heightOf } from '../world/map.js';
import { groundY } from '../world/ground.js';
import { WORLD } from '../world/area.js';
import { collide, clear } from '../world/solid.js';
import { createProps } from './props.js';
import { createSigns } from './signs.js';

const NAMES = 5.5,
  HEAR = 8, // thấy tên người và nghe được lời nói trong bấy nhiêu ô
  CALL = 46; // chuyện ở vùng khác thì tới gần cỡ này mới có dấu chỉ đường, còn không thì coi trên bản đồ
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export function createAround(app) {
  const A = { prop: createProps(app), saying: null }, // saying: người gần nhất đang nói, và lời của người đó
    signs = createSigns(app),
    ray = new THREE.Raycaster(),
    mouse = new THREE.Vector2(),
    hit = new THREE.Vector3(),
    dir = new THREE.Vector3();
  const door = local(houseOf('h1'), 0, 0.55),
    roof = { ...local(HOUSES[1], 0.35, -0.3), y: heightOf(HOUSES[1]) + 0.22 },
    under = local(HOUSES[1], 0, 1.4);
  const talking = new Set(); // ai đang có bong bóng lời nói trên đầu
  let boxes = []; // những khoảng trên màn hình đã có chữ
  /* Chữ mới chỉ hiện khi không đè lên chữ đã có. Điểm s ở giữa cạnh dưới của khung chữ */
  function room(s, w, h) {
    if (s.back || boxes.some(o => Math.abs(o.x - s.x) < (o.w + w) / 2 && Math.abs(o.y - o.h / 2 - s.y + h / 2) < (o.h + h) / 2))
      return false;
    boxes.push({ x: s.x, y: s.y, w, h });
    return true;
  }
  let focus = -1,
    turn = 0,
    heard = 0,
    near = null,
    meet = null;

  /* Vòng tròn dưới đất ở chỗ vừa chạm */
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.12, 0.17, 28).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: '#f2c14e', transparent: true, depthWrite: false }),
  );
  ring.visible = false;
  app.town.scene.add(ring);

  /* Từ máy quay nhìn thẳng tới điểm này có bị nhà che không */
  function seen(x, y, z) {
    const c = app.cam.cam.position;
    dir.set(x - c.x, y - c.y, z - c.z);
    const d = dir.length();
    return clear(c, dir.divideScalar(d), d) > d - 0.15;
  }
  const headOf = i => {
    const p = app.people.p[i];
    return p.y + (p.sit ? 0.6 : 0.84) * (app.people.looks[i].cao || 1);
  };
  app.far = s => flat(app.walker.p, s);

  /* ---------- Nút hành động ---------- */
  /* Người đứng gần, ưu tiên người ở trước mặt */
  function facing(r) {
    const p = app.walker.p;
    let best = -1,
      score = 9;
    for (const [i, d] of app.crowd.near(p.x, p.z, r)) {
      if (app.story.on.some(c => c.ids.includes(i))) continue;
      const q = app.crowd.p[i],
        cos = Math.cos(Math.atan2(q.x - p.x, q.z - p.z) - p.a),
        k = d + (1 - cos) * 0.45;
      if (k < score) {
        score = k;
        best = i;
      }
    }
    return best;
  }
  function opposite(i) {
    const p = app.walker.p,
      q = app.crowd.p[i];
    return flat(p, q) < 1.1 && Math.cos(Math.atan2(q.x - p.x, q.z - p.z) - p.a) > 0.7;
  }
  function action() {
    const { walker, story, join, lots, property, jobs, errands } = app,
      p = walker.p;
    focus = -1;
    if (join.on) return { cau: 'Thôi, đi tiếp', run: join.stop };
    if (walker.seat) return { cau: 'Đứng dậy', run: walker.stand };
    const s = story.near(p.x, p.z, 1.75);
    if (s) return { cau: story.title(s.c), run: () => story.run(s.c) };
    if (hasCat() && flat(p, under) < 1.7) return { cau: 'Ngước lên mái nhà', run: foundCat };
    const load = errands.near(),
      w = jobs.near();
    if (load && !(w?.d < load.d)) return load;
    const j = join.near(p),
      i = facing(1.35);
    /* Chỗ có việc làm thì mời làm trước, trừ khi đang đứng đối diện một người rảnh tay. Muốn nói chuyện thì chạm vào họ */
    if (i >= 0 && ((!j && !w) || (app.crowd.p[i].act !== j?.id && opposite(i)))) {
      focus = i;
      return { cau: `Nói chuyện với ${CAST[i].short}`, run: () => app.talk.start(i) };
    }
    if (w) return w;
    if (flat(p, BOARD) < 1.35) return { cau: 'Đọc bảng tin', run: () => app.board.open() };
    if (flat(p, door) < 0.8) return { cau: 'Vào nhà nghỉ', run: app.rest };
    const lot = lots.near(p);
    if (lot) return { cau: lots.act(lot), run: () => lots.visit(lot) };
    const own = property.near(p);
    if (own) return own;
    if (j) return { cau: j.cau, run: () => join.start(j) };
    const b = walker.bench();
    return b ? { cau: 'Ngồi xuống ghế', run: () => walker.sit(b) } : null;
  }

  /* ---------- Con mèo Mít trên mái tiệm phở ---------- */
  const hasCat = () => app.game.flags.tim_meo && !app.game.flags.thay_meo;
  function foundCat() {
    app.game.act({
      s: 'thay_meo',
      fx: [['nho', 'thay_meo']],
      txt: 'Bạn thấy con Mít nằm ngủ trên mái tiệm phở.',
      w: 6,
      quiet: true,
    });
    app.hud.toast({ icon: 'meo', text: 'Con Mít nằm ngủ trên mái tiệm phở. Đi báo cho Bé Na thôi.', sec: 6 });
    app.story.refill();
  }

  /* ---------- Dấu chỉ đường, tên, lời nói ---------- */
  const SIDE = 3; // nhiều nhất bấy nhiêu dấu bám ở mép màn hình, còn lại xem trong bản đồ
  const pull = c => ((c.s?.uu ?? 3) > 12 ? 0.1 : (c.s?.uu ?? 3) >= 8 ? 0.6 : 1); // chuyện lớn thì coi như ở gần hơn
  function marks() {
    const high = app.view.high,
      L = app.story.on
        .filter(c => high || !c.s?.vung || app.far(app.story.spot(c)) < CALL)
        .map(c => {
          const { x, z } = app.story.spot(c),
            at = { x, y: groundY(x, z) + (high ? 1.7 : 1.35), z };
          return { c, at, d: app.far(at), out: app.labels.out(app.labels.at(at.x, at.y, at.z)) };
        });
    L.sort((a, b) => a.out - b.out || a.d * pull(a.c) - b.d * pull(b.c)); // đặt những dấu đang thấy trước, rồi tới dấu ở mép
    let side = 0;
    for (const { c, at, d, out } of L) {
      const main = !!c.s && (c.s.uu ?? 3) >= 8,
        title = app.story.title(c);
      if (near && near.cau === title) continue;
      const box = app.labels.mark(c.s?.id || c.live.key, {
        ...at,
        title,
        dist: high ? undefined : d,
        main,
        edge: !high && out && side++ < SIDE,
        onclick: () => app.goScene(c),
      });
      if (box) boxes.push(box);
    }
    others(high);
  }
  /* Đất trống, chỗ cần người, đồ cần chở, nhà đất. Nhìn từ trên thì chỉ còn chỗ đang phải tới */
  function others(high) {
    for (const s of signs()) {
      if (near?.cau === s.cau || (high && !s.edge)) continue;
      const at = { x: s.x, y: groundY(s.x, s.z) + s.cao, z: s.z };
      if (!s.edge && app.labels.out(app.labels.at(at.x, at.y, at.z))) continue;
      const box = app.labels.mark(s.id, {
        ...at,
        title: s.title,
        dist: high ? undefined : app.far(at),
        kind: s.kind,
        edge: !high && !!s.edge,
        onclick: () => {
          app.view.down();
          app.walker.goTo(collide({ x: s.to.x, z: s.to.z }, 0.16), s.run);
        },
      });
      if (box) boxes.push(box);
    }
  }
  A.marks = () =>
    app.story.on.map(c => ({ ...app.story.spot(c), title: app.story.title(c), main: !!c.s && (c.s.uu ?? 3) >= 8, c }));
  /* Chỗ phải lấy hoặc phải giao món đang chở */
  A.load = () => signs().find(s => s.edge);
  function names() {
    const {
      walker: { p },
      crowd,
      people,
    } = app;
    const L = crowd
      .near(p.x, p.z, NAMES)
      .sort((a, b) => (b[0] === focus) - (a[0] === focus))
      .slice(0, 7);
    for (const [i, d] of L) {
      const q = people.p[i],
        y = headOf(i) + 0.1,
        on = i === focus;
      if (talking.has(i) || (d > 1.6 && !seen(q.x, y, q.z))) continue;
      if (!room(app.labels.at(q.x, y, q.z), on ? 110 : 18 + CAST[i].short.length * 9, on ? 44 : 24)) continue;
      app.labels.name(i, {
        x: q.x,
        y,
        z: q.z,
        text: CAST[i].short,
        sub: i === focus ? low(jobName(app.game.S, i)) : '',
        near: i === focus,
      });
    }
  }
  /* Hai người đang nói chuyện với nhau: mỗi lúc một người nói */
  function bubbles(dt) {
    const { game: G, crowd, people, cam } = app,
      high = app.view.high,
      at = high ? cam.orbit.target : app.walker.p,
      reach = high ? 14 : HEAR;
    turn += dt / 4.6;
    const L = [];
    for (const t of [...G.S.talk, ...crowd.chat]) {
      const a = crowd.p[t.a],
        b = crowd.p[t.b];
      if (!a || !b || a.hide || b.hide || crowd.s[t.a].path || crowd.s[t.b].path || crowd.s[t.a].held || crowd.s[t.b].held)
        continue;
      const d = flat(a, at);
      if (d < reach) L.push({ t, d });
    }
    L.sort((x, y) => x.d - y.d);
    let k = 0,
      listening = false;
    talking.clear();
    A.saying = null;
    for (const { t, d } of L) {
      if (k > (high ? 3 : 1)) break;
      const flip = Math.floor(turn + k * 0.5) % 2 && t.k !== 'tin' && t.k !== 'cai',
        i = flip ? t.b : t.a,
        q = people.p[i],
        y = headOf(i) + 0.16;
      if (!seen(q.x, y, q.z)) continue;
      if (!room(app.labels.at(q.x, y, q.z), 236, 62)) continue;
      talking.add(i);
      k++;
      q.say = 0.3;
      const text = bubble(G.S, G.B, flip ? { ...t, a: t.b, b: t.a } : t);
      A.saying ??= { i, text };
      app.labels.bubble(t.a + '-' + t.b, { x: q.x, y, z: q.z, who: high ? '' : CAST[i].short, text });
      if (!high && d < 3 && t.k === 'tin') {
        listening = true;
        eavesdrop(G.S.ru[t.r], dt);
      }
    }
    if (!listening) heard = 0;
  }
  /* Đứng gần một lúc thì nghe được chuyện người ta đang kể */
  function eavesdrop(r, dt) {
    if (!r || r.kind === 'ban' || app.game.S.me.know[rumorKey(r)] !== undefined) return;
    heard += dt;
    if (heard < 2.5) return;
    heard = 0;
    app.game.act({ s: 'nghe', fx: [['biet', rumorKey(r)]], txt: 'Bạn đứng gần đó và nghe được một chuyện.', w: 4, quiet: true });
    app.hud.toast({ icon: 'nhom', text: 'Bạn nghe lỏm được một chuyện. Đã ghi vào sổ tay.', onclick: () => app.notebook('tin') });
  }

  /* ---------- Chạm vào thị trấn ---------- */
  function pick(x, y) {
    let best = -1,
      d = app.touch ? 40 : 30;
    for (const p of app.crowd.p) {
      if (p.hide || p.i >= CAST.length) continue;
      const q = app.labels.at(p.x, p.y + 0.5, p.z),
        k = Math.hypot(q.x - x, q.y - y);
      if (!q.back && k < d && seen(p.x, p.y + 0.6, p.z)) {
        d = k;
        best = p.i;
      }
    }
    return best;
  }
  /* Dò theo tia nhìn từng bước ngắn cho tới lúc chạm đất: có đồi, có cầu nên không thể coi đất là phẳng */
  function land(r) {
    const under = t => {
      r.at(t, hit);
      return hit.y < groundY(hit.x, hit.z);
    };
    for (let t = 0.3; t < 90; t += 0.3)
      if (under(t)) {
        let a = t - 0.3,
          b = t;
        for (let k = 0; k < 8; k++) {
          const m = (a + b) / 2;
          if (under(m)) b = m;
          else a = m;
        }
        under(b);
        return true;
      }
    return false;
  }
  function ground(x, y) {
    mouse.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2);
    ray.setFromCamera(mouse, app.cam.cam);
    if (!land(ray.ray) || Math.max(Math.abs(hit.x), Math.abs(hit.z)) > WORLD || !seen(hit.x, hit.y + 0.08, hit.z)) return null;
    return collide({ x: hit.x, z: hit.z }, 0.16);
  }
  A.tap = (x, y, ms = 0) => {
    if (app.busy()) return;
    const mark = app.labels.hit(x, y);
    if (mark) {
      mark.onclick();
      return;
    }
    if (ms > 450 || app.cam.moving || !['choi', 'ngam'].includes(app.mode)) return;
    const high = app.view.high,
      i = pick(x, y);
    if (hasCat()) {
      const c = app.labels.at(roof.x, roof.y, roof.z);
      if (!c.back && Math.hypot(c.x - x, c.y - y) < 34) {
        foundCat();
        return;
      }
    }
    if (i >= 0) {
      if (high) app.person(i);
      else app.goMeet(i);
      return;
    }
    if (high) return;
    const g = ground(x, y);
    if (!g) return;
    app.walker.goTo(g);
    ring.position.set(g.x, groundY(g.x, g.z) + 0.02, g.z);
    ring.visible = true;
    ring.userData.t = 0;
  };
  app.goScene = c => {
    app.view.down();
    const at = collide({ x: c.x + Math.sin(c.a || 0) * 1.02, z: c.z + Math.cos(c.a || 0) * 1.02 }, 0.16);
    app.walker.goTo(at, () => {
      if (app.story.on.includes(c)) app.story.run(c);
    });
  };
  /* Đi tới gặp một người. Tới gần thì họ thấy bạn và đứng lại chờ */
  app.goMeet = i => {
    const c = app.story.on.find(c => c.ids.includes(i));
    if (c) {
      app.goScene(c);
      return;
    }
    app.view.down();
    meet = { i, t: 0, wait: false };
    chase();
  };
  function chase() {
    const { i } = meet,
      q = app.crowd.p[i];
    app.walker.goTo(
      { x: q.x, z: q.z },
      () => {
        meet = null;
        app.talk.start(i);
      },
      0.82,
    );
  }
  function follow(dt) {
    const q = app.crowd.p[meet.i],
      leave = () => {
        if (meet.wait) app.crowd.give(meet.i);
        meet = null;
      };
    if (!app.walker.path || q.hide) {
      leave();
      return;
    }
    meet.t += dt;
    if (!meet.wait && flat(q, app.walker.p) < 5) {
      meet.wait = true;
      app.crowd.hold(meet.i);
      q.look = app.walker.p;
      chase();
    } else if (!meet.wait && meet.t > 0.8) {
      meet.t = 0;
      chase();
    }
  }

  /* ---------- Mỗi khung hình ---------- */
  A.step = dt => {
    const { labels, hud } = app,
      on = !app.busy() && !app.cam.moving && (app.mode === 'choi' || app.mode === 'ngam');
    if (meet) follow(dt);
    if (ring.visible) {
      const t = (ring.userData.t += dt * 1.6);
      ring.scale.setScalar(1 + t * 0.8);
      ring.material.opacity = 1 - t;
      ring.visible = t < 1;
    }
    app.town.life.cat.position.set(roof.x, roof.y, roof.z);
    app.town.life.bus.visible = app.busOut || app.story.on.some(c => c.s?.id === 've');
    labels.begin();
    boxes = labels.fixed();
    near = on && app.mode === 'choi' && !app.view.high && !app.walker.path ? action() : null;
    if (!near) focus = -1;
    if (on) {
      if (app.mode === 'choi') marks();
      bubbles(dt);
      if (app.mode === 'choi' && !app.view.high) names();
    }
    labels.end();
    hud.act(near);
  };
  return A;
}
