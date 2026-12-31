// Đồ mặc: mọi món trong tủ đồ của bạn, chỗ bán, và lời người bán.
//
// Mỗi món một dòng: mã: [tên, giá (nghìn đồng), ai bán, dáng, lời khen (có hay không đều được)]
//   ai bán   khóa trong SELLERS ở dưới: loại quán (xem data/shops.js) hoặc tên một người
//   dáng     món này đổi vẻ ngoài ra sao. Các chữ dùng được nằm trong BARE ở src/play/outfit.js, hình khối ở src/world/clothing.js,
//            hình vẽ nhỏ ở src/ui/garments.js
//   lời khen người ngoài đường nói khi thấy bạn mặc món đó lần đầu. Cách viết như trong data/chat.js
const RAW = {
  /* ---------- Áo ---------- */
  ao: {
    thunTrang: ['Áo thun trắng', 90, 'may', { ao: '#f7f5ef' }],
    thunDen: ['Áo thun đen', 90, 'may', { ao: '#2a3234' }],
    thunBien: ['Áo thun xanh biển', 90, 'may', { ao: '#2b6f8f' }],
    thunSao: [
      'Áo đỏ sao vàng',
      110,
      'taphoa',
      { ao: '#d42a22', sao: 1 },
      ['A (vui): Áo này mặc vô là muốn coi đá banh liền!', 'A (cười): Bữa nay có trận nào hả {ay}?'],
    ],
    socDo: ['Áo sọc đỏ', 120, 'may', { ao: '#f7f5ef', soc: '#c2452d' }],
    socBien: [
      'Áo sọc thủy thủ',
      150,
      'may',
      { ao: '#f7f5ef', soc: '#27406a', tay: 1 },
      ['A (cười): {Ay} mặc vậy mà không biết chèo đò là uổng.'],
    ],
    soMi: ['Sơ mi trắng', 180, 'may', { ao: '#fbfaf5', somi: 1, tay: 1 }],
    soMiCham: ['Sơ mi xanh chàm', 180, 'may', { ao: '#3d5a80', somi: 1, tay: 1 }],
    baBaTim: [
      'Áo bà ba tím',
      220,
      'may',
      { ao: '#8a5a9c', baba: 1, tay: 1 },
      ['A (cười): Áo bà ba màu tím hen. Đi qua cầu nhớ giữ nón.', 'A: Hồi trẻ ai cũng có một cái áo màu này.'],
    ],
    baBaChe: ['Áo bà ba xanh chè', 220, 'may', { ao: '#7fae6a', baba: 1, tay: 1 }],
    muTrumXam: ['Áo nỉ có mũ', 260, 'may', { ao: '#8a9896', trum: 1, tay: 1 }],
    muTrumCam: ['Áo nỉ cam có mũ', 260, 'may', { ao: '#e8743b', trum: 1, tay: 1 }],
  },
  /* ---------- Khoác ngoài, mặc chồng lên áo ---------- */
  khoac: {
    khoacJean: ['Áo khoác jean', 320, 'may', { khoac: '#4f73a0' }],
    khoacNau: ['Áo khoác da nâu', 420, 'may', { khoac: '#6b4a36' }, ['A (cười): Áo da giữa trưa. {Ay} gan thiệt.']],
    aoMua: [
      'Áo mưa vàng',
      60,
      'taphoa',
      { mua: '#f2c14e' },
      ['A (cười): Mặc áo mưa vô là trời nắng liền, tin {as} đi.', 'A (vui): Đứng xa tưởng ai để quên cây nến.'],
    ],
  },
  /* ---------- Quần, váy ---------- */
  quan: {
    jean: ['Quần jean', 160, 'may', { quan: '#3d5a80' }],
    kaki: ['Quần kaki', 140, 'may', { quan: '#b39a6b' }],
    lua: ['Quần lụa đen', 120, 'may', { quan: '#1f2426' }],
    trang: ['Quần trắng', 140, 'may', { quan: '#efece2' }],
    cocDo: ['Quần lửng đỏ', 80, 'taphoa', { quan: '#c2452d', coc: 1 }],
    cocBe: ['Quần lửng kaki', 80, 'taphoa', { quan: '#b39a6b', coc: 1 }],
    vayCham: ['Váy xanh chàm', 130, 'may', { vay: '#2f4a7a' }],
    vayHong: ['Váy hoa giấy', 130, 'may', { vay: '#d8377a' }],
    vayBi: ['Váy vàng chấm bi', 160, 'may', { vay: '#e8b23a', bi: 1 }],
    yem: ['Quần yếm jean', 240, 'may', { quan: '#4f73a0', yem: '#4f73a0' }],
  },
  /* ---------- Nguyên bộ ---------- */
  bo: {
    daiTrang: [
      'Áo dài trắng',
      650,
      'may',
      { ao: '#fbfaf5', dai: 1, quan: '#f5f2ea' },
      ['A (vui): Áo dài trắng! {Ay} đứng yên cho {as} nhìn chút.', 'A (cười): Mặc vậy thì đi chậm thôi, cho cả phố kịp ngó.'],
    ],
    daiDo: [
      'Áo dài đỏ',
      720,
      'may',
      { ao: '#c0222c', dai: 1, quan: '#f5f2ea' },
      ['A (vui): Áo dài đỏ! Nhà ai có tiệc mà {as} không biết?', 'A (cười): Đẹp vậy là cô dâu lo đó.'],
    ],
    daiNgoc: [
      'Áo dài xanh ngọc',
      680,
      'may',
      { ao: '#2f9a94', dai: 1, quan: '#f5f2ea' },
      ['A (vui): Màu này y như màu sông buổi sáng.'],
    ],
    damNghe: ['Đầm màu nghệ', 320, 'may', { ao: '#f0b93a', vay: '#f0b93a' }],
    damBi: ['Đầm đỏ chấm bi', 360, 'may', { ao: '#c2452d', vay: '#c2452d', bi: 1 }],
    doBoHong: [
      'Đồ bộ bông hồng',
      190,
      'may',
      { ao: '#f0b0c4', quan: '#f0b0c4', bong: 1 },
      ['A (cười): Đồ bộ hả? Vậy là {ay} thành người ở đây rồi đó.', 'A (vui): Mặc đồ bộ đi chợ là đúng bài.'],
    ],
    doBoXanh: ['Đồ bộ bông xanh', 190, 'may', { ao: '#8fcfc6', quan: '#8fcfc6', bong: 1 }],
    vet: [
      'Bộ vét đi tiệc',
      1200,
      'may',
      { ao: '#fbfaf5', somi: 1, khoac: '#2b3440', cavat: '#c2452d', quan: '#2b3440' },
      ['A (cười): Bảnh quá. Đi xin việc hay đi hỏi vợ?', 'A (vui): Trời ơi, {as} tưởng cán bộ huyện về.'],
    ],
  },
  /* ---------- Đội đầu ---------- */
  non: {
    nonLa: ['Nón lá', 40, 'Chị Giang', { non: 'la' }],
    luoiXanh: ['Nón lưỡi trai xanh', 90, 'taphoa', { non: 'luoi', maunon: '#2b6f8f' }],
    luoiDo: ['Nón lưỡi trai đỏ', 90, 'taphoa', { non: 'luoi', maunon: '#c2452d' }],
    luoiDen: ['Nón lưỡi trai đen', 90, 'taphoa', { non: 'luoi', maunon: '#2a3234' }],
    taiBeo: ['Nón tai bèo', 80, 'taphoa', { non: 'taibeo', maunon: '#74824c' }],
    rom: ['Nón rơm vành rộng', 120, 'Cô Muối', { non: 'rom' }, ['A (cười): Vành rộng vậy là che được luôn cho {as}.']],
    lenDo: [
      'Mũ len đỏ',
      110,
      'Bà Lành',
      { non: 'len', maunon: '#c2452d' },
      ['A (cười): Nóng vầy mà đội mũ len. Bà Lành đan phải không?'],
    ],
    lenXanh: [
      'Mũ len xanh',
      110,
      'Bà Lành',
      { non: 'len', maunon: '#5f7fd0' },
      ['A (cười): Mũ bà Lành đan hả? Nhìn mũi kép là biết.'],
    ],
    noHong: ['Nơ hồng', 45, 'toc', { non: 'no', maunon: '#e36a9c' }],
    noVang: ['Nơ vàng', 45, 'toc', { non: 'no', maunon: '#f2c14e' }],
    taiMeo: [
      'Tai mèo',
      70,
      'toc',
      { non: 'tai', maunon: '#e8a04a' },
      ['A (cười): Con Mít mà thấy là nó ghen đó.', 'A (vui): Kêu meo một tiếng coi!'],
    ],
    vongHoa: ['Vòng hoa giấy', 90, 'Bác Xuân', { non: 'hoa' }, ['A (vui): Hoa giấy nhà bác Xuân phải không? Nhìn là biết.']],
    senCai: ['Bông sen cài tóc', 60, 'Thím Bông', { non: 'sen' }, ['A (cười): Thơm mùi sen. {Ay} mới ở đầm về hả?']],
    khanDongDo: ['Khăn đóng đỏ', 180, 'may', { non: 'dong', maunon: '#c0222c' }],
    khanDongNgoc: ['Khăn đóng xanh ngọc', 180, 'may', { non: 'dong', maunon: '#2f9a94' }],
  },
  /* ---------- Kính ---------- */
  kinh: {
    kinhTron: ['Kính tròn', 120, 'taphoa', { kinh: 1 }],
    kinhRam: ['Kính râm', 150, 'taphoa', { ram: 1 }, ['A (cười): Ai đây? Ngôi sao nào lạc vô đây vậy?']],
    kinhTim: ['Kính trái tim', 130, 'toc', { tim: 1 }, ['A (vui): Nhìn đời qua kính đó thì ai cũng dễ thương hết.']],
  },
  /* ---------- Quàng cổ ---------- */
  co: {
    khanRan: ['Khăn rằn', 50, 'Chú Sáu Đò', { ran: 1 }, ['A (cười): Có cái khăn rằn vô là ra dân miệt sông liền.']],
    khanLenDo: ['Khăn len đỏ', 140, 'Bà Lành', { khanlen: '#c2452d' }],
    khanLenKem: ['Khăn len kem', 140, 'Bà Lành', { khanlen: '#e8dcc0' }],
  },
  /* ---------- Đeo lưng, đeo vai ---------- */
  lung: {
    baLoCam: ['Ba lô cam', 280, 'taphoa', { balo: '#e8743b' }],
    baLoXanh: ['Ba lô xanh', 280, 'taphoa', { balo: '#2b6f8f' }],
    tuiVai: ['Túi vải đeo chéo', 90, 'may', { tui: '#dcc592' }],
    gui: ['Gùi tre', 150, 'Chị Giang', { gui: 1 }, ['A: Đeo gùi vậy là đi hái chè hay đi cõng củi?']],
    canhCam: [
      'Cánh bướm cam',
      1500,
      'may',
      { canh: '#f08a2a', vien: 1 },
      ['A (vui): Ủa, {ay} mọc cánh hồi nào vậy?', 'A (cười): Thị trấn Cánh Bướm, mà bữa nay mới thấy cánh bướm thiệt.'],
    ],
    canhXanh: [
      'Cánh bướm xanh',
      1500,
      'may',
      { canh: '#4aa8dc', vien: 1 },
      ['A (vui): Cho {as} sờ cái cánh một chút được không?'],
    ],
    canhHong: [
      'Cánh bướm hồng',
      1500,
      'may',
      { canh: '#e0508c', vien: 1 },
      ['A (vui): Bay thử coi! Bay không được thì vẫy vẫy cũng được.'],
    ],
  },
};
export const CLOTHES = {};
for (const cho in RAW)
  for (const id in RAW[cho]) {
    const [ten, gia, ban, mac, khen] = RAW[cho][id];
    CLOTHES[id] = { id, cho, ten, gia, ban, mac, khen };
  }

/* Ngăn trong tủ đồ, mỗi ngăn gồm những chỗ mặc nào */
export const DRAWERS = [
  { k: 'ao', ten: 'Áo', cho: ['ao', 'khoac'] },
  { k: 'quan', ten: 'Quần, váy', cho: ['quan'] },
  { k: 'bo', ten: 'Nguyên bộ', cho: ['bo'] },
  { k: 'non', ten: 'Đội đầu', cho: ['non'] },
  { k: 'phu', ten: 'Phụ kiện', cho: ['kinh', 'co', 'lung'] },
];

/* Tóc ở tiệm tóc: cắt thì mất công một kiểu, nhuộm thì mất công một màu. Giá tính bằng nghìn đồng */
export const CUTS = {
  gia: 60,
  kieu: {
    ngan: 'Cắt ngắn',
    dinh: 'Dựng lên',
    bob: 'Ngang vai',
    dai: 'Để dài',
    duoi: 'Cột đuôi gà',
    bui: 'Búi lên',
    bim: 'Hai bím',
    xoan: 'Uốn xoăn',
  },
};
export const DYES = {
  gia: 90,
  mau: {
    '#231a18': 'Đen',
    '#5a2f1d': 'Nâu',
    '#c98a3f': 'Vàng nắng',
    '#d8377a': 'Hồng hoa giấy',
    '#a03a2a': 'Đỏ gạch',
    '#3f7fa8': 'Xanh sông',
    '#7f62ad': 'Tím khói',
    '#c3c7c2': 'Bạc',
  },
};

/* Những chỗ bán. Khóa là loại quán hoặc tên một người.
   cau: bạn hỏi mua. moi: câu mời lúc mới vô. thu: lúc bạn thử một món. cam: lúc bán được.
   {as} là họ tự xưng, {ay} là họ gọi bạn, {am} {an} thì ngược lại. {mon} là món vừa thử */
export const SELLERS = {
  may: {
    cau: 'Cho {am} coi đồ may sẵn.',
    moi: ['Cứ mặc thử đi {ay}. Thử không tính tiền, chỉ tính lời khen.', 'Đồ mới may sáng nay nè. Bàn ủi còn nóng.'],
    thu: [
      'Vừa như đo. Mà {as} đã đo đâu.',
      'Đứng thẳng lên coi. Đó, áo đẹp là nhờ dáng.',
      'Màu này hợp với {ay} đó.',
      'Xoay một vòng cho {as} coi lưng áo.',
      'Ừ, mặc vậy ra đường là có người ngó.',
    ],
    cam: [
      'Mặc luôn hen? {As} gói đồ cũ lại cho.',
      'Bung chỉ thì đem lại đây, {as} vá không lấy tiền.',
      'Bận cho đẹp nghen. Ai hỏi thì nói đồ của {as}.',
    ],
  },
  toc: {
    cau: 'Làm giùm {am} cái đầu.',
    moi: [
      'Ngồi xuống đi. Muốn làm gì cái đầu này cũng được, trừ trả lại như cũ.',
      'Cắt mà nói chuyện là lệch đó. {As} nói thôi, {ay} đừng nói.',
    ],
    thu: [
      'Soi gương đi. Đẹp chưa? Khỏi trả lời.',
      'Kiểu này cần tự tin một chút. {Ay} có sẵn rồi.',
      'Nhìn trẻ ra ba tuổi. Hay già ra ta?',
      'Được đó. Để {as} chụp lại dán lên tường.',
    ],
    cam: [
      'Xong! Đi một vòng cho cả phố coi.',
      'Bữa nào chán thì quay lại, {as} đổi cho.',
      'Nhớ nói là {as} làm nghen. Xấu thì nói tiệm khác.',
    ],
  },
  taphoa: {
    cau: 'Cho {am} coi mấy cái nón, cái kính trên kệ.',
    moi: ['Coi gì cứ coi. Kệ trên là hàng mới, kệ dưới là hàng cũng mới.', 'Lựa đi {ay}. Lựa lâu thì nhớ mua.'],
    thu: [
      'Nhìn sáng hẳn ra.',
      'Cái này bán chạy lắm. Bữa giờ bán được một cái.',
      'Đeo vô thấy khác liền. Khác sao thì {as} chưa nghĩ ra.',
      'Hàng này bền. {As} xài rồi, còn nguyên trong hộp.',
    ],
    cam: [
      'Hết tiền lẻ rồi, thối bằng cục kẹo hen.',
      'Mua rồi là không đổi. Trừ khi {ay} năn nỉ.',
      'Đẹp đó. Bữa sau có hàng mới {as} kêu.',
    ],
  },
  'Chị Giang': {
    cau: 'Cho {am} coi đồ đan của {an}.',
    moi: ['{As} đan được mọi thứ từ tre. Đừng hỏi áo mưa.'],
    thu: ['Nhẹ không? Tre già ba năm mới vót được vậy đó.', 'Đội vô nghe mát liền.'],
    cam: ['Xài mười năm chưa hư đâu. Hư thì đem lên đây.'],
  },
  'Bà Lành': {
    cau: 'Mũ này {an} đan hả {an}?',
    moi: ['Bà đan cho cháu, mà chưa có cháu. {Ay} đội thử coi vừa không.'],
    thu: ['Ấm chưa? Mũi đan kép đó {ay}.', 'Màu này bà để dành lâu rồi.'],
    cam: ['Trời lạnh thì nhớ đội. Trời nóng thì cũng ráng đội cho bà coi.'],
  },
  'Bác Xuân': {
    cau: '{An} kết cho {am} một vòng hoa.',
    moi: ['Hoa giấy mới rụng sáng nay, bác kết liền tay.'],
    thu: ['Nhìn {ay} y như đầu hẻm nhà bác.', 'Đứng yên, để bác sửa lại bông này.'],
    cam: ['Bông rụng thì quay lại, hẻm nhà bác thiếu gì bông.'],
  },
  'Thím Bông': {
    cau: 'Cho {am} một bông sen cài tóc.',
    moi: ['Sen này hái lúc trời còn tối, cài tới chiều còn thơm.'],
    thu: ['Ra đầm đứng là lộn với sen đó.', 'Đẹp. Mà đừng cúi xuống, rớt.'],
    cam: ['Héo thì đem ra đây thím đổi cho bông khác.'],
  },
  'Chú Sáu Đò': {
    cau: 'Khăn rằn này ở đâu có vậy {an}?',
    moi: ['Hồi đó ai đi sông cũng có một cái. Che nắng, lau mồ hôi, gói cơm, đủ hết.'],
    thu: ['Ra dáng dân sông nước rồi đó.', 'Hồi đó chú cũng quàng y vậy.'],
    cam: ['Rớt xuống sông thì đừng nhảy theo, lên đây lấy cái khác.'],
  },
  'Cô Muối': {
    cau: 'Cho {am} coi mấy cái nón rơm.',
    moi: ['Nắng biển không giỡn đâu {ay}. Đội cái nón rộng vành vô.'],
    thu: ['Gió lớn thì lấy tay giữ nghen.', 'Đội vậy là khỏi đen mặt như thằng Sóng.'],
    cam: ['Bay mất thì chạy theo liền, gió ở đây nó đem đi luôn đó.'],
  },
};
