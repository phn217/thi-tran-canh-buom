// Nội dung các trò nhỏ. Bài hát: nhip là số giây mỗi phách, not là [phách thứ mấy, cao độ, chữ].
// Cao độ tính theo nửa cung từ nốt Đô giữa. Các bài ở đây là giai điệu tự đặt, không lấy của ai.
export const SONGS = {
  /* Hít vô, thở ra */
  tho: {
    nhip: 1.15,
    loi: 'Hít vô…',
    not: [
      [0, 0, 'Hít vô…'],
      [1, 5, 'Thở ra…'],
      [2, 0, 'Hít vô…'],
      [3, 5, 'Thở ra…'],
      [4, 2, 'Sâu hơn chút nữa…'],
      [5, 7, 'Thở ra…'],
      [6, 4, 'Hít vô…'],
      [7, 9, 'Bước xuống.'],
    ],
  },
  /* Dưỡng sinh buổi sáng */
  sang: {
    nhip: 0.95,
    loi: 'Tay đưa lên…',
    not: [
      [0, 0, 'Tay đưa lên…'],
      [1, 2],
      [2, 4, 'Tay hạ xuống…'],
      [3, 2],
      [4, 5, 'Nghiêng qua trái…'],
      [5, 7],
      [6, 5, 'Nghiêng qua phải…'],
      [7, 4],
      [8, 2, 'Thở đều nghen…'],
      [9, 0],
    ],
  },
  /* Mừng sinh nhật ngoại Tư, bài tụi nhỏ tự đặt */
  vui: {
    nhip: 0.56,
    loi: 'Bữa nay…',
    not: [
      [0, 0, 'Bữa nay ngoại lên tuổi mới'],
      [1, 4],
      [2, 7],
      [3, 4],
      [4, 5, 'Răng còn ba cái vẫn cười'],
      [5, 9],
      [6, 7],
      [8, 4, 'Bánh bò chia mỗi đứa một miếng'],
      [9, 5],
      [10, 7],
      [11, 12],
      [12, 9, 'Ngoại ăn phần to nhất thôi'],
      [13, 7],
      [14, 4],
      [15, 0],
    ],
  },
  /* Nhạc đám cưới */
  cuoi: {
    nhip: 0.5,
    loi: 'Một, hai, ba…',
    not: [
      [0, 0, 'Một, hai, ba…'],
      [1, 4],
      [2, 7],
      [4, 9, 'Đèn dây giăng ngang cây đa'],
      [5, 7],
      [6, 4],
      [8, 5, 'Hai nhà bữa nay là một nhà'],
      [9, 4],
      [10, 2],
      [11, 4],
      [12, 7, 'Ai thương thì vô đây hát'],
      [13, 9],
      [14, 12],
      [15, 9],
      [16, 7, 'Ai chưa thương thì ngồi ăn'],
      [18, 0],
    ],
  },
};
/* Nhớ món: mỗi nhóm có khách và món, máy chọn ngẫu nhiên bốn cặp. goi: một phần gọi là gì */
export const ORDERS = {
  pho: {
    goi: 'Tô',
    khach: ['Chú Tám', 'Cô Nở', 'Thầy Trí', 'Yến', 'Bác Mộc', 'Kiều', 'Hùng'],
    mon: [
      'Tái, nhiều hành',
      'Chín, không hành',
      'Gầu, nước béo',
      'Đặc biệt, thêm trứng',
      'Tái nạm, ít bánh',
      'Bò viên, không giá',
      'Chín, thêm quẩy',
    ],
  },
  com: {
    goi: 'Dĩa',
    khach: ['Long', 'Hùng', 'Kiên', 'Tài', 'Chú Lực', 'Dung', 'Linh'],
    mon: [
      'Sườn, thêm mỡ hành',
      'Bì chả, không ớt',
      'Sườn trứng',
      'Gà nướng, ít cơm',
      'Chả trứng, nhiều dưa chua',
      'Sườn hai miếng',
    ],
  },
  nuoc: {
    goi: 'Ly',
    khach: ['Khải', 'Ngọc', 'Vinh', 'Hà', 'Mai', 'Dượng Hải', 'Việt'],
    mon: ['Đen đá, ít đường', 'Sữa nóng', 'Bạc xỉu', 'Đen nóng, không đường', 'Sữa đá, nhiều sữa', 'Trà đá'],
  },
  trasua: {
    goi: 'Ly',
    khach: ['Quỳnh', 'Phượng', 'Tèo', 'Ngân', 'My', 'Khoa', 'Nhi'],
    mon: [
      'Khoai môn, trân châu',
      'Trà đào, ít đá',
      'Sô cô la, thêm thạch',
      'Trà xanh, không đường',
      'Dâu, nhiều trân châu',
      'Truyền thống',
    ],
  },
  che: {
    goi: 'Chén',
    khach: ['Bà Thơm', 'Bé Thỏ', 'Cô Duyên', 'Bống', 'Thím Loan', 'Nghĩa'],
    mon: ['Đậu đen, thêm đá', 'Bà ba, nhiều nước dừa', 'Đậu trắng nóng', 'Thưng, ít ngọt', 'Bưởi, không đá'],
  },
  taphoa: {
    goi: 'Bịch',
    khach: ['Bà Mười', 'Liễu', 'Thắm', 'Bin', 'Bà Phước', 'Nhàn'],
    mon: ['Nước mắm, hai chai', 'Mì gói, năm gói', 'Bột giặt', 'Dầu ăn', 'Bóng đèn tròn', 'Đường, một ký'],
  },
  thuoc: {
    goi: 'Bịch',
    khach: ['Ông Cả', 'Bà Chín', 'Hậu', 'Bà Lành', 'Thu', 'Chú Bảy'],
    mon: ['Thuốc ho', 'Dầu gió xanh', 'Bông băng', 'Vitamin C', 'Miếng dán hạ sốt', 'Thuốc đau lưng'],
  },
};
