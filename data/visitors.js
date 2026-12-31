// Ai ghé những công trình bạn chọn xây, giờ nào, đứng ngồi chỗ nào. Phần chọn người nằm ở src/sim/outing.js
//
// Khóa: mã vùng, rồi tên cách làm (như data/buildings.js). "dang" là lúc còn đang xây, người quý bạn tới phụ.
//   gio  những khoảng giờ có khách: [từ, tới]
//   lam  việc đang làm, hiện trong hồ sơ của họ
//   cho  chỗ đứng: [u, v, quay mặt hướng nào, dáng, thêm]. Hướng: 0 nam, 1.57 đông, 3.14 bắc, -1.57 tây.
//        Dáng xem trong src/world/poses.js, viết [dáng, đồ cầm tay] cũng được.
//        thêm: ngoi độ cao ghế, cao độ cao chỗ đứng nếu không phải mặt đất, ai chỉ dành cho những người này, thay họ bận thì người khác đứng thay và làm việc này, tre chỉ dành cho con nít, lam việc riêng
const DAY = [
    [6, 11],
    [13, 18],
  ],
  WORK = [
    [7, 11],
    [13, 17],
  ],
  COOL = [
    [6, 9],
    [15, 20],
  ];
/* Hai chỗ ngồi trên một ghế dài đặt ở (u, v), quay mặt hướng a */
const bench = (u, v, a, more) =>
  [-1, 1].map(s => [
    +(u + Math.cos(a) * 0.2 * s).toFixed(2),
    +(v - Math.sin(a) * 0.2 * s).toFixed(2),
    a,
    '',
    { ngoi: 0.19, ...more },
  ]);
const helpers = cho => ({ gio: WORK, lam: 'Đang phụ xây với bạn', phu: true, cho });

export const VISITORS = {
  pho: {
    dang: helpers([
      [14.9, -13.9, 2.4, 'bua'],
      [16.2, -13.9, 3.14, 'mang'],
      [18.7, -13.9, 3.14, 'cay'],
      [20.2, -13.9, -2.4, 'khoanh'],
    ]),
    thuVien: {
      gio: [
        [7, 11],
        [14, 20],
      ],
      lam: 'Đang đọc sách ở thư viện',
      cho: [
        [17.4, -15.85, 0, 'doc', { ai: ['Hà'], lam: 'Đang ghi tên lên gáy sách ở thư viện' }],
        [15.6, -15.85, 0.2, 'doc'],
        ...bench(15, -14.5, 0, { tre: 1 }),
        [19, -15.85, -0.3, 'doc', { tre: 1 }],
        [19.95, -14.05, 2.8, 'tay', { lam: 'Đang lựa sách trong tủ cho mượn' }],
      ],
    },
    tramXa: {
      gio: DAY,
      lam: 'Đang chờ khám ở trạm xá',
      cho: [
        [17, -15.25, 0, 'khoanh', { ai: ['Yến', 'Thảo'], lam: 'Đang trực ở trạm xá' }],
        [17.9, -14.5, 3, 'dung'],
        [15.9, -14.5, 2.6, 'dt'],
        [18.8, -14.3, -2.6, 'tay'],
      ],
    },
    yen: {
      gio: [
        [6, 11],
        [14, 19],
      ],
      lam: 'Đang ngồi chơi dưới gốc xoài',
      cho: [
        [15.5, -16.9, 0, 'vui', { ngoi: 0.52, tre: 1, lam: 'Đang đu xích đu vỏ xe' }],
        ...bench(17, -15.1, 0),
        ...bench(19.6, -16.1, -1.57),
        [15.5, -15.7, 3.14, 'dung', { tre: 1, lam: 'Đang xếp hàng chờ tới lượt xích đu' }],
      ],
    },
  },
  song: {
    dang: helpers([
      [3.9, -14.4, 1.57, 'bua'],
      [3.9, -13.2, 1.57, 'mang'],
      [3.9, -10.6, 1.57, 'cay'],
      [3.9, -9.4, 1.57, 'khoanh'],
    ]),
    choNoi: {
      gio: [[4, 11]],
      lam: 'Đang lựa trái cây ở chợ nổi',
      cho: [
        [
          8.9,
          -13.3,
          -1.57,
          'ban',
          { cao: 0.06, ai: ['Chị Diễm'], lam: 'Đang bán bún trên ghe', thay: 'Đang bán bún phụ chị Diễm' },
        ],
        [7.5, -13.5, 1.57, 'gio'],
        [7.5, -10.8, 1.57, 'tay'],
        [9, -10.5, -1.57, 'ban', { cao: 0.06, lam: 'Đang bán trái cây trên ghe' }],
        [7.45, -15.6, 1.57, 'gio'],
        [7.45, -8.5, 1.57, 'mang', { lam: 'Đang khiêng hàng từ ghe lên' }],
        [8.9, -15.9, -1.57, 'chi', { cao: 0.06, lam: 'Đang bán trái cây trên ghe' }],
        [4.3, -10.2, 1.57, 'dung', { lam: 'Đang đứng coi chợ nổi' }],
      ],
    },
    cau: {
      gio: COOL,
      lam: 'Đang hóng gió trên cầu gỗ',
      cho: [
        [10.9, -12.45, 3.14, 'dung'],
        [12.4, -11.55, 0, 'khoanh'],
        [9.6, -11.55, 0.2, 'chi', { tre: 1, lam: 'Đang đếm ghe dưới cầu' }],
        [13.6, -12.45, 3, 'dt', { lam: 'Đang chụp hình trên cầu gỗ' }],
      ],
    },
    yen: {
      gio: COOL,
      lam: 'Đang ngồi coi cò về',
      cho: [
        ...bench(4.9, -12.2, 1.57),
        [4.6, -14.2, 1.4, 'doc', { ai: ['Ngọc'], lam: 'Đang vẽ đàn cò' }],
        [4.5, -9.2, 1.7, 'khoanh'],
      ],
    },
  },
  ga: {
    dang: helpers([
      [-11.4, -9.2, -1.57, 'bua'],
      [-11.4, -6.2, -1.57, 'mang'],
      [-13.4, -2.9, 3.14, 'cay'],
      [-15.6, -2.9, 3.14, 'khoanh'],
    ]),
    choDem: {
      gio: [[18, 22]],
      lam: 'Đang dạo chợ đêm',
      cho: [
        [-13, -10.2, 0, 'ban', { ai: ['Thím Loan'], lam: 'Đang múc chè ở chợ đêm', thay: 'Đang múc chè phụ thím Loan' }],
        [-13, -8.95, 3.14, 'tay'],
        [-15.8, -8.45, 0, 'ban', { lam: 'Đang coi sạp ở chợ đêm' }],
        [-15.8, -7.2, 3.14, 'gio'],
        [-13, -6.7, 0, 'ban', { lam: 'Đang coi sạp ở chợ đêm' }],
        [-12.7, -5.5, 3.1, 'dt'],
        [-14.4, -7.9, 1.2, 'dung', { tre: 1 }],
        [-14.4, -9.7, -1.4, 'gio'],
        [-15.8, -11.9, 0, 'ban', { lam: 'Đang coi sạp ở chợ đêm' }],
        [-15.6, -10.7, 3.14, 'tay'],
      ],
    },
    sanKhau: {
      gio: [
        [16, 18],
        [19, 22],
      ],
      lam: 'Đang ngồi nghe hát',
      cho: [
        [
          -17.95,
          -9.6,
          1.57,
          'vui',
          { cao: 0.57, ai: ['Việt', 'Kiều'], lam: 'Đang hát trên sân khấu ngoài trời', thay: 'Đang lên hát góp vui một bài' },
        ],
        ...[
          [0, 3],
          [0, 5],
          [1, 2],
          [1, 6],
          [2, 3],
          [2, 5],
          [0, 1],
        ].map(([r, k]) => [
          +(-15.6 + r * 0.95).toFixed(2),
          +(-12.6 + k * 0.78).toFixed(2),
          -1.57,
          r === 1 ? 'vui' : '',
          { ngoi: 0.23 },
        ]),
      ],
    },
    yen: {
      gio: COOL,
      lam: 'Đang ngồi chơi với mèo',
      cho: [
        [-12.2, -8.6, 1.57, ['om', 'meo'], { ngoi: 0.19 }],
        [-12.2, -8.2, 1.57, '', { ngoi: 0.19 }],
        [-12.2, -10.6, 1.57, 'doc', { ngoi: 0.19, lam: 'Đang ngồi đọc sách trước kho cũ' }],
      ],
    },
  },
  che: {
    dang: helpers([
      [0.5, -10.4, 3.14, 'mang'],
      [-0.4, -10.7, 2.6, 'bua'],
      [1.4, -10.7, -2.6, 'cay'],
    ]),
    dai: {
      gio: COOL,
      lam: 'Đang đứng ngắm thung lũng',
      cho: [
        [1.45, -12.2, 1.57, 'chi'],
        [-0.45, -12.2, -1.57, 'khoanh'],
        [0.5, -13.1, 3.14, 'dt', { lam: 'Đang chụp hình trên đài ngắm cảnh' }],
        [1.1, -11.4, 0.6, 'dung'],
      ],
    },
    che: {
      gio: [
        [6, 11],
        [14, 17],
      ],
      lam: 'Đang hái chè trên đỉnh đồi',
      cho: [
        [-0.7, -10.6, -2.2, 'cay', { ai: ['Bà Ấm', 'Chú Mậu'] }],
        [1.6, -10.7, 2.4, 'cay'],
        [-0.9, -12.2, 2.8, 'gio'],
        [0.6, -13.2, 3, 'cay'],
      ],
    },
    yen: {
      gio: COOL,
      lam: 'Đang ngồi trên đỉnh đồi',
      cho: [
        [1.4, -12.15, 0.3, '', { ngoi: 0.34, ai: ['Anh Hiền'], lam: 'Đang ngồi trên tảng đá, không nói gì' }],
        [0.5, -10.8, 0, 'khoanh', { lam: 'Đang đứng ngó xuống thung lũng' }],
        [-0.2, -12.4, 0.4, 'doc', { ai: ['Cô Duyên', 'Ngọc'], lam: 'Đang làm thơ trên đỉnh đồi' }],
      ],
    },
  },
  sen: {
    dang: helpers([
      [-2.1, 6, -1.57, 'bua'],
      [-2.1, 8.2, -1.57, 'mang'],
      [-2.1, 9.4, -1.57, 'khoanh'],
    ]),
    thuyDinh: {
      gio: COOL,
      lam: 'Đang ngồi chơi ngoài thủy đình',
      cho: [
        [-12.6, 9.7, 0.6, ['dan', 'dan'], { ai: ['Ông Tơ'], lam: 'Đang kéo đờn giữa đầm sen' }],
        [-11.2, 10.9, -2, 'dung'],
        [-12.7, 11.2, 0.4, 'chi', { tre: 1 }],
        [-11.1, 9.7, 2.4, 'doc', { ai: ['Ngọc'], lam: 'Đang vẽ sen ở thủy đình' }],
        [-6.2, 7.3, -1.2, 'khoanh', { lam: 'Đang đi dạo trên lối ván' }],
      ],
    },
    aoCa: {
      gio: [
        [6, 9],
        [15, 18],
      ],
      lam: 'Đang cho cá ăn',
      cho: [
        [-11.4, 10.25, 3.14, 'cay'],
        [-12.85, 11.6, -1.57, 'gio'],
        [-14.6, 10.25, 0, 'cau', { ai: ['Chú Hên'], lam: 'Đang câu trong lồng cá' }],
        [-12.85, 8.4, 1.57, 'chi', { tre: 1, lam: 'Đang đếm cá giống' }],
      ],
    },
    yen: {
      gio: COOL,
      lam: 'Đang ngồi ngắm sen',
      cho: [...bench(-2.2, 9.6, -1.57), ...bench(-2.2, 13.4, -1.57)],
    },
  },
  tre: {
    dang: helpers([
      [-11.8, 4.6, -1.57, 'bua'],
      [-12.4, 3.4, -1.57, 'mang'],
      [-12.4, 5.8, -2, 'khoanh'],
    ]),
    suoiKhoang: {
      gio: COOL,
      lam: 'Đang ngâm chân ở suối khoáng',
      cho: [
        [-15.7, 4.95, 0, '', { ngoi: 0.03, ai: ['Bà Phước'] }],
        [-14.9, 4.95, 0, '', { ngoi: 0.03 }],
        [-14, 4.95, 0.1, 'vui', { ngoi: 0.03, ai: ['Út'], lam: 'Đang ngâm chân mà hát' }],
        [-16.4, 4.95, 0, '', { ngoi: 0.03 }],
        [-15.2, 4.2, 0.3, 'tay', { lam: 'Đang đứng xông hơi nước' }],
      ],
    },
    vuonThuoc: {
      gio: [
        [6, 11],
        [15, 18],
      ],
      lam: 'Đang coi mấy cây thuốc nam',
      cho: [
        [-16.5, 5, 3.14, 'cay', { ai: ['Chú tiểu Nhẫn'], lam: 'Đang tưới vườn thuốc' }],
        [-15, 5, 3.14, 'khoanh', { ai: ['Ông Thiện'], lam: 'Đang kể chuyện từng cây thuốc' }],
        [-13.4, 5, -2.8, 'gio'],
      ],
    },
    yen: {
      gio: COOL,
      lam: 'Đang ngồi nghỉ bên hồ nước nóng',
      cho: [...bench(-15, 4.2, 0), [-13.2, 5, -0.9, 'cay', { lam: 'Đang rửa mặt bằng gáo dừa' }]],
    },
  },
  moi: {
    dang: helpers([
      [7.4, 1.9, 1.2, 'bua'],
      [7.4, 3.6, 1.57, 'mang'],
      [7.4, 5.4, 1.9, 'khoanh'],
    ]),
    tramXa: {
      gio: DAY,
      lam: 'Đang chờ khám ở trạm xá',
      cho: [
        [8.35, 3.2, -1.57, 'khoanh', { ai: ['Thảo', 'Yến'], lam: 'Đang trực ở trạm xá' }],
        [7.5, 2.3, 1.4, 'tay'],
        [7.5, 4.1, 1.8, 'dt'],
      ],
    },
    mauGiao: {
      gio: [
        [7, 11],
        [14, 17],
      ],
      lam: 'Đang chơi ở trường mẫu giáo',
      cho: [
        [8.85, 2.7, -1.57, 'dung', { ai: ['Liễu'], lam: 'Đang coi mấy đứa nhỏ ở trường mẫu giáo' }],
        [7.62, 4.6, -0.8, 'vui', { tre: 1 }],
        [8.8, 4.9, -2, 'vui', { tre: 1 }],
        [7.6, 2.8, 2.2, 'dung', { tre: 1 }],
        [6.6, 3.6, 1.57, 'khoanh', { lam: 'Đang đứng ngoài rào ngó con' }],
      ],
    },
    yen: {
      gio: COOL,
      lam: 'Đang ngồi ngó sông',
      cho: [...bench(10.3, 3.6, 1.57), [9.2, 4.4, 1.2, 'khoanh', { lam: 'Đang chờ tới lượt ngồi ghế' }]],
    },
  },
  gom: {
    dang: helpers([
      [4, 0.75, 0, 'bua'],
      [6.4, 0.75, 0, 'mang'],
      [8.8, 0.75, 0, 'cay'],
      [11.2, 0.75, 0, 'khoanh'],
    ]),
    phienCho: {
      gio: [
        [7, 11],
        [14, 18],
      ],
      lam: 'Đang lựa chén ở phiên chợ gốm',
      cho: [
        [3.6, 2.55, 3.14, 'ban', { ai: ['Cô Sành'], lam: 'Đang bán hàng ở phiên chợ gốm' }],
        [3.4, 1.15, 0, 'tay'],
        [8.8, 2.55, 3.14, 'ban', { ai: ['Chị Men'], lam: 'Đang bày men mới ở phiên chợ gốm' }],
        [8.6, 1.15, 0.1, 'gio'],
        [6.2, 1.15, 0, 'dung'],
        [11.4, 2.55, 3.14, 'ban', { lam: 'Đang coi sạp ở phiên chợ gốm' }],
        [11.6, 1.15, -0.1, 'mang', { lam: 'Đang ôm lu ra xe' }],
      ],
    },
    lopNghe: {
      gio: [
        [8, 11],
        [14, 18],
      ],
      lam: 'Đang học nặn gốm',
      cho: [
        ...[0, 2, 4, 1, 5].map(k => [+(5.9 + k * 1.72).toFixed(2), 2.37, 3.14, 'go', { ngoi: 0.2 }]),
        [11.92, 1.3, 0.3, 'chi', { ai: ['Ông Chất', 'Chú Khạp'], lam: 'Đang dạy nặn gốm' }],
      ],
    },
    yen: {
      gio: COOL,
      lam: 'Đang nghỉ chân dưới hàng cau',
      cho: [...bench(6.1, 1.7, 3.14), ...bench(14.2, 1.7, 3.14)],
    },
  },
  bien: {
    dang: helpers([
      [-11, 7, -1.9, 'bua'],
      [-11, 8.6, -1.57, 'mang'],
      [-13, 6.2, 0, 'khoanh'],
      [-15.4, 6.2, 0, 'cay'],
    ]),
    xuongThuyen: {
      gio: WORK,
      lam: 'Đang phụ đóng thuyền',
      cho: [
        [-15.6, 7.55, 0, 'bua', { ai: ['Bác Mộc'], lam: 'Đang đóng chiếc thuyền đầu tiên' }],
        [-13.4, 9.65, 3.14, 'bua'],
        [-13, 7.55, 0.2, 'mang'],
        [-11.6, 8.6, -1.57, 'khoanh', { ai: ['Anh Sóng', 'Chú Neo'], lam: 'Đang đứng ngó chiếc thuyền của mình' }],
      ],
    },
    beCa: {
      gio: [
        [6, 11],
        [14, 18],
      ],
      lam: 'Đang coi bè cá',
      cho: [
        [-18, 7.7, 1.57, 'cay'],
        [-14.3, 8.5, -1.9, 'chi', { ai: ['Chú Neo'], lam: 'Đang đứng ngó bè cá' }],
        [-12.5, 10.9, 3.14, 'gio', { lam: 'Đang cho cá ăn' }],
        [-10.9, 9.3, -1.57, 'tay'],
      ],
    },
    yen: {
      gio: [
        [9, 12],
        [13, 19],
      ],
      lam: 'Đang nằm võng',
      cho: [
        [-14.4, 8.65, 0, 'nghi', { ngoi: 0.33, ai: ['Chú Neo'] }],
        [-13.6, 7.5, -0.6, 'dung', { tre: 1, lam: 'Đang đếm hang còng' }],
        [-15.8, 7.4, 0.7, 'khoanh', { lam: 'Đang chờ tới lượt nằm võng' }],
      ],
    },
  },
};
