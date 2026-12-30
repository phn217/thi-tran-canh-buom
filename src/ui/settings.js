// Cài đặt: tiếng, độ nét, cách điều khiển, và lối ra. Cùng chỗ với bảng "Vào nhà nghỉ".
import { h, icon } from './dom.js';
import { bigMap } from './map.js';
import { collide } from '../world/solid.js';
import { feel, LIMIT } from '../player/feel.js';

const KEYS = [
  [['W', 'A', 'S', 'D'], 'Đi. Phím mũi tên cũng được'],
  [['Shift'], 'Giữ để chạy, hoặc đạp xe khi đã có xe'],
  [['E'], 'Nói chuyện, đọc bảng tin, ngồi xuống'],
  [['V'], 'Lên cao nhìn cả thị trấn, bấm lại để xuống phố'],
  [['F'], 'Nhìn bằng mắt mình'],
  [['Q', 'R'], 'Xoay góc nhìn'],
  [['N'], 'Sổ tay'],
  [['M'], 'Bản đồ'],
  [['1', '4'], 'Chọn nhanh câu trả lời'],
  [['Esc'], 'Đóng, hoặc mở cài đặt'],
];
const TOUCH = [
  ['Nửa trái', 'Kéo để đi, kéo xa để chạy'],
  ['Nửa phải', 'Kéo để nhìn quanh, chụm hai ngón để lại gần'],
  ['Chạm', 'Chạm một người để tới bắt chuyện, chạm mặt đường để đi tới đó'],
  ['Nhìn từ trên', 'Một ngón để xoay, hai ngón để kéo và phóng'],
];

const PACE_NAME = v => (v < 0.65 ? 'Rất chậm' : v < 0.95 ? 'Chậm' : v < 1.05 ? 'Vừa' : v < 1.45 ? 'Nhanh' : 'Rất nhanh');

export function createSettings(app) {
  /* Thanh trượt nhanh chậm */
  function slide(label, k) {
    const now = h('output', {}, PACE_NAME(feel[k])),
      bar = h('input', { type: 'range', min: LIMIT[k][0], max: LIMIT[k][1], step: 0.1, 'aria-label': label });
    bar.value = feel[k];
    bar.setAttribute('aria-valuetext', PACE_NAME(feel[k]));
    bar.oninput = () => {
      feel.set(k, +bar.value);
      now.textContent = PACE_NAME(feel[k]);
      bar.setAttribute('aria-valuetext', now.textContent);
    };
    return h('div', { class: 'gat truot' }, h('b', {}, label), bar, now);
  }
  const three = (label, now, items, pick) =>
    h(
      'div',
      { class: 'gat' },
      h('b', {}, label),
      h(
        'div',
        { class: 'ba-nut' },
        items.map(([k, t]) =>
          h(
            'button',
            {
              type: 'button',
              'aria-pressed': String(k === now),
              onclick: () => {
                pick(k);
                open();
              },
            },
            t,
          ),
        ),
      ),
    );
  const act = (text, run, cls = '') => h('button', { type: 'button', class: 'nut rong ' + cls, onclick: run }, text);

  function open(ask = '') {
    const { sound, loop, flow, panel } = app,
      playing = app.mode === 'choi';
    const sure = {
      lai: [
        'Ván đang chơi sẽ bị xóa, không lấy lại được. Bạn chắc chưa?',
        'Xóa và chơi lại',
        () => {
          panel.close();
          flow.again();
        },
      ],
      khac: [
        'Ván đang chơi sẽ bị xóa. Thị trấn mới vẫn những con người này, nhưng chuyện đời họ đã rẽ khác đi.',
        'Xóa và qua thị trấn khác',
        () => {
          panel.close();
          flow.other();
        },
      ],
    }[ask];
    app.panel.open(
      'cai-dat',
      'Cài đặt',
      h(
        'div',
        { class: 'giay' },
        h(
          'section',
          { class: 'chinh-san' },
          three(
            'Tiếng',
            sound.on,
            [
              [true, 'Bật'],
              [false, 'Tắt'],
            ],
            on => sound.set(on),
          ),
          three(
            'Hình',
            loop.mode,
            [
              ['tu', 'Tự chỉnh'],
              ['dep', 'Đẹp'],
              ['nhe', 'Nhẹ máy'],
            ],
            loop.set,
          ),
          slide('Tốc độ xoay', 'turn'),
          slide('Tốc độ đi', 'walk'),
        ),
        h(
          'section',
          {},
          h('h3', {}, 'Điều khiển'),
          h(
            'dl',
            { class: 'phim' },
            (app.touch ? TOUCH.map(([k, t]) => [[k], t]) : KEYS).flatMap(([k, t]) => [
              h(
                'dt',
                {},
                k.map(x => h('span', {}, x)),
              ),
              h('dd', {}, t),
            ]),
          ),
        ),
        sure
          ? h(
              'section',
              { class: 'hoi' },
              h('p', {}, sure[0]),
              h('button', { type: 'button', class: 'nut hong', onclick: sure[2] }, sure[1]),
              h('button', { type: 'button', class: 'nut', onclick: () => open() }, 'Giữ nguyên'),
            )
          : h(
              'section',
              { class: 'chinh-san' },
              act('Về màn mở đầu', flow.quit),
              playing && act('Chơi lại từ đầu', () => open('lai')),
              playing && act('Qua thị trấn khác', () => open('khac')),
            ),
        playing && h('p', { class: 'nho' }, 'Ván này tự lưu trong trình duyệt của bạn. Không có tài khoản, không gửi gì đi đâu.'),
      ),
      { hinh: icon('chinh', 26) },
    );
  }
  return () => open();
}

/* Bản đồ lớn: bấm vào đâu thì đi tới đó */
export function createMap(app) {
  return function open() {
    const watch = app.mode === 'ngam',
      me = watch ? app.cam.orbit.target : app.walker.p;
    const pick = (x, z, mark) => {
      app.panel.close();
      if (watch) {
        app.cam.focus(x, 0.4, z, 18);
        return;
      }
      if (mark?.c) {
        app.goScene(mark.c);
        return;
      }
      app.view.down();
      app.walker.goTo(collide({ x, z }, 0.16));
    };
    const box = bigMap({
      me: { x: me.x, z: me.z, a: me.a || 0 },
      marks: watch ? [] : app.around.marks(),
      look: app.town.look,
      pick,
    });
    app.panel.open('ban-do', 'Bản đồ', box, {
      rong: true,
      sub: app.touch ? 'Chạm vào đâu thì đi tới đó' : 'Bấm vào đâu thì đi tới đó',
      hinh: icon('ban', 26),
    });
  };
}

/* Về nhà bà Sáu nghỉ */
export function createRest(app) {
  return function open() {
    const H = app.game.h,
      go = h => () => {
        app.panel.close();
        app.clock.rest(h);
      };
    const row = (text, h_) => h('button', { type: 'button', class: 'nut rong', onclick: go(h_) }, text);
    app.panel.open(
      'nghi',
      'Nhà bà Sáu',
      h(
        'div',
        { class: 'giay' },
        h(
          'p',
          { class: 'lon' },
          H < 11
            ? 'Cửa mở sẵn. Trong nhà thơm mùi trầu và mùi nắng phơi mền.'
            : H < 18
              ? 'Quạt trần quay lờ đờ. Võng đang trống.'
              : 'Bà Sáu để sẵn cái đèn ngủ và ly nước mát.',
        ),
        h(
          'div',
          { class: 'chinh-san' },
          H < 21 && row('Ngả lưng một tiếng', H + 1),
          H < 11 && row('Nghỉ tới trưa, 11 giờ', 11),
          H < 16 && row('Nghỉ tới chiều, 16 giờ', 16),
          row('Ngủ tới sáng mai', 24),
        ),
      ),
      { hinh: icon('ngu', 26) },
    );
  };
}
