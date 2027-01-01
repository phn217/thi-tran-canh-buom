// Cài đặt: tiếng, độ nét, cách điều khiển, và lối ra. Cùng chỗ với bảng "Vào nhà nghỉ".
import { h, icon } from './dom.js';
import { feel, LIMIT } from '../player/feel.js';
import { byName } from '../../data/residents.js';

const KEYS = [
  [['W', 'A', 'S', 'D'], 'Đi. Phím mũi tên cũng được'],
  [['Shift'], 'Giữ để chạy, hoặc đạp xe khi đã có xe'],
  [['E'], 'Nói chuyện, đọc bảng tin, ngồi xuống'],
  [['V'], 'Lên cao nhìn cả thị trấn, bấm lại để xuống phố'],
  [['F'], 'Nhìn bằng mắt mình'],
  [['Q', 'R'], 'Xoay góc nhìn'],
  [['+', '-'], 'Lại gần, ra xa. Lăn chuột cũng được'],
  [['N'], 'Sổ tay'],
  [['M'], 'Bản đồ'],
  [['T'], 'Tủ đồ'],
  [['B'], 'Ví của bạn: việc làm, chở đồ, mua sắm, tiền ra vào'],
  [['L'], 'Tắt tiếng, bật tiếng'],
  [['1', '4'], 'Chọn nhanh câu trả lời'],
  [['Esc'], 'Đóng, hoặc mở cài đặt'],
];
const TOUCH = [
  ['Nửa trái', 'Kéo để đi, kéo xa để chạy'],
  ['Nửa phải', 'Kéo để nhìn quanh'],
  ['Hai ngón', 'Mở ra để lại gần, chụm vào để ra xa'],
  ['Chạm', 'Chạm một người để tới bắt chuyện, chạm mặt đường để đi tới đó'],
  ['Nhìn từ trên', 'Một ngón để xoay, hai ngón để kéo và phóng'],
];

const PACE_NAME = v => (v < 0.65 ? 'Rất chậm' : v < 0.95 ? 'Chậm' : v < 1.05 ? 'Vừa' : v < 1.45 ? 'Nhanh' : 'Rất nhanh');
const LOUD_NAME = v => (v < 0.02 ? 'Tắt' : v < 0.35 ? 'Rất nhỏ' : v < 0.6 ? 'Nhỏ' : v < 0.8 ? 'Vừa' : v < 0.95 ? 'To' : 'Rất to');

export function createSettings(app) {
  /* Thanh trượt từ min tới max. say: số đó đọc là gì, move: đang kéo, drop: kéo xong */
  function slide(label, { min, max, step, value, say, move, drop, off = false }) {
    const now = h('output', {}, say(value)),
      bar = h('input', { type: 'range', min, max, step, disabled: off, 'aria-label': label });
    bar.value = value;
    bar.setAttribute('aria-valuetext', say(value));
    bar.oninput = () => {
      move(+bar.value);
      now.textContent = say(+bar.value);
      bar.setAttribute('aria-valuetext', now.textContent);
    };
    if (drop) bar.onchange = drop;
    return h('div', { class: 'gat truot' }, h('b', {}, label), bar, now);
  }
  /* Nhanh hay chậm */
  const pace = (label, k) =>
    slide(label, { min: LIMIT[k][0], max: LIMIT[k][1], step: 0.1, value: feel[k], say: PACE_NAME, move: v => feel.set(k, v) });
  /* To hay nhỏ, kéo xong thì nghe thử */
  const volume = (label, k) =>
    slide(label, {
      min: 0,
      max: 1,
      step: 0.05,
      value: app.sound.level[k],
      say: LOUD_NAME,
      move: v => app.sound.turn(k, v),
      drop: () => app.sound.sample(k, app.voices({ i: byName['Bà Sáu'] })),
      off: !app.sound.on,
    });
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
          h('h3', {}, 'Âm thanh'),
          three(
            'Tiếng',
            sound.on,
            [
              [true, 'Bật'],
              [false, 'Tắt'],
            ],
            on => sound.set(on),
          ),
          volume('Bước chân', 'buoc'),
          volume('Giọng nói', 'noi'),
          volume('Cảnh vật', 'canh'),
          volume('Nút, trò nhỏ', 'nut'),
        ),
        h(
          'section',
          { class: 'chinh-san' },
          h('h3', {}, 'Hình và tốc độ'),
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
          pace('Tốc độ xoay', 'turn'),
          pace('Tốc độ đi', 'walk'),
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
  /* Bấm phím L lúc đang mở tờ này thì vẽ lại cho đúng */
  app.sound.watch(() => app.panel.id === 'cai-dat' && open());
  return () => open();
}

/* Những cách nghỉ lại trong nhà. id: nhà của bạn, để trống là nhà bà Sáu */
export function restRows(app, id = '') {
  const H = app.game.h,
    row = (text, until) =>
      h(
        'button',
        {
          type: 'button',
          class: 'nut rong',
          onclick: () => {
            app.panel.close();
            app.clock.rest(until, id);
          },
        },
        text,
      );
  return h(
    'div',
    { class: 'chinh-san' },
    H < 21 && row('Ngả lưng một tiếng', H + 1),
    H < 11 && row('Nghỉ tới trưa, 11 giờ', 11),
    H < 16 && row('Nghỉ tới chiều, 16 giờ', 16),
    row('Ngủ tới sáng mai', 24),
  );
}

/* Về nhà bà Sáu nghỉ */
export function createRest(app) {
  return function open() {
    const H = app.game.h;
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
        restRows(app),
      ),
      { hinh: icon('ngu', 26) },
    );
  };
}
