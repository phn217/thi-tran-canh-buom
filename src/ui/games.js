// Khung của các trò nhỏ dùng trong tình huống và lúc đi làm. Mỗi trò một tệp trong thư mục games/, trả về điểm từ 0 tới 1.
//   canh   thanh chạy qua chạy lại, bấm khi kim nằm trong ô sáng
//   nhip   vòng tròn thu nhỏ dần, bấm khi nó chạm vòng trong
//   nho    nhìn một lần rồi nhớ món nào của ai
//   nhat   mọi thứ ló lên rồi lặn mất, chỉ nhặt đúng thứ cần
//   thang  vừa đi vừa giữ cho đồ trên tay khỏi đổ
//   dem    đếm vịt chạy ngang qua
import { $, h, show } from './dom.js';
import { canh } from './games/canh.js';
import { dem } from './games/dem.js';
import { nhat } from './games/nhat.js';
import { nhip } from './games/nhip.js';
import { nho } from './games/nho.js';
import { thang } from './games/thang.js';

const GAMES = { canh, nhip, nho, nhat, thang, dem },
  ONE = { canh: 'Bấm', nhip: 'Vô nhịp' }; // những trò chỉ cần một nút, và chữ trên nút đó
const wait = ms => new Promise(r => setTimeout(r, ms));

export function createGames(app) {
  const box = $('#tro'),
    title = $('h2', box),
    hint = $('.cach', box),
    stage = $('.san', box),
    key = $('.bam', box);
  const G = { active: false };
  /* Đồ nghề đưa cho từng trò. Trò nào cần gì thì gán vào press, step, pick */
  const g = {
    app,
    stage,
    wait,
    press: null, // bấm phím cách, bấm nút to, hoặc chạm vào sân
    step: null, // gọi mỗi khung hình
    pick: null, // bấm phím số
    word: app.touch ? 'Chạm' : 'Bấm phím cách',
    say: text => {
      hint.textContent = text;
    },
    put: (...kids) => stage.replaceChildren(...kids),
    sound: (name, k) => app.sound?.play(name, k),
    note: (tone, vol) => app.sound?.note(tone, vol),
    dots: n =>
      h(
        'div',
        { class: 'cham' },
        Array.from({ length: n }, () => h('b')),
      ),
  };

  /* Trả về false khi không có gì để bấm, để phím Enter chọn nút như thường */
  G.key = k => {
    if (/^c\d$/.test(k)) g.pick?.(+k[1] - 1);
    if (k !== 'act') return true;
    if (!g.press) return false;
    g.press();
    return true;
  };
  G.tick = dt => {
    if (G.active) g.step?.(dt);
  };
  key.onclick = () => g.press?.();
  stage.addEventListener('pointerdown', e => {
    if (!e.target.closest('button')) g.press?.();
  });

  /* duoi: đặt trò ở đáy màn hình, chừa phía trên cho thấy bạn đang làm */
  G.play = async (tro, { duoi = false } = {}) => {
    G.active = true;
    box.classList.toggle('duoi', duoi);
    title.textContent = tro.ten;
    key.textContent = tro.viec || ONE[tro.loai] || '';
    show(key, tro.loai in ONE);
    show(box);
    const score = await GAMES[tro.loai](g, tro),
      good = score >= (tro.dat ?? 0.5);
    g.press = g.step = g.pick = null;
    g.say(good ? 'Được rồi!' : 'Trật mất rồi.');
    box.classList.add(good ? 'dat' : 'hut');
    g.sound(good ? 'duoc' : 'truot');
    await wait(900);
    box.classList.remove('dat', 'hut');
    show(box, false);
    G.active = false;
    return score;
  };
  return G;
}
