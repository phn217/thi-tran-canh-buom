// Đồ trong túi của bạn. ten: tên hiện trong sổ tay. tang: đem tặng được.
// hop: ai thích món này (nhìn tuổi c.age, giới c.g, tính cách c.t, việc c.job của người nhận)
const nhi = c => c.age < 16,
  gia = c => c.age >= 58,
  mong = c => c.t.m > 0.5,
  sieng = c => c.t.s > 0.5;
export const ITEMS = {
  /* đồ trong các tình huống */
  thu: { ten: 'Lá thư của Phúc' },
  com: { ten: 'Cà mên cơm của chú Hậu' },
  veso: { ten: 'Tờ vé số' },
  loi: { ten: 'Một lời xin lỗi còn thiếu' },
  chu_an: { ten: 'Chữ "An" ông Nho viết' },
  chu_di: { ten: 'Chữ "Đi" ông Nho viết' },
  chu_thuong: { ten: 'Chữ "Thương" ông Nho viết' },
  hoa: { ten: 'Bó hoa', tang: 1, hop: c => mong(c) || (c.g === 'f' && c.age > 16) },
  bi: { ten: 'Viên bi xanh', tang: 1, hop: nhi },
  banh: { ten: 'Bánh in của bà Thơm', tang: 1, hop: c => nhi(c) || gia(c) },
  ca: { ten: 'Con cá tươi', tang: 1, hop: c => ['noitro', 'com'].includes(c.job) || c.age > 35 },
  /* đồ mua ở quán */
  banhmi: { ten: 'Ổ bánh mì nóng', tang: 1, hop: sieng },
  trasua: { ten: 'Ly trà sữa', tang: 1, hop: c => c.age < 28 },
  che: { ten: 'Bịch chè', tang: 1, hop: c => nhi(c) || c.g === 'f' },
  caphe: { ten: 'Ly cà phê', tang: 1, hop: c => c.age > 22 && c.age < 60 },
  keo: { ten: 'Bịch kẹo dừa', tang: 1, hop: nhi },
  traicay: { ten: 'Bịch trái cây', tang: 1, hop: c => gia(c) || c.t.c > 0.5 },
  rau: { ten: 'Bó rau xanh', tang: 1, hop: c => c.age > 30 && c.job !== 'ruong' && !/rau/.test(c.job) },
  thit: { ten: 'Ký thịt ngon', tang: 1, hop: c => c.age > 30 },
  trau: { ten: 'Miếng trầu têm sẵn', tang: 1, hop: c => gia(c) && c.g === 'f' },
  dau: { ten: 'Chai dầu gió', tang: 1, hop: gia },
  khan: { ten: 'Khăn tay thêu hoa', tang: 1, hop: mong },
  /* đồ ở các vùng quanh Phố Cũ */
  coi: { ten: 'Cái còi của ông Rạng' },
  chelua: { ten: 'Gói chè Lụa', tang: 1, hop: c => c.age > 24 },
  chenmen: { ten: 'Cái chén men vàng', tang: 1, hop: c => gia(c) || mong(c) },
  chesen: { ten: 'Gói chè ướp sen', tang: 1, hop: c => gia(c) || mong(c) },
};
