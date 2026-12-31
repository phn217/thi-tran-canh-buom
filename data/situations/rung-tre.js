// Rừng Tre: tiếng chuông chùa đánh lộn giờ.
export default [
  {
    id: 'chuong_lac',
    ten: 'Tiếng chuông lạc giờ',
    ta: 'Chuông chùa đánh lúc hai giờ trưa. Chú Nhẫn nói không phải chú.',
    vung: 'tre',
    gio: [14, 18],
    noi: ['tre', 13.2, -12.6, -1.2],
    ai: ['Chú tiểu Nhẫn', 'Sư thầy Minh Trúc'],
    uu: 6,
    ep: 1,
    dang: { 'Chú tiểu Nhẫn': 'so', 'Sư thầy Minh Trúc': 'tay' },
    canh: [
      'Hồi hai giờ trưa, chuông chùa đánh một tiếng, rồi im.',
      'Chú tiểu Nhẫn (sợ): Không phải con! Con đang ngủ trưa… à không, con đang ngồi thiền!',
      'Sư thầy Minh Trúc: Chuông kêu rồi thì nghe.',
    ],
    hoi: 'Cái chày còn đung đưa. Dưới đất có mấy dấu chân nhỏ, đi vô mà không đi ra.',
    chon: [
      {
        cau: 'Lần theo dấu chân ra sau tháp.',
        nhan: 'tre',
        thoai: [
          'Bé Thỏ ngồi sau cột, hai tay bịt tai, mắt sáng rỡ.',
          'Bé Thỏ (mừng): Con hỏi tại sao chuông kêu. Chú Nhẫn nói phải có người đánh. Con thử thì đúng thiệt!',
          'Chú tiểu Nhẫn (giận): Con đánh đúng giờ được năm ngày rồi đó! Giờ phải đếm lại từ đầu!',
          'Sư thầy Minh Trúc (cười): Câu hỏi thì không có giờ. Vẫn tính là năm ngày.',
        ],
        lam: [
          ['quy', 'Bé Thỏ', 'bạn', 18],
          ['vui', 'Bé Thỏ', 16],
          ['quy', 'Chú tiểu Nhẫn', 'bạn', 12],
          ['quy', 'Sư thầy Minh Trúc', 'bạn', 10],
        ],
        ke: 'Bạn lần theo dấu chân và thấy Bé Thỏ trốn sau tháp chuông.',
        thu: 'Con Thỏ cháu ông Cả lên chùa hỏi đủ tám mươi câu. Thầy trả lời ba câu, mà nó chịu.',
      },
      {
        cau: 'Thầy ơi, tiếng đó đánh cho ai?',
        nhan: 'im',
        thoai: [
          'Sư thầy Minh Trúc: Cho người đang hỏi.',
          'Không ai nói gì nữa. Gió đi qua rừng tre, từ ngọn này sang ngọn khác.',
          'Lâu lắm rồi bạn mới đứng yên mà không tính coi lát nữa phải làm gì.',
        ],
        lam: [
          ['quy', 'Sư thầy Minh Trúc', 'bạn', 22],
          ['vui', 'Sư thầy Minh Trúc', 10],
          ['quy', 'Chú tiểu Nhẫn', 'bạn', 4],
        ],
        ke: 'Bạn đứng nghe cho hết một tiếng chuông ở chùa Trúc.',
        thu: 'Thầy trên chùa Trúc hỏi thăm con, hỏi đúng một chữ: "Khỏe?". Với thầy vậy là nhiều.',
      },
      {
        cau: 'Chú Nhẫn đánh bù một tiếng cho đàng hoàng đi.',
        nhan: 'lam',
        tro: { loai: 'canh', ten: 'Tiếng chuông đánh bù', viec: 'Buông chày', lan: 5, dat: 0.6 },
        thang: {
          thoai: [
            'Hai người cùng kéo chày. Nó chạm đúng giữa chuông, tiếng ngân qua hết rừng tre, tới đồi chè mới tan.',
            'Chú tiểu Nhẫn (mừng): Tiếng này tính là đúng giờ nghen thầy!',
            'Sư thầy Minh Trúc: Tính.',
          ],
          lam: [
            ['quy', 'Chú tiểu Nhẫn', 'bạn', 26],
            ['vui', 'Chú tiểu Nhẫn', 34],
            ['quy', 'Sư thầy Minh Trúc', 'bạn', 14],
          ],
          ke: 'Bạn với chú Nhẫn đánh bù một tiếng chuông, ngân tới tận Đồi Chè.',
          thu: 'Chuông chùa Trúc dạo này đúng giờ lắm. Thằng Khôi chỉnh đồng hồ loa phường theo chuông luôn.',
        },
        thua: {
          thoai: [
            'Chày trượt qua mép chuông, kêu một tiếng như nồi rớt.',
            'Cả rừng im re. Rồi từ phía đồi chè, có tiếng chú Mậu hát đáp lại.',
            'Chú tiểu Nhẫn (cười): {AC} đánh còn dở hơn em nữa!',
          ],
          lam: [
            ['quy', 'Chú tiểu Nhẫn', 'bạn', 20],
            ['vui', 'Chú tiểu Nhẫn', 20],
            ['quy', 'Sư thầy Minh Trúc', 'bạn', 8],
            ['quy', 'Chú Mậu', 'bạn', 6],
          ],
          ke: 'Bạn đánh bù một tiếng chuông, và chú Mậu bên Đồi Chè hát đáp lại.',
        },
      },
    ],
  },
];
