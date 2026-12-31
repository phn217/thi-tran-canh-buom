// Nhà và đất đang bán quanh thung lũng, những thứ cất được trên đất đã mua, màu sơn và đồ trang trí.
//
// PROPERTY: mỗi chỗ một mã.
//   vung, u, v  giữa miếng đất nằm ở đâu, cách tính u, v xem đầu tệp data/regions.js. Miếng nào cũng rộng 4,2 sâu 4,2
//   q           mặt tiền nhìn ra hướng nào: 0 nam, NUA đông, 2 * NUA bắc, -NUA tây
//   gia         giá bán, nghìn đồng
//   nha         có sẵn căn nhà: w bề ngang, cao sàn cao trên cọc bao nhiêu, t màu tường, m kiểu mái. Không ghi thì là đất trống,
//               đi hết mười sáu ô của vùng đó thì mới có người chịu bán
//   ta          một hai câu tả. chu, loi: ai bán và họ nói gì. {as} là họ tự xưng, {ay} là họ gọi bạn
//   may         chỗ đặt máy quay lúc coi nhà, tính từ giữa miếng đất: ngang, cao, ra trước, góc mở. Không ghi thì đứng chếch bên phải
const NUA = Math.PI / 2;
export const PROPERTY = {
  nhaChe: {
    ten: 'Nhà ngói chân đồi',
    vung: 'che',
    u: 4,
    v: 10.3,
    q: -NUA,
    gia: 5200,
    nha: { w: 3, t: 'kem', m: 'do' },
    ta: 'Cửa nhìn ra đường, sau lưng là đồi chè. Sáng mở cửa sổ là nghe mùi lá.',
    chu: 'Chú Mậu',
    loi: 'Nhà của má {as} hồi trước. Bán cho ai chịu ở thôi, để trống hoài mốc tường, {as} xót.',
  },
  nhaGom: {
    ten: 'Nhà cạnh lò gốm',
    vung: 'gom',
    u: -3.6,
    v: 10.6,
    q: NUA,
    gia: 5600,
    nha: { w: 3, t: 'dat', m: 'nau' },
    ta: 'Tường màu đất nung, mùa nắng vẫn mát. Bước qua đường là gặp cả dãy lu.',
    chu: 'Cô Sành',
    loi: 'Đêm đốt lò thì hơi ấm. Bù lại bể chén bể dĩa khỏi phải đi đâu xa mua.',
    may: [-2.4, 2.6, 4.9],
  },
  nhaSong: {
    ten: 'Nhà vườn Bến Sông',
    vung: 'song',
    u: -7.2,
    v: 11,
    q: 2 * NUA,
    gia: 7200,
    nha: { w: 3.3, t: 'ngoc', m: 'xanh' },
    ta: 'Nằm trong vườn sau dãy phố, bên hông có luống rau. Đi một đoạn là ra tới bờ sông.',
    chu: 'Thím Sương',
    loi: 'Hồi mới cưới vợ chồng {as} ở đây. Rau bên hông {as} trồng, {ay} cứ hái mà ăn.',
  },
  nhaBien: {
    ten: 'Nhà sàn trên bãi',
    vung: 'bien',
    u: -17.8,
    v: 15.2,
    q: 0,
    gia: 8800,
    nha: { w: 3, cao: 0.4, t: 'trang', m: 'la' },
    ta: 'Nhà sàn mái lá, bước hết bậc thang là đạp cát. Đêm nằm nghe sóng, thấy đèn hải đăng quét ngang.',
    chu: 'Ông Khơi',
    loi: 'Bữa nào bão thì chạy lên hải đăng với {as}. Còn bình thường thì ở đây sướng nhất xóm.',
  },
  datGa: {
    ten: 'Miếng đất cạnh khu tập thể',
    vung: 'ga',
    u: 4.2,
    v: 15.2,
    q: -NUA,
    gia: 2400,
    ta: 'Đất bằng, nằm sát đường, trước mặt là đường ray cũ. Bà con khu tập thể đi ra đi vô cả ngày.',
    chu: 'Ông Rạng',
    loi: 'Hồi trước để mấy toa hư. Toa người ta chở đi hết rồi, {as} để lại cho ai biết xài.',
  },
  datSen: {
    ten: 'Miếng đất cạnh ao vịt',
    vung: 'sen',
    u: 5.4,
    v: 16.83,
    q: -NUA,
    gia: 2200,
    ta: 'Nằm giữa hai gốc cây, kế bên ao vịt. Đất tốt, trồng gì cũng lên.',
    chu: 'Bác Đồng',
    loi: 'Con trâu Mun hay nằm chỗ đó. {As} hỏi nó rồi, nó chịu bán.',
  },
  datMoi: {
    ten: 'Miếng đất đầu xóm',
    vung: 'moi',
    u: 4.3,
    v: -18.2,
    q: -NUA,
    gia: 3200,
    ta: 'Lô đầu tiên khi vô Xóm Mới, sau lưng là sông. Ai dọn tới cũng phải đi ngang.',
    chu: 'Phát',
    loi: 'Hai năm nữa lên giá gấp ba. Câu này {as} nói hai năm rồi, mà năm nay chắc trúng.',
    may: [-2.6, 2.4, 6],
  },
};

/*
 * Cất gì trên đất đã mua. gia: nghìn đồng, lau: mấy ngày thì xong, gon: một dòng ghi trên thẻ, nut: chữ trên nút.
 * loi: mỗi sáng có thêm bấy nhiêu tiền lời. lua: mấy ngày thì rau tới lứa, thu: hái một lứa được [ít nhất, nhiều nhất]
 */
export const USES = {
  vuon: {
    ten: 'Vườn rau',
    gia: 700,
    lau: 1,
    lua: 2,
    thu: [420, 900],
    gon: 'Hai ngày hái một lứa',
    nut: 'Làm vườn rau',
    ta: 'Rau cải, cà chua, bí đỏ. Tới lứa thì bạn tự hái, hái khéo thì được nhiều tiền.',
  },
  quan: {
    ten: 'Quán nước',
    gia: 2600,
    lau: 2,
    loi: 420,
    gon: 'Mỗi sáng lời 420 nghìn',
    nut: 'Dựng quán nước',
    ta: 'Mái lá, hai cái bàn thấp, bảng hiệu ghi tên bạn. Có người đứng bán giùm, sáng ra bạn nhận tiền lời.',
  },
  tro: {
    ten: 'Dãy phòng trọ',
    ngan: 'Phòng trọ',
    gia: 5200,
    lau: 3,
    loi: 800,
    gon: 'Mỗi sáng thu 800 nghìn',
    nut: 'Cất phòng trọ',
    ta: 'Ba phòng cho người đi làm xa thuê. Tiền phòng tới tay bạn mỗi sáng.',
  },
  nha: {
    ten: 'Nhà của bạn',
    ngan: 'Nhà nhỏ',
    gia: 3600,
    lau: 2,
    gon: 'Để ở, sơn sửa, trang trí',
    nut: 'Cất nhà',
    ta: 'Một căn nhà nhỏ để ở. Cất xong thì bạn sơn màu gì, đặt gì trước sân cũng được.',
  },
};
/* Nhà tự cất thì lúc đầu trông như vầy */
export const NEW_HOME = { w: 2.9, t: 'kem', m: 'ton' };

/* Bán lại: lấy về bấy nhiêu phần tiền đất hay tiền nhà, và bấy nhiêu phần tiền đã bỏ ra cất thêm. Sơn và đồ trang trí thì mất */
export const BACK = 0.9,
  HALF = 0.5;

/* Màu tường: [tên, mã màu] */
export const PAINT = 140;
export const WALLS = {
  kem: ['Vàng kem', '#f0dfb8'],
  ngoc: ['Xanh ngọc', '#a9d6cd'],
  hong: ['Hồng phấn', '#f0bdc4'],
  troi: ['Xanh trời', '#aecdea'],
  trang: ['Trắng', '#f6f4ec'],
  dat: ['Cam đất', '#dd9a72'],
  tim: ['Tím nhạt', '#cbbbe2'],
  la: ['Đọt chuối', '#cbdf98'],
};
/* Kiểu mái: [tên, ngoi, ton hay la, màu mái, màu gân mái] */
export const ROOFING = 320;
export const ROOFS = {
  do: ['Ngói đỏ', 'ngoi', '#b4452e', '#8d3a28'],
  nau: ['Ngói nâu', 'ngoi', '#7d4a35', '#5f3626'],
  xanh: ['Ngói xanh', 'ngoi', '#3f7f7a', '#2f625e'],
  ton: ['Tôn xanh', 'ton', '#5f93b4', '#dfe6e4'],
  tondo: ['Tôn đỏ', 'ton', '#c2543c', '#f0d9cf'],
  la: ['Mái lá', 'la', '#c9a95c', '#b8964c'],
};

/* Đồ trang trí. Mỗi món có chỗ riêng trong sân nên bày hết một lượt cũng được, hình dáng ở src/world/property/decor.js */
export const DECOR = {
  hoa: { ten: 'Luống bông', gia: 160 },
  rao: { ten: 'Hàng rào gỗ', gia: 320 },
  chau: { ten: 'Hai chậu kiểng', gia: 220 },
  den: { ten: 'Dây đèn lồng', gia: 240 },
  vong: { ten: 'Cái võng', gia: 150 },
  chim: { ten: 'Lồng chim', gia: 190 },
  ban: { ten: 'Bàn ghế đá', gia: 480 },
  mai: { ten: 'Cây mai vàng', gia: 520 },
  cong: { ten: 'Cổng bông giấy', gia: 460 },
  ho: { ten: 'Hồ cá', gia: 780 },
  gach: { ten: 'Sân gạch bông', gia: 680 },
};

/*
 * Ai ghé chỗ của bạn, cách viết như data/visitors.js, chỉ khác là chỗ đứng tính từ giữa miếng đất: [ngang, ra trước, quay mặt hướng nào, dáng, thêm],
 * hướng 0 là nhìn ra đường. can: phải bày món này rồi thì mới có người tới
 */
const table = (x, z) =>
  [-1, 1].map(s => [+(x + 0.38 * s).toFixed(2), z, -s * NUA, 'an', { ngoi: 0.15, lam: 'Đang uống nước ở quán của bạn' }]);
export const GUESTS = {
  dang: {
    gio: [
      [7, 11],
      [13, 17],
    ],
    lam: 'Đang cất nhà cho bạn',
    cho: [
      [-1, 1.95, 2 * NUA, 'bua'],
      [1.2, 1.95, 2 * NUA, 'mang'],
    ],
  },
  quan: {
    gio: [
      [6, 11],
      [13, 21],
    ],
    lam: 'Đang đứng bán ở quán nước của bạn',
    cho: [[0.15, -0.86, 0, 'ban'], ...table(-1.05, 1.05), ...table(1.05, 1.05)],
  },
  tro: {
    gio: [
      [6, 9],
      [16, 21],
    ],
    lam: 'Đang ở trọ chỗ bạn',
    cho: [
      [-1.28, 0.3, 0.2, 'dt'],
      [0.75, 0.95, 2.6, 'vay'],
    ],
  },
  vuon: {
    gio: [
      [6, 9],
      [16, 18],
    ],
    lam: 'Đang ngó vườn rau của bạn',
    cho: [[1.95, 1.5, -2.3, 'khoanh']],
  },
  nha: {
    gio: [[16, 21]],
    lam: 'Ghé nhà bạn chơi',
    phu: true,
    cho: [
      [1.42, 0.9, 0, '', { ngoi: 0.19, can: 'ban' }],
      [-0.55, 1.45, 2.7, 'khoanh', { can: 'hoa' }],
      [-0.42, 0.72, 0.6, 'nghi', { can: 'ho' }],
    ],
  },
};
