// Nhà đất của bạn: chỗ nào đang bán, mua, sơn, bày đồ, cất thêm, hái rau, ngủ lại, bán đi.
// Giá và chữ ở data/property.js, luật chơi ở src/sim/property.js, hình dáng ở src/world/property/, tờ giấy mở ra ở src/ui/property.js.
import { DECOR, PAINT, PROPERTY, ROOFING, ROOFS, USES, WALLS } from '../../data/property.js';
import { REGION } from '../../data/regions.js';
import { byName } from '../../data/residents.js';
import { growing, homeLook, income, owned, stateOf, worth, yardAt } from '../sim/property.js';
import { low, tien } from '../sim/text.js';
import { place, tileKey, toTile } from '../world/area.js';
import { labour } from './labour.js';

const IDS = Object.keys(PROPERTY),
  SEE = 22; // tới gần cỡ này thì thấy dấu "Bán nhà", "Nhà bạn"
const round = v => Math.round(v / 10) * 10;

export function createProperty(app) {
  const E = {},
    calls = {}, // mẩu tin chủ đất tới hỏi, mã nào của chỗ nấy
    now = () => app.game.S,
    at = (id, x, z) => place(PROPERTY[id].vung, ...yardAt(PROPERTY[id], x, z));
  E.at = at;
  E.state = id => stateOf(now(), id);
  E.look = id => homeLook(now(), id);
  E.mine = k => IDS.filter(id => owned(now())[id] && (!k || PROPERTY[id].vung === k));
  /* Bạn biết chỗ này đang bán chưa: nhà thì đi ngang thấy là biết, đất thì đi hết cả vùng mới có người chịu bán */
  function offered(id) {
    const { vung, u, v, nha } = PROPERTY[id],
      { explore: X } = app,
      p = place(vung, u, v);
    return nha ? X.open.has(tileKey(Math.floor(toTile(p.x)), Math.floor(toTile(p.z)))) : X.full(vung);
  }
  /* Những chỗ đang bán mà bạn đã biết, k là chỉ hỏi một vùng */
  E.sale = k => IDS.filter(id => E.state(id) === 'ban' && (!k || PROPERTY[id].vung === k) && offered(id));
  /* Vùng k còn miếng đất nào chưa ai rao không */
  E.hidden = k => IDS.some(id => PROPERTY[id].vung === k && !PROPERTY[id].nha && !offered(id));
  E.owns = (id, item) => owned(now())[id]?.do?.[item];
  E.ripe = id => E.state(id) === 'vuon' && !growing(now(), id);
  E.wait = id => (E.state(id) === 'vuon' ? growing(now(), id) : owned(now())[id].n - now().day);
  E.worth = id => worth(now(), id);
  E.can = gia => gia <= app.game.money;

  /* Chỗ này gọi là gì, đang ra sao: cho ví, bản đồ, tờ giấy */
  E.title = id => {
    const use = owned(now())[id]?.x;
    return use ? USES[use].ten : PROPERTY[id].ten;
  };
  E.note = id => {
    const k = E.state(id),
      soon = n => (n === 1 ? 'sáng mai' : n === 2 ? 'sáng mốt' : `${n} ngày nữa`);
    if (k === 'ban') return tien(PROPERTY[id].gia);
    if (k === 'nha') return E.home() === id ? 'Tối bạn về đây ngủ' : 'Bạn chưa dọn tới ở';
    if (k === 'trong') return 'Còn để trống';
    if (k === 'dang') return `Đang làm, ${soon(E.wait(id))} xong`;
    if (k === 'vuon') return E.ripe(id) ? 'Rau tới lứa rồi' : `Rau còn nhỏ, ${soon(E.wait(id))} hái được`;
    return USES[k].gon;
  };

  /* ---------- Bày ra ngoài phố ---------- */
  function view(id) {
    const k = E.state(id),
      o = owned(now())[id];
    if (k === 'ban' && !PROPERTY[id].nha && !offered(id)) return { kind: 'an' };
    return {
      kind: k,
      cat: k === 'dang' ? o.x : '',
      look: E.look(id),
      bay: Object.keys(o?.do || {}).filter(q => o.do[q]),
      chin: E.ripe(id),
      ten: o ? app.game.me.ten.toLocaleUpperCase('vi') : '',
    };
  }
  E.show = () => app.town.regions.own(Object.fromEntries(IDS.map(id => [id, view(id)])));
  /* Vừa đi hết một vùng thì chủ đất tới hỏi */
  E.offer = k => {
    E.show();
    for (const id of E.sale(k).filter(id => !PROPERTY[id].nha)) {
      const { chu, ten } = PROPERTY[id];
      calls[id] = app.hud.toast({
        face: byName[chu],
        text: `${chu} muốn bán cho bạn ${low(ten)}. Bấm để coi`,
        kind: 'len',
        sec: 12,
        onclick: () => app.estate(id),
      });
    }
  };

  /* Bạn mở ra coi rồi thì cất lời hỏi đi */
  E.heard = id => calls[id]?.remove?.();

  /* ---------- Tới gần thì làm được gì ---------- */
  /* Bạn đang đứng đâu so với giữa miếng đất: [ngang, ra trước] */
  function inside(id, p) {
    const { vung, u, v, q } = PROPERTY[id],
      c = place(vung, u, v),
      x = p.x - c.x,
      z = p.z - c.z;
    return [x * Math.cos(q) - z * Math.sin(q), x * Math.sin(q) + z * Math.cos(q)];
  }
  const SAY = {
    ban: id => (PROPERTY[id].nha ? 'Coi nhà đang bán' : 'Coi đất đang bán'),
    trong: () => 'Coi miếng đất của bạn',
    dang: () => 'Coi thợ đang làm',
    nha: () => 'Vô nhà của bạn',
    vuon: id => (E.ripe(id) ? 'Hái rau' : 'Coi vườn rau'),
    quan: () => 'Coi quán của bạn',
    tro: () => 'Coi phòng trọ của bạn',
  };
  const act = id => ({
    cau: SAY[E.state(id)](id),
    run: () => (E.ripe(id) ? E.harvest(id) : app.estate(id)),
  });
  /* Bạn đang đứng ngay trong sân hay trước cửa */
  E.here = (id, p = app.walker.p) => {
    const [x, z] = inside(id, p);
    return Math.abs(x) < 2.3 && z > -2.3 && z < 3.1;
  };
  E.near = p => {
    const id = [...E.mine(), ...E.sale()].find(id => {
      if (!E.here(id, p)) return false;
      const [x, z] = inside(id, p);
      /* Trong sân nhà thì chừa chỗ cho cái ghế đá, đứng trước cửa hoặc ngoài cổng mới tính */
      return E.state(id) !== 'nha' || Math.hypot(x, z - 0.55) < 1.05 || Math.hypot(x, z - 2.5) < 0.8;
    });
    return id && act(id);
  };
  E.signs = () => {
    const sign = (id, title, kind, cao, z, stand) => ({
      ...at(id, 0, z),
      id: 'nha.' + id,
      title,
      kind,
      cao,
      to: at(id, 0, stand),
      ...act(id),
    });
    const L = E.sale().map(id =>
      PROPERTY[id].nha ? sign(id, 'Bán nhà', 'ban', 2.15, -1, 2.5) : sign(id, 'Bán đất', 'ban', 1.3, 0, 2.5),
    );
    for (const id of E.mine()) {
      if (E.state(id) === 'nha') L.push(sign(id, 'Nhà bạn', 'cua', 2.15, -1, 0.6));
      if (E.ripe(id)) L.push(sign(id, 'Rau tới lứa', 'cua', 1.3, 0, 0.3));
    }
    return L.filter(o => app.far(o) < SEE);
  };
  /* Đi tới đó: nhà thì tới trước cửa, còn lại thì tới mép sân */
  E.go = id => app.goPlace(PROPERTY[id].vung, at(id, 0, E.state(id) === 'nha' ? 0.6 : 2.4));

  /* ---------- Mua bán, sơn sửa ---------- */
  function pay(id, gia, fx, o) {
    if (!E.can(gia)) return false;
    app.game.act({ s: 'nhadat', c: id, tag: 'lam', w: 6, quiet: true, ...o, fx: [['tien', 'bạn', -gia], ...fx] });
    app.sound.play('duoc');
    E.show();
    app.save();
    return true;
  }
  const where = id => REGION[PROPERTY[id].vung].ten;
  E.buy = id => {
    const { ten, gia, nha, chu } = PROPERTY[id],
      fx = [['mua', id, gia], ['quy', chu, 'bạn', 8], ...(nha ? [['nho', 'nha', id]] : [])],
      ok = pay(id, gia, fx, {
        quiet: false,
        who: [chu],
        ten: 'Mua ' + low(ten),
        txt: `Bạn mua ${low(ten)} ở ${where(id)}, hết ${tien(gia)}.`,
        h: `Người mới tới mua luôn ${nha ? 'nhà' : 'đất'} ở ${where(id)}`,
        w: 40,
      });
    if (ok) app.hud.result({ fx });
    return ok;
  };
  E.sell = id => {
    const back = E.worth(id),
      { ten } = PROPERTY[id];
    pay(id, -back, [['bannha', id]], {
      quiet: false,
      ten: 'Bán ' + low(ten),
      txt: `Bạn bán lại ${low(ten)} ở ${where(id)}, được ${tien(back)}.`,
      w: 24,
    });
    app.story.recheck();
    app.hud.toast({ icon: 'tien', text: `Bạn bán lại ${low(ten)}, được ${tien(back)}`, kind: 'tien', sec: 6 });
  };
  E.paint = (id, v) => pay(id, PAINT, [['son', id, 't', v]], { txt: `Bạn sơn nhà màu ${low(WALLS[v][0])}, hết ${tien(PAINT)}.` });
  E.reroof = (id, v) => pay(id, ROOFING, [['son', id, 'm', v]], { txt: `Bạn lợp lại mái, hết ${tien(ROOFING)}.` });
  E.decorate = (id, item) => {
    const { ten, gia } = DECOR[item];
    return pay(id, gia, [['bay', id, item, 1]], { txt: `Bạn mua ${low(ten)} về đặt ở nhà, hết ${tien(gia)}.` });
  };
  /* Món đã mua thì bày ra, cất vô, khỏi tốn tiền */
  E.toggle = (id, item) => {
    const on = E.owns(id, item) ? 0 : 1;
    app.game.act({
      s: 'nhadat',
      c: id,
      fx: [['bay', id, item, on]],
      txt: `Bạn ${on ? 'bày' : 'cất'} ${low(DECOR[item].ten)}.`,
      w: 1,
      quiet: true,
    });
    E.show();
    app.save();
  };
  E.build = (id, use) => {
    const { gia, nut } = USES[use];
    return pay(id, gia, [['cat', id, use]], {
      quiet: false,
      ten: nut,
      txt: `Bạn bỏ ${tien(gia)} ${low(nut)} ở ${where(id)}.`,
      w: 24,
    });
  };

  /* ---------- Hái rau ---------- */
  E.harvest = async id => {
    const { clock, frame, games, hud } = app,
      scene = labour(app, {}, { ...at(id, 0, 0.3), a: PROPERTY[id].q + Math.PI / 2, act: 'cay', sit: 0 });
    frame.show(scene.shot, { part: 0.42, bottom: true });
    const score = await games.play({ loai: 'nhat', ten: 'Hái rau', mon: 'rau' }, { duoi: true }),
      [least, most] = USES.vuon.thu,
      got = round(least + (most - least) * score),
      fx = [
        ['gat', id],
        ['tien', 'bạn', got],
      ];
    app.game.act({
      s: 'nhadat',
      c: id,
      fx,
      txt: `Bạn hái rau trong vườn đem ra chợ, bán được ${tien(got)}.`,
      tag: 'lam',
      w: 6,
      quiet: true,
    });
    await clock.pass(60, () => {
      scene.end();
      frame.back(0);
      E.show();
    });
    hud.result({ fx });
    hud.toast({
      icon: 'cho',
      text: score > 0.75 ? 'Không lộn cọng cỏ nào. Hai ngày nữa lại có lứa mới' : 'Gieo lứa mới rồi, hai ngày nữa hái tiếp',
      sec: 7,
    });
    app.save();
  };

  /* ---------- Ở nhà mình ---------- */
  /* Tối nay bạn về đâu ngủ: mã căn nhà, hoặc '' là nhà bà Sáu */
  E.home = () => {
    const id = app.game.flags.nha;
    return id && E.state(id) === 'nha' ? id : '';
  };
  /* Chỗ đứng khi vừa bước ra khỏi cửa: ra tới giữa sân, cho máy quay phía sau còn chỗ lùi */
  E.door = id => ({ ...at(id, 0, 1.5), a: PROPERTY[id].q });
  /* Dọn tới ở chỗ khác. Không truyền id là về lại nhà bà Sáu */
  E.move = id => {
    if (E.home() === id) return;
    app.game.act({
      s: 'nhadat',
      fx: id ? [['nho', 'nha', id]] : [['quen', 'nha']],
      txt: id ? `Bạn dọn tới ở ${where(id)}.` : 'Bạn về lại nhà bà Sáu ngủ.',
      w: 3,
      quiet: true,
    });
  };

  /* ---------- Buổi sáng ---------- */
  E.morning = () => {
    const S = now(),
      { hud } = app,
      [day, sum] = S.me?.loi?.at(-1) || [];
    if (day === S.day) {
      const L = income(S, day - 1).map(([id]) => (E.state(id) === 'quan' ? 'quán nước' : 'phòng trọ')),
        who = [...new Set(L)].join(' và ');
      hud.toast({ icon: 'tien', text: `Sáng nay ${who} đưa bạn ${tien(sum)} tiền lời`, kind: 'tien', sec: 9 });
    }
    for (const id of E.mine()) {
      const o = owned(S)[id];
      if (o.x && o.n === S.day)
        hud.toast({
          hinh: app.pictures.crop(PROPERTY[id].vung, 76),
          text: `${USES[o.x].ten} ở ${where(id)} xong rồi. Bấm để coi`,
          kind: 'len',
          sec: 14,
          onclick: () => app.estate(id),
        });
      else if (E.ripe(id) && (o.h ?? o.n) + USES.vuon.lua === S.day)
        hud.toast({
          icon: 'cho',
          text: `Rau ở ${where(id)} tới lứa rồi. Bấm để đi hái`,
          kind: 'len',
          sec: 12,
          onclick: () => E.go(id),
        });
    }
  };
  return E;
}
