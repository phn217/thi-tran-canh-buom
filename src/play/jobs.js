// Đi làm kiếm tiền: chỗ nào đang cần người thì vào làm một buổi, qua một trò nhỏ, lãnh tiền. Danh sách ở data/jobs.js.
import { WORK } from '../../data/jobs.js';
import { ITEMS } from '../../data/items.js';
import { REGION } from '../../data/regions.js';
import { byName } from '../../data/residents.js';
import { low, said, tien } from '../sim/text.js';
import { place } from '../world/area.js';
import { labour } from './labour.js';

const NEAR = 1.3,
  SEE = 20, // tới gần cỡ này thì thấy dấu "Cần người"
  MINUTES = 60;
const round = v => Math.round(v / 10) * 10;

export function createJobs(app) {
  const J = {};
  let now = null; // đang làm thì cử động ra sao

  const spot = w => {
    const [u, v, a, act, item] = w.cho;
    return { ...place(w.vung, u, v), a, act, item, sit: 0 };
  };
  /* Hôm nay làm được chưa: 'mo' đang cần người, 'xong' làm rồi, 'som' chưa tới giờ, 'tre' hết giờ */
  J.state = id => {
    const { game: G } = app,
      [from, to] = WORK[id].gio;
    if (G.flags['lam|' + id] === G.day) return 'xong';
    return G.h < from ? 'som' : G.h >= to ? 'tre' : 'mo';
  };
  /* Việc ở những vùng đã tới, k là một vùng thì chỉ lấy việc ở đó */
  J.list = k =>
    Object.entries(WORK)
      .filter(([, w]) => (k ? w.vung === k : app.explore.known.has(w.vung)))
      .map(([id, w]) => ({ id, ...w, at: spot(w), state: J.state(id) }));
  J.pay = w => `${w.cong[0]} tới ${tien(w.cong[1])}`;
  J.when = w =>
    ({ xong: 'Hôm nay làm rồi', som: `${w.gio[0]} giờ mới bắt đầu`, tre: `Nghỉ rồi, mai ${w.gio[0]} giờ làm tiếp` })[w.state] ||
    `Tới ${w.gio[1]} giờ`;

  /* ---------- Ngoài phố ---------- */
  /* Việc làm được ngay chỗ đang đứng, d: còn cách bao xa */
  const far = at => Math.hypot(app.walker.p.x - at.x, app.walker.p.z - at.z);
  J.near = () => {
    const w = J.list().find(w => w.state === 'mo' && far(w.at) < NEAR);
    return w && { cau: w.ten, d: far(w.at), run: () => J.start(w.id) };
  };
  J.signs = () =>
    J.list()
      .filter(w => w.state === 'mo' && far(w.at) < SEE)
      .map(w => ({
        id: 'lam.' + w.id,
        x: w.at.x,
        z: w.at.z,
        cao: 1.45,
        title: 'Cần người ' + low(w.ten),
        cau: w.ten,
        kind: 'lam',
        to: w.at,
      }));
  /* Từ ví tiền hoặc bản đồ: đi tới chỗ làm. Ở vùng khác thì đi xe cho mau */
  J.go = id => {
    const at = spot(WORK[id]);
    app.goPlace(WORK[id].vung, at);
  };

  /* ---------- Làm một buổi ---------- */
  J.start = async id => {
    const w = WORK[id],
      boss = byName[w.chu],
      { clock, frame, games, hud } = app;
    now = labour(app, w, spot(w));
    frame.show(now.shot, { part: 0.42, bottom: true });
    const score = await games.play(w.tro, { duoi: true });
    const [least, most] = w.cong,
      pay = round(least + (most - least) * score),
      grade = score > 0.75 ? 0 : score >= 0.45 ? 1 : 2,
      gift = grade === 0 && w.them,
      first = !app.game.log.some(l => l.s === 'lam' && l.c === id),
      fx = [
        ['tien', 'bạn', pay],
        ['quy', w.chu, 'bạn', 4 + Math.round(score * 6)],
        ['nho', 'lam|' + id, app.game.day],
        ...(gift ? [['do', gift, 1]] : []),
      ];
    /* Lần đầu thì ghi vào sổ, những lần sau chỉ ghi trong ví */
    app.game.act({
      s: 'lam',
      c: id,
      who: [w.chu],
      fx,
      txt: `Bạn ${low(w.ten)} ở ${REGION[w.vung].ten}, được ${tien(pay)}.`,
      ten: w.ten,
      tag: 'lam',
      w: 8,
      quiet: !first,
    });
    await clock.pass(MINUTES, () => {
      now.end();
      now = null;
      frame.back(0);
    });
    app.crowd.moods(app.game.S);
    hud.result({ fx });
    hud.toast({
      face: boss,
      text: `${w.chu}: ${said(boss, app.game.me, w.tra[grade])}` + (gift ? ` Bạn có thêm ${low(ITEMS[gift].ten)}.` : ''),
      kind: grade < 2 ? 'len' : '',
      sec: 9,
    });
    app.save();
  };
  J.step = dt => now?.step(dt);
  return J;
}
