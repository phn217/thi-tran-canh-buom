// Khung nói chuyện: chữ hiện dần kèm tiếng nói, bấm để qua câu, rồi chọn một trong các câu trả lời.
import { $, h, show, calm } from './dom.js';
import { portrait, badge } from './face.js';

const SPEED = 45; // số ký tự hiện ra mỗi giây, tới dấu câu thì nghỉ một chút

export function createDialog(app) {
  const box = $('#thoai'),
    face = $('.ai', box),
    name = $('.ten', box),
    text = $('.loi', box),
    list = $('.chon', box),
    next = $('.tiep', box),
    hush = $('.luot', box);
  const D = { active: false };
  let full = '',
    shown = 0,
    reading = null, // câu đang đọc, xem src/sound/reader.js
    resolve = null,
    pick = null,
    fast = false,
    opened = 0;

  D.open = () => {
    D.active = true;
    fast = false;
    show(box);
    show(list, false);
    text.textContent = '';
    document.body.classList.add('noi-chuyen');
  };
  D.close = () => {
    D.active = false;
    resolve = pick = reading = null;
    show(box, false);
    document.body.classList.remove('noi-chuyen');
  };

  D.say = ({ who, i, text: line, mood }) => {
    const own = i === 'ban';
    box.classList.toggle('dan', !who); // câu dẫn chuyện, không có người nói
    box.classList.toggle('minh', own);
    show(face, !!who);
    show(name, !!who);
    if (who) {
      name.textContent = who;
      face.innerHTML =
        own || i >= 0 ? portrait(app.looks(own ? 'ban' : i), { vui: mood?.smile, may: mood?.brow, size: 96 }) : badge(who, 44);
    }
    full = line;
    shown = 0;
    reading = null;
    if (!fast) {
      reading = app.sound.read(line, app.voices({ who, i }), { speed: SPEED, mood: mood?.brow > 0.5 ? 0.6 : mood?.smile });
      if (calm.matches) {
        // ai không muốn thấy chữ chạy thì hiện cả câu, chỉ nghe một tiếng đầu câu
        reading.tick(0);
        finish();
      }
    }
    draw();
    show(list, false);
    show(next);
    show(hush);
    if (fast) return Promise.resolve();
    return new Promise(r => {
      resolve = r;
    });
  };
  /* Hiện hết câu, thôi đọc */
  function finish() {
    shown = full.length;
    reading?.stop();
  }
  function draw() {
    const n = Math.min(full.length, shown);
    if (+text.dataset.n === n && text.dataset.of === full) return;
    text.dataset.n = n;
    text.dataset.of = full;
    text.replaceChildren(full.slice(0, n), h('span', { class: 'cho' }, full.slice(n))); // phần chưa hiện vẫn giữ chỗ để khung không nhảy
    next.classList.toggle('xong', n >= full.length);
  }
  D.tick = dt => {
    if (D.active && reading && shown < full.length) {
      shown = reading.tick(dt);
      draw();
    }
  };

  /* Bấm tiếp: chữ chưa hiện hết thì hiện hết, hiện hết rồi thì qua câu sau */
  D.next = () => {
    if (pick) return;
    if (shown < full.length) {
      finish();
      draw();
      return;
    }
    const r = resolve;
    resolve = null;
    r?.();
  };
  /* Bỏ qua lời thoại, tới thẳng chỗ phải chọn */
  D.skip = () => {
    if (pick) return;
    fast = true;
    finish();
    draw();
    D.next();
  };

  D.choose = (question, opts) =>
    new Promise(r => {
      fast = false;
      opened = performance.now();
      finish();
      draw();
      show(next, false);
      show(hush, false);
      const done = k => {
        if (opts[k]?.off || !pick) return;
        pick = null;
        show(list, false);
        r(k);
      };
      const btns = opts.map((o, k) =>
        h(
          'button',
          { type: 'button', disabled: !!o.off, class: o.quiet ? 'nhe' : '', onclick: () => done(k) },
          h('kbd', {}, String(k + 1)),
          h('span', {}, o.text, (o.off || o.note) && h('small', {}, o.off || o.note)),
          o.play && h('em', {}, 'Thử tay'),
        ),
      );
      list.replaceChildren(...(question ? [h('p', {}, question)] : []), h('div', { class: opts.length > 4 ? 'doi' : '' }, btns));
      show(list);
      list.scrollTop = 0;
      pick = done;
      if (!app.touch) btns.find(b => !b.disabled)?.focus({ preventScroll: true });
    });

  /* Phím: trả về true nếu khung này đã dùng phím đó */
  D.key = k => {
    if (!D.active) return false;
    if (pick) {
      if (/^c\d$/.test(k)) list.querySelectorAll('button')[+k[1] - 1]?.click();
      else if (k === 'act' && performance.now() - opened > 280) {
        const b = document.activeElement;
        if (list.contains(b)) b.click();
      }
      return true;
    }
    if (k === 'act') D.next();
    else if (k === 'esc') D.skip();
    return true;
  };
  D.move = step => {
    // mũi tên lên xuống để dò câu trả lời
    if (!pick) return;
    const L = [...list.querySelectorAll('button:not(:disabled)')],
      at = L.indexOf(document.activeElement);
    L[(at + step + L.length) % L.length]?.focus();
  };
  box.addEventListener('click', e => {
    if (e.target.closest('.luot')) D.skip();
    else if (!e.target.closest('.chon')) D.next();
  });
  addEventListener('keydown', e => {
    if (D.active && pick && ['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(e.code)) {
      e.preventDefault();
      D.move(['ArrowDown', 'KeyS'].includes(e.code) ? 1 : -1);
    }
  });
  return D;
}
