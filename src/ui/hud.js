// Phần luôn hiện khi đi trong thị trấn: tờ lịch, thiệp cưới, nút, lời nhắc bấm và các mẩu tin nhỏ.
import { $, calm, h, show, icon, skyIcon, SKY_NAME, clock } from './dom.js';
import { portrait } from './face.js';
import { drawMini } from './map/mini.js';
import { REGION } from '../../data/regions.js';
import { regionAt } from '../world/area.js';
import { missing, daysLeft, WEDDING } from '../sim/acts.js';
import { moneyOf } from '../sim/ledger.js';
import { tien, bizName } from '../sim/text.js';
import { CAST, byName } from '../../data/residents.js';

export function createHud(app) {
  const root = $('#hud'),
    day = $('.lich b', root),
    time = $('.lich strong', root),
    sky = $('.lich span', root),
    purse = $('.vi.tien', root),
    folk = $('.vi.dan', root);
  const goal = $('.thiep', root),
    act = $('.lam', root),
    stick = $('#can'),
    knob = $('#can i'),
    news = $('#tin');
  const H = {};
  const hint = $('#meo'),
    mini = $('.ban-nho canvas', root),
    where = $('.ban-nho span', root);
  let last = '',
    crowd = 0, // con số người đang hiện
    lastAct = '',
    rest = 0;

  H.show = on => {
    last = '';
    show(root, on);
  };
  /* Câu chỉ dẫn ở dưới, để trống thì ẩn */
  H.hint = text => {
    if (hint.textContent !== text) hint.textContent = text;
    show(hint, !!text);
  };
  H.map = dt => {
    rest -= dt;
    if (rest > 0 || app.view.high) return;
    rest = 0.1;
    drawMini(mini, app);
    const { ten } = REGION[regionAt(app.walker.p.x, app.walker.p.z)];
    if (where.textContent !== ten) where.textContent = ten;
  };
  H.update = () => {
    const { game: G } = app,
      S = G.S,
      key = `${G.stay}|${clock(G.hour)}|${S.w}|${G.money}|${app.folk.total()}`;
    if (key === last) return;
    last = key;
    day.textContent = 'Ngày ' + (S.me ? G.stay : G.day);
    time.textContent = clock(G.hour);
    if (sky.dataset.w !== S.w) {
      sky.dataset.w = S.w;
      sky.innerHTML = skyIcon(S.w, 16) + SKY_NAME[S.w];
    }
    if (!S.me) return;
    purse.textContent = tien(G.money);
    count(app.folk.total());
    H.goal();
  };
  /* Số người ở thị trấn chạy dần tới con số mới */
  function count(n) {
    const from = crowd;
    if (n === from) return;
    crowd = n;
    if (!from || calm.matches) {
      folk.textContent = n + ' người';
      return;
    }
    const t0 = performance.now(),
      run = now => {
        if (crowd !== n) return;
        const t = Math.min(1, Math.max(0, (now - t0) / 900));
        folk.textContent = Math.round(from + (n - from) * (1 - (1 - t) ** 3)) + ' người';
        if (t < 1) requestAnimationFrame(run);
      };
    requestAnimationFrame(run);
  }
  /* Tấm thiệp: đám cưới của Hạnh còn thiếu bao nhiêu, còn mấy ngày */
  H.goal = () => {
    const { game: G } = app,
      S = G.S,
      h1 = S.p[byName['Hạnh']],
      left = daysLeft(S),
      need = missing(S);
    show(goal, G.done('den_ben'));
    const wed = h1.lt === 'vc',
      off = h1.love !== byName['Tuấn'];
    $('p', goal).textContent = wed
      ? 'Đã cưới rồi!'
      : off
        ? 'Hai người đã chia tay'
        : left < 0
          ? 'Chưa định ngày'
          : `${left > 0 ? `Còn ${left} ngày` : 'Hôm nay'}${need ? `, thiếu ${tien(need).replace(/ /g, '\u00a0')}` : ', đủ tiền rồi'}`;
    $('i', goal).style.width = Math.max(4, Math.min(100, wed ? 100 : 100 - (need / WEDDING) * 100)) + '%';
    goal.classList.toggle('du', wed || (!off && need === 0));
  };
  /* Nút hành động: { cau: 'Nói chuyện với Lan', run } hoặc null */
  H.act = a => {
    const key = a ? a.cau : '';
    H.now = a;
    if (key === lastAct) return;
    lastAct = key;
    show(act, !!a);
    if (a) act.replaceChildren(h('kbd', {}, 'E'), h('span', {}, a.cau));
  };
  act.onclick = () => H.now?.run();
  purse.onclick = () => app.purse();

  /* Cần đi trên màn hình cảm ứng */
  H.stick = {
    show(x, y, dx, dy) {
      show(stick);
      stick.style.transform = `translate(${x}px, ${y}px)`;
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
    },
    hide() {
      show(stick, false);
    },
  };

  /* Mẩu tin: { text, face, icon, hinh (một tấm ảnh nhỏ), kind, sec } */
  /* onclick: bấm vào thì mở gì đó ra, trừ lúc đang nói chuyện hay đang chơi dở một trò */
  H.toast = ({ text, face, icon: ic, hinh, kind = '', sec = 4.5, onclick }) => {
    const e = h(
      onclick ? 'button' : 'div',
      { class: 'mau ' + kind, onclick: onclick && (() => app.story.busy || app.games.active || onclick()) },
      hinh
        ? h('span', { class: 'hinh' }, hinh)
        : h('span', {
            class: 'hinh',
            html:
              face !== undefined
                ? portrait(app.looks(face), { size: 34, vui: kind === 'xuong' ? -0.8 : 0.9, may: kind === 'xuong' ? 1 : 0 })
                : icon(ic || 'nhom', 22),
          }),
      h('p', {}, text),
    );
    news.append(e);
    app.sound.play(['len', 'xuong', 'tien'].includes(kind) ? kind : 'tin');
    while (news.children.length > 4) news.firstChild.remove();
    setTimeout(() => {
      e.classList.add('di');
      setTimeout(() => e.remove(), 400);
    }, sec * 1000);
    return e;
  };
  /* Sau một lựa chọn: ai quý bạn hơn, ai phật ý, tiền ra tiền vào */
  H.result = o => {
    const sum = {},
      money = moneyOf(o.fx);
    for (const f of o.fx || [])
      if (f[0] === 'quy' && f[2] === 'bạn') {
        const i = byName[f[1]] ?? f[1];
        sum[i] = (sum[i] || 0) + f[3];
      }
    const L = Object.entries(sum)
      .filter(([, d]) => Math.abs(d) > 2)
      .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
      .slice(0, 3);
    for (const [i, d] of L)
      H.toast({
        face: +i,
        kind: d > 0 ? 'len' : 'xuong',
        text: `${CAST[i].short} ${d > 14 ? 'rất quý bạn' : d > 0 ? 'quý bạn hơn' : d < -14 ? 'giận bạn lắm' : 'phật ý bạn'}`,
      });
    if (Number.isFinite(money) && money)
      H.toast({ icon: 'tien', text: money > 0 ? `Bạn có thêm ${tien(money)}` : `Bạn tốn ${tien(-money)}`, kind: 'tien' });
    last = '';
  };
  H.shopOf = i => {
    const b = app.game.S.b.find(b => b.owner === i && b.open);
    return b ? bizName(b) : '';
  };
  return H;
}
