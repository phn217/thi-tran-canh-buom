// Chở đồ giùm: lấy ở chỗ này đem tới chỗ kia, thường là hai vùng khác nhau. Danh sách ở data/errands.js.
// Mỗi ngày, mỗi vùng đã tới có nhiều nhất một món cần chở, riêng Phố Cũ thêm một món loanh quanh trong phố.
// Mỗi lúc bạn chở được một món.
import { ERRANDS, MEET } from '../../data/errands.js';
import { REGION } from '../../data/regions.js';
import { byName } from '../../data/residents.js';
import { R } from '../sim/rng.js';
import { low, said, tien } from '../sim/text.js';
import { place, side } from '../world/area.js';
import { groundY } from '../world/ground.js';

const NEAR = 1.5,
  SEE = 20, // tới gần cỡ này thì thấy dấu "Nhờ chở"
  OFTEN = 0.65, // mỗi ngày chừng này phần các vùng có người nhờ, riêng Phố Cũ thì ngày nào cũng có
  HANDLE = 5; // phút mất cho mỗi lần lấy hoặc giao

export function createErrands(app) {
  const E = {},
    from = {}; // vùng: những món gởi đi từ đó
  for (const id in ERRANDS) (from[MEET[ERRANDS[id].tu][0]] ??= []).push(id);

  const spot = who => place(...MEET[who]),
    far = who => Math.hypot(app.walker.p.x - spot(who).x, app.walker.p.z - spot(who).z);
  E.region = who => MEET[who][0];
  /* Gặp ai, ở đâu. end: 'tu' là người gởi, 'toi' là người nhận. Vùng chưa tới thì chỉ biết nằm về phía nào */
  E.whom = (id, end) => {
    const o = ERRANDS[id],
      [a, b] = [E.region(o.tu), E.region(o[end])];
    return `${o[end]} ở ${app.explore.known.has(b) ? REGION[b].ten : `phía ${side(a, b)} ${REGION[a].ten}`}`;
  };

  /* Món đang nhận: { id, day, got: đã lấy đồ chưa }, không có thì null */
  E.now = () => {
    const v = app.game.flags.cho;
    if (!v) return null;
    const [id, day, got] = v.split('|');
    return { id, day: +day, got: got === '1' };
  };
  /* Những món cần chở hôm nay */
  E.list = () => {
    const { game: G, explore } = app,
      { known } = explore,
      now = E.now(),
      L = [];
    for (const k in from) {
      if (!known.has(k) || (k !== 'pho' && R(G.seed, G.day, k, 'cho') > OFTEN)) continue;
      const to = id => E.region(ERRANDS[id].toi),
        ids = [...from[k]].sort((a, b) => R(G.seed, G.day, a, 'cho') - R(G.seed, G.day, b, 'cho')),
        near = ids.find(id => to(id) === k),
        away = ids.find(id => to(id) !== k && (known.has(to(id)) || side(k, to(id))));
      L.push(...[near, away].filter(Boolean));
    }
    if (now && !L.includes(now.id)) L.unshift(now.id);
    return L.map(id => ({ id, ...ERRANDS[id], state: now?.id === id ? (now.got ? 'cam' : 'nhan') : done(id) ? 'xong' : 'mo' }));
  };
  const done = id => app.game.flags['giao|' + id] === app.game.day;

  /* ---------- Nhận, lấy, giao, trả lại ---------- */
  const mark = (id, got) => ['nho', 'cho', `${id}|${app.game.day}|${got}`];
  function act(fx, txt, o = {}) {
    app.game.act({ s: 'cho', fx, txt, w: 6, quiet: true, ...o });
    E.sync();
    app.save();
  }
  const speak = (who, text) =>
    app.hud.toast({ face: byName[who], text: `${who}: ${said(byName[who], app.game.me, text)}`, kind: 'len', sec: 8 });
  E.take = id => {
    const o = ERRANDS[id];
    act([mark(id, 0)], `Bạn nhận lời chở ${low(o.vat)}.`);
    app.hud.toast({ icon: 'cho', text: `Tới chỗ ${E.whom(id, 'tu')} lấy ${low(o.vat)}`, sec: 6 });
  };
  E.pick = id => {
    const o = ERRANDS[id];
    act([mark(id, 1)], `Bạn lấy ${low(o.vat)} ở chỗ ${o.tu}.`);
    speak(o.tu, o.dua);
    app.hud.toast({ icon: 'cho', text: `Đem tới cho ${E.whom(id, 'toi')}, được ${tien(o.cong)}`, sec: 8 });
    app.clock.pass(HANDLE);
  };
  E.give = id => {
    const o = ERRANDS[id],
      first = !app.game.log.some(l => l.s === 'cho' && l.c === id),
      fx = [
        ['quen', 'cho'],
        ['nho', 'giao|' + id, app.game.day],
        ['tien', 'bạn', o.cong],
        ['quy', o.tu, 'bạn', 5],
        ['quy', o.toi, 'bạn', 7],
      ];
    act(fx, `Bạn chở ${low(o.vat)} của ${o.tu} tới cho ${o.toi}, được ${tien(o.cong)}.`, {
      c: id,
      who: [o.tu, o.toi],
      ten: 'Chở ' + low(o.vat),
      tag: 'lam',
      w: 10,
      quiet: !first,
    });
    app.hud.result({ fx });
    speak(o.toi, o.nhan);
    app.sound.play('duoc');
    app.clock.pass(HANDLE);
  };
  /* Không chở nữa. Đã cầm đồ rồi mới trả thì người ta hơi phật lòng */
  E.drop = () => {
    const now = E.now();
    if (!now) return;
    const o = ERRANDS[now.id];
    act([['quen', 'cho'], ...(now.got ? [['quy', o.tu, 'bạn', -4]] : [])], `Bạn trả lại ${low(o.vat)} cho ${o.tu}.`);
  };
  /* Sáng ra: món hôm qua chưa giao thì người ta tự chở lấy, rồi nhắc hôm nay có mấy người nhờ */
  E.morning = () => {
    const { game: G, hud } = app,
      now = E.now();
    if (now && now.day !== G.day) {
      const o = ERRANDS[now.id];
      act(
        [
          ['quen', 'cho'],
          ['quy', o.tu, 'bạn', -7],
        ],
        `Hôm qua bạn chưa giao ${low(o.vat)}, ${o.tu} phải tự chở.`,
      );
      hud.toast({ face: byName[o.tu], text: `${o.tu} chờ không được, đã tự chở ${low(o.vat)} đi rồi`, kind: 'xuong', sec: 8 });
    }
    const n = E.list().filter(o => o.state === 'mo').length;
    if (n) hud.toast({ icon: 'cho', text: `Hôm nay có ${n} món cần chở giùm`, sec: 9, onclick: app.purse });
  };

  /* ---------- Ngoài phố ---------- */
  E.near = () => {
    const now = E.now(),
      o = now ? { id: now.id, ...ERRANDS[now.id] } : E.list().find(o => o.state === 'mo' && far(o.tu) < NEAR);
    if (!o) return null;
    const d = far(now?.got ? o.toi : o.tu),
      word = !now ? 'Chở giùm' : now.got ? 'Giao' : 'Lấy';
    return d < NEAR ? { cau: `${word} ${low(o.vat)}`, d, run: () => (now?.got ? E.give : E.pick)(o.id) } : null;
  };
  const sign = (who, title, cau, o = {}) => ({
    ...spot(who),
    id: 'cho.' + who,
    cao: 1.3,
    title,
    cau,
    kind: 'cho',
    to: spot(who),
    ...o,
  });
  E.signs = () => {
    const now = E.now();
    if (now) {
      const o = ERRANDS[now.id];
      return [
        now.got
          ? sign(o.toi, 'Giao cho ' + o.toi, `Giao ${low(o.vat)}`, { edge: true })
          : sign(o.tu, 'Lấy ' + low(o.vat), `Lấy ${low(o.vat)}`, { edge: true }),
      ];
    }
    return E.list()
      .filter(o => o.state === 'mo' && far(o.tu) < SEE)
      .map(o => sign(o.tu, 'Nhờ chở ' + low(o.vat), `Chở giùm ${low(o.vat)}`));
  };
  /* Đi tới chỗ lấy hoặc chỗ giao. Vùng chưa tới thì đi bộ theo dấu */
  E.go = id => {
    const now = E.now(),
      o = ERRANDS[id],
      who = now?.id === id && now.got ? o.toi : o.tu;
    app.goPlace(E.region(who), spot(who));
  };
  /* Món đồ nằm chờ dưới đất ở chỗ người gởi, hoặc đang trên tay bạn */
  E.sync = () => {
    const now = E.now(),
      playing = !!app.game.S.me;
    app.walker.hold(playing && now?.got ? ERRANDS[now.id].cam : null);
    app.people.ground = !playing
      ? []
      : E.list()
          .filter(o => o.state === 'mo' || o.state === 'nhan')
          .map(o => {
            const { x, z } = spot(o.tu);
            return { k: o.cam, x: x + 0.34, y: groundY(x + 0.34, z + 0.1), z: z + 0.1, a: 0.5 };
          });
  };
  return E;
}
