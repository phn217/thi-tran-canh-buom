// Xóm Chài: chiếc ghe về trễ, và ngọn hải đăng tắt lúc hai giờ sáng.

const RUA = [
  'Mắt bạn quen dần với bóng tối. Có con gì to bằng cái mâm đang bò lên cát, rất chậm.',
  'Ông Khơi (nhỏ): Rùa biển. Có đèn là nó quay ra. Hai chục năm nay mới thấy nó về lại bãi này.',
];
const BAO_GIO = {
  cau: 'Mình báo cho ghe biết giờ tắt đèn đi ông.',
  nhan: 'tin',
  thoai: [
    'Ông Khơi im lâu bằng một ấm trà. Rồi ông gật.',
    'Hôm sau loa phường đọc: "Từ hai giờ tới hai giờ rưỡi sáng, đèn biển nghỉ. Bà con đi ghe nhớ canh giờ."',
    'Anh Sóng nghe xong, chèo thúng ra tận chân đèn, gởi ông một bình trà nóng.',
  ],
  lam: [
    ['quy', 'Ông Khơi', 'bạn', 20],
    ['vui', 'Ông Khơi', 30],
    ['quy', 'Anh Sóng', 'bạn', 14],
    ['quy', 'Cô Muối', 'bạn', 12],
    ['quy', 'Ông Khôi', 'bạn', 6],
  ],
  ke: 'Bạn giúp ông Khơi báo giờ tắt đèn cho ghe, để rùa biển lên bãi đẻ.',
  thu: 'Đêm rằm bà xuống Xóm Chài coi rùa lên bãi. Hai giờ sáng, cả xóm ngồi trong bóng tối, không ai nói tiếng nào.',
};

export default [
  {
    id: 'ghe_tre',
    ten: 'Chuyến biển về trễ',
    ta: 'Ghe anh Sóng trễ từ hôm qua. Cô Muối đứng ngoài bãi.',
    vung: 'bien',
    gio: [14, 20],
    noi: ['bien', 4.3, 3.1, -2.2],
    ai: ['Cô Muối', 'Chị Rong'],
    vang: ['Anh Sóng'],
    uu: 7,
    ep: 1,
    dang: { 'Cô Muối': 'nghi', 'Chị Rong': 'go' },
    canh: [
      'Biển lặng, trời trong. Ngoài kia không có chiếc ghe nào.',
      'Cô Muối: Nó nói hôm qua về. Đi biển mà hẹn hôm qua thì phải là hôm qua.',
      'Chị Rong (lo): Chắc hư máy thôi chị Hai.',
      'Chị Rong nói mà tay vẫn vá lưới. Mũi nào cũng lệch.',
    ],
    chon: [
      {
        cau: 'Em lo tiền dầu, nhờ chú Neo ra tìm liền.',
        nhan: 'lam',
        thoai: [
          'Chú Neo nhảy xuống ghe khi bạn chưa nói hết câu.',
          'Tám giờ tối, ngoài khơi hiện ra một đốm đèn. Rồi hai đốm, đi sát nhau.',
          'Anh Sóng (ngượng): Máy chết. Điện thoại cũng hết pin.',
          'Cô Muối đánh em trai một cái vô vai, rồi ôm luôn.',
          'Anh Sóng: Đêm qua đang canh hải đăng mà về, tự nhiên nó tắt ngang. Tui phải thả neo chờ sáng.',
        ],
        lam: [
          ['tien', 'bạn', -150],
          ['quy', 'Cô Muối', 'bạn', 26],
          ['vui', 'Cô Muối', 36],
          ['quy', 'Chị Rong', 'bạn', 24],
          ['vui', 'Chị Rong', 32],
          ['quy', 'Anh Sóng', 'bạn', 22],
          ['quy', 'Chú Neo', 'bạn', 14],
          ['nho', 'song_ve'],
        ],
        ke: 'Bạn bỏ tiền dầu để chú Neo ra khơi tìm anh Sóng về.',
        thu: 'Thằng Sóng dưới Xóm Chài đi biển giờ đem theo ba cục sạc dự phòng. Con Muối bắt.',
      },
      {
        cau: 'Nhóm một đống lửa lớn cho ảnh thấy đường.',
        nhan: 'tinh',
        tro: { loai: 'canh', ten: 'Nhóm lửa ngược gió', viec: 'Quạt lửa', lan: 5, dat: 0.6 },
        thang: {
          thoai: [
            'Lửa lên cao hơn đầu người. Cả xóm xách ghế ra ngồi chung quanh.',
            'Gần nửa đêm có tiếng máy khục khặc. Một chiếc ghe mò vô đúng chỗ có lửa.',
            'Anh Sóng (cười): Tưởng nhà ai cháy, tui chạy về chữa.',
            'Anh Sóng: Đêm qua đang canh hải đăng mà về, tự nhiên nó tắt ngang. May bữa nay có lửa.',
          ],
          lam: [
            ['quy', 'Cô Muối', 'bạn', 24],
            ['vui', 'Cô Muối', 36],
            ['quy', 'Chị Rong', 'bạn', 26],
            ['vui', 'Chị Rong', 34],
            ['quy', 'Anh Sóng', 'bạn', 28],
            ['quy', 'Bé Còng', 'bạn', 12],
            ['nho', 'song_ve'],
          ],
          ke: 'Bạn nhóm đống lửa trên bãi cho anh Sóng tìm đường về.',
          thu: 'Xóm Chài giờ có lệ, ghe ai về trễ thì cả xóm ra nhóm lửa. Tụi nó kêu là "đống lửa của con".',
        },
        thua: {
          thoai: [
            'Gió tạt tắt lửa ba lần. Tới lần thứ tư thì hết củi khô.',
            'Gần sáng ghe mới về, mò theo tiếng chị Rong gọi.',
            'Anh Sóng: Đêm trước canh hải đăng mà về, tự nhiên nó tắt ngang. Đêm nay thì canh bằng tai.',
          ],
          lam: [
            ['quy', 'Cô Muối', 'bạn', 16],
            ['vui', 'Cô Muối', 20],
            ['quy', 'Chị Rong', 'bạn', 18],
            ['vui', 'Chị Rong', 22],
            ['quy', 'Anh Sóng', 'bạn', 14],
            ['nho', 'song_ve'],
          ],
          ke: 'Bạn nhóm lửa trên bãi mà gió dập tắt. Anh Sóng về theo tiếng vợ gọi.',
        },
      },
      {
        cau: 'Để em ngồi gỡ lưới với hai chị.',
        nhan: 'im',
        thoai: [
          'Ba người gỡ lưới, không ai nhắc tới chiếc ghe. Gỡ xong thì gỡ lại lần nữa.',
          'Trời tối hẳn, có người đứng sau lưng hỏi: "Lưới có gì mà gỡ dữ vậy?"',
          'Chị Rong buông lưới chạy tới, quên cả dép.',
          'Anh Sóng: Đêm qua đang canh hải đăng mà về, tự nhiên nó tắt ngang. Tui thả neo ngủ luôn ngoài đó.',
        ],
        lam: [
          ['quy', 'Cô Muối', 'bạn', 22],
          ['vui', 'Cô Muối', 24],
          ['quy', 'Chị Rong', 'bạn', 26],
          ['vui', 'Chị Rong', 28],
          ['quy', 'Anh Sóng', 'bạn', 10],
          ['nho', 'song_ve'],
        ],
        ke: 'Bạn ngồi gỡ lưới với cô Muối và chị Rong cho tới lúc anh Sóng về.',
        thu: 'Con Rong dưới Xóm Chài nói bữa đó lưới gỡ hai lần, sạch nhất từ hồi nào tới giờ.',
      },
    ],
  },
  {
    id: 'den_tat',
    ten: 'Đèn hải đăng tắt',
    ta: 'Ba đêm liền, đèn tắt đúng hai giờ sáng.',
    vung: 'bien',
    gio: [15, 23],
    noi: ['bien', 13.9, -9, -1.57],
    ai: ['Ông Khơi'],
    uu: 6,
    ep: 1,
    can: 'song_ve',
    tu: ['ghe_tre'],
    dang: { 'Ông Khơi': 'quet' },
    canh: [
      'Ba đêm liền, đúng hai giờ sáng, đèn hải đăng tắt chừng nửa tiếng rồi sáng lại.',
      'Ông Khơi quét bậc thềm đã sạch, lưng quay về phía bạn.',
      'Ông Khơi (lạnh): Bóng cũ thì chớp. Có vậy thôi.',
    ],
    hoi: 'Dưới chân ông còn một vệt cát ướt, dài từ bãi lên.',
    chon: [
      {
        cau: 'Đêm nay con thức với ông.',
        nhan: 'im',
        lam: [['quy', 'Ông Khơi', 'bạn', 14]],
        tiep: {
          canh: ['Hai giờ sáng. Ông Khơi nhìn xuống bãi, rồi với tay tắt đèn.', ...RUA],
          chon: [
            BAO_GIO,
            {
              cau: 'Con không kể với ai đâu.',
              nhan: 'im',
              thoai: [
                'Ông Khơi không cám ơn. Ông rót cho bạn nửa chén trà, phần đậm.',
                'Từ đó, có hai người biết vì sao đèn tắt.',
              ],
              lam: [
                ['quy', 'Ông Khơi', 'bạn', 24],
                ['vui', 'Ông Khơi', 18],
              ],
              ke: 'Bạn giữ kín chuyện ông Khơi tắt đèn cho rùa biển lên bãi.',
              thu: 'Đèn biển lâu lâu lại tắt lúc hai giờ sáng. Hỏi ông Khơi thì ổng nói đi mà hỏi con. Con biết gì vậy?',
            },
          ],
        },
      },
      {
        cau: 'Bữa trước anh Sóng suýt lạc vì đèn tắt đó ông.',
        nhan: 'tin',
        tiep: {
          canh: [
            'Cây chổi trong tay ông ngừng lại.',
            'Ông Khơi (buồn): … Có ghe ngoài đó hả? Tui coi sổ, đâu thấy chiếc nào ra.',
            'Ông dắt bạn xuống bãi, kéo tay ngồi xuống, rồi tắt cây đèn pin.',
            ...RUA,
          ],
          chon: [
            BAO_GIO,
            {
              cau: 'Thôi ông ơi, để đèn sáng. Người ta quan trọng hơn.',
              nhan: 'lam',
              thoai: [
                'Ông Khơi nhìn xuống bãi thêm một lúc, rồi lên bật đèn.',
                'Con rùa quay đầu, bò trở ra, cũng chậm như lúc nó vô.',
                'Ông Khơi (im): … Ừ. Con nói đúng.',
              ],
              lam: [
                ['quy', 'Ông Khơi', 'bạn', 6],
                ['vui', 'Ông Khơi', -22],
                ['quy', 'Anh Sóng', 'bạn', 12],
                ['quy', 'Chị Rong', 'bạn', 10],
              ],
              ke: 'Bạn khuyên ông Khơi để đèn sáng suốt đêm cho ghe về an toàn.',
              thu: 'Đèn biển đêm nào cũng sáng. Ông Khơi thì ra bãi ngồi, hỏi đợi gì ổng nói đợi cho có đợi.',
            },
          ],
        },
      },
      {
        cau: 'Để con báo phường xuống thay bóng.',
        nhan: 'lam',
        thoai: [
          'Dung đem bóng mới xuống ngay trong chiều. Đèn sáng rực suốt đêm.',
          'Sáng ra, trên bãi có một vệt cát dài, lên tới nửa chừng rồi vòng trở ra biển.',
          'Ông Khơi đứng nhìn vệt cát rất lâu, rồi lấy chân xóa đi.',
        ],
        lam: [
          ['quy', 'Ông Khơi', 'bạn', -14],
          ['vui', 'Ông Khơi', -32],
          ['quy', 'Dung', 'bạn', 6],
          ['quy', 'Anh Sóng', 'bạn', 10],
        ],
        ke: 'Bạn báo phường thay bóng hải đăng. Sáng ra có một vệt cát lên nửa chừng rồi quay lại.',
        thu: 'Đèn biển sáng đều rồi. Ông Khơi thì ít nói hơn hồi trước, mà hồi trước ổng đã ít nói.',
      },
    ],
  },
];
