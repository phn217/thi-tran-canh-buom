// Ga Cũ: người trưởng ga còn đợi tàu, và tấm vé trong túi áo chú Lâm.
export default [
  {
    id: 'doi_tau',
    ten: 'Người đợi chuyến tàu',
    ta: 'Chiều nào ông Rạng cũng mặc đồng phục ra đứng ở sân ga.',
    vung: 'ga',
    gio: [15, 18],
    noi: ['ga', -4.95, -5.1, 0],
    ai: ['Ông Rạng'],
    uu: 7,
    ep: 1,
    dang: { 'Ông Rạng': 'tay' },
    canh: [
      'Ông Rạng mặc đồng phục xanh, nút đồng đánh sáng, đứng thẳng ở mép sân ga. Đoàn tàu bên cạnh ông nằm im từ ngày đóng tuyến.',
      'Ông Rạng (nghiêm): Mời hành khách đứng sau vạch vàng.',
      'Ông Rạng: Chuyến mười lăm giờ bốn mươi. Trễ chín năm hai tháng. Tui chưa nhận được lệnh nghỉ, nên tui còn chờ.',
    ],
    chon: [
      {
        cau: 'Con đợi với ông một chuyến.',
        nhan: 'im',
        thoai: [
          'Ông nhìn đồng hồ, giơ cờ, ngó về phía bắc.',
          'Không có chuyến nào tới. Có một con bò đi ngang, rất đúng giờ.',
          'Ông Rạng (cười): Thấy chưa. Có người đợi chung là nó đỡ trễ liền.',
        ],
        lam: [
          ['quy', 'Ông Rạng', 'bạn', 18],
          ['vui', 'Ông Rạng', 18],
        ],
        ke: 'Bạn đứng đợi chuyến tàu mười lăm giờ bốn mươi với ông Rạng.',
        thu: 'Ông Rạng ngoài ga ghi vô sổ: ngày đó có một hành khách. Cột đó ổng bỏ trống chín năm nay rồi.',
      },
      {
        cau: 'Ông chờ con chút, con đi mượn một tiếng còi.',
        nhan: 'tinh',
        thoai: [
          'Anh Quyền hạ thanh chắn. Chuông báo tàu kêu leng keng, lần đầu tiên sau chín năm. Tay anh run mà mặt thì tỉnh bơ.',
          'Sau nhà kho, Tiến dừng chiếc xe khách, bấm ba hồi còi dài.',
          'Ông Rạng đứng nghiêm, giơ tay chào, lâu bằng một đoàn tàu đi qua.',
          'Ông Rạng: … Còi xe khách hai mươi chín chỗ. Bình hơi sắp hư.',
          'Ông Rạng (cười): Mà vô ga đúng giờ.',
        ],
        lam: [
          ['quy', 'Ông Rạng', 'bạn', 30],
          ['vui', 'Ông Rạng', 46],
          ['quy', 'Anh Quyền', 'bạn', 20],
          ['vui', 'Anh Quyền', 30],
          ['quy', 'Dì Hai', 'bạn', 10],
          ['quy', 'Tiến', 'bạn', 8],
        ],
        ke: 'Bạn mượn tiếng còi xe khách của Tiến để ông Rạng được đón một chuyến tàu.',
        thu: 'Ông Rạng ghi vô sổ: mười lăm giờ bốn mươi, tàu vô ga. Em gái ổng hỏi tàu nào, ổng nói tàu của con.',
      },
      {
        cau: 'Ông ơi, không còn chuyến nào nữa đâu.',
        nhan: 'tin',
        tiep: {
          canh: [
            'Ông Rạng: Tui biết chớ. Công văn đóng ga, chính tay tui ký nhận mà.',
            'Ông Rạng: Mà trưởng ga thì phải là người ra về sau cùng. Tui đứng đây chờ có người tới đổi ca.',
          ],
          chon: [
            {
              cau: 'Vậy ca này con nhận. Ông về ăn cơm đi.',
              nhan: 'hoa',
              thoai: [
                'Ông nhìn đồng hồ, tháo cái còi trên cổ, đặt vô tay bạn.',
                'Ông Rạng (nghiêm): Bàn giao xong. Sân ga sạch, không có hành khách chờ.',
                'Dì Hai đứng ngoài cổng ga, tay còn cầm cái áo vá dở.',
                'Dì Hai (nhỏ): Chín năm nay tui kêu ổng về ăn cơm chiều…',
              ],
              lam: [
                ['quy', 'Ông Rạng', 'bạn', 24],
                ['vui', 'Ông Rạng', 30],
                ['quy', 'Dì Hai', 'bạn', 22],
                ['vui', 'Dì Hai', 32],
                ['do', 'coi'],
              ],
              ke: 'Bạn nhận ca từ tay ông Rạng, để ông được về ăn cơm chiều.',
              thu: 'Ông Rạng chịu về hưu rồi. Chiều ổng ngồi ăn cơm với em gái, còn cái còi thì nói gởi con giữ.',
            },
            {
              cau: 'Con đứng thêm với ông một lúc.',
              nhan: 'im',
              thoai: ['Hai người đứng sau vạch vàng, không nói gì. Nắng đi hết sân ga ông mới cuốn cờ lại.'],
              lam: [
                ['quy', 'Ông Rạng', 'bạn', 16],
                ['vui', 'Ông Rạng', 8],
              ],
              ke: 'Bạn nói thật với ông Rạng, rồi đứng lại với ông tới khi tắt nắng.',
            },
          ],
        },
      },
    ],
  },
  {
    id: 'tam_ve',
    ten: 'Tấm vé trong túi áo cũ',
    ta: 'Cô Mùi giặt áo cho chồng thì thấy. Ngày đi là tuần sau.',
    vung: 'ga',
    gio: [8, 17],
    noi: ['ga', 6.2, 7.4, 0],
    ai: ['Cô Mùi'],
    uu: 6,
    ep: 1,
    dang: { 'Cô Mùi': 'nghi' },
    cam: { 'Cô Mùi': 'thu' },
    canh: [
      'Cô Mùi vắt cái áo sơ mi cũ trên vai, tay cầm một tấm vé tàu. Nước xà bông nhỏ xuống dép mà cô không hay.',
      'Cô Mùi: Vé từ ga huyện đi Huế. Tuần sau đi. Một người.',
      'Cô Mùi (buồn): Hai mươi bốn năm, ổng chưa đi đâu xa hơn ruộng mía. Vậy mà có vé giấu trong túi áo.',
    ],
    hoi: 'Tấm vé ghi rõ: một người lớn, ghế cạnh cửa sổ.',
    chon: [
      {
        cau: 'Cô thử coi túi bên kia chưa?',
        nhan: 'hoa',
        lam: [['quy', 'Cô Mùi', 'bạn', 10]],
        tiep: {
          canh: [
            'Túi bên kia có tấm vé thứ hai. Ghế kế bên. Tên hành khách: Đặng Thị Mùi.',
            'Kẹp chung một miếng giấy, chữ chú Lâm nắn nót: "Nhớ nói với bả trước khi bả giặt áo này."',
            'Cô Mùi (cười): … Trời đất ơi. Ổng dặn ổng mà ổng cũng quên.',
          ],
          chon: [
            {
              cau: 'Cô cất lại đi, để chú tự nói.',
              nhan: 'im',
              thoai: [
                'Cô nhét hai tấm vé vô túi, đem cái áo ra phơi chỗ nắng nhất.',
                'Tối đó chú Lâm gãi đầu suốt bữa cơm. Cô hỏi chú bị chí hả. Chú nói không, rồi nói hết.',
              ],
              lam: [
                ['quy', 'Cô Mùi', 'bạn', 16],
                ['vui', 'Cô Mùi', 36],
                ['quy', 'Chú Lâm', 'bạn', 10],
                ['vui', 'Chú Lâm', 28],
              ],
              ke: 'Bạn giúp cô Mùi tìm ra tấm vé thứ hai, rồi để chú Lâm tự nói.',
              thu: 'Vợ chồng thằng Lâm đi tàu ra Huế ba bữa. Về tới nơi, nó kể chuyện cái ghế cạnh cửa sổ nửa tháng chưa hết.',
            },
            {
              cau: 'Cô ra ruộng hỏi chú đem mấy cái áo.',
              nhan: 'tinh',
              thoai: [
                'Chú Lâm đang vác mía. Thấy hai tấm vé, chú đứng im, bó mía tuột xuống hồi nào không hay.',
                'Chú Lâm (ngượng): Tui… tính bữa nào có gan thì nói.',
                'Cô Mùi: Hai cái áo. Một cái ấm. Ngoài đó mùa này lạnh.',
              ],
              lam: [
                ['quy', 'Cô Mùi', 'bạn', 18],
                ['vui', 'Cô Mùi', 34],
                ['quy', 'Chú Lâm', 'bạn', 16],
                ['vui', 'Chú Lâm', 34],
              ],
              ke: 'Bạn giúp cô Mùi tìm ra tấm vé thứ hai. Cô ra ruộng hỏi chú Lâm đem theo mấy cái áo.',
              thu: 'Vợ chồng thằng Lâm đi tàu ra Huế về rồi. Con Mùi nói ngoài đó lạnh, mà cười hoài, chắc không lạnh mấy.',
            },
          ],
        },
      },
      {
        cau: 'Cô ra ruộng hỏi thẳng chú đi.',
        nhan: 'tin',
        thoai: [
          'Chú Lâm đang bó mía, nghe hỏi thì đỏ tới mang tai.',
          'Chú Lâm (ngượng): Vé của bà nằm túi bên kia. Tui mua hai tấm mà.',
          'Cô Mùi nhìn chú, rồi quay đầu chạy về. Túi bên kia đã nằm trong thau xà bông.',
          'May mà giấy tốt. Hai vợ chồng phơi vé trên dây, kẹp bằng hai cái kẹp áo.',
        ],
        lam: [
          ['quy', 'Cô Mùi', 'bạn', 14],
          ['vui', 'Cô Mùi', 26],
          ['quy', 'Chú Lâm', 'bạn', 10],
          ['vui', 'Chú Lâm', 18],
        ],
        ke: 'Bạn khuyên cô Mùi ra ruộng hỏi thẳng. Chú Lâm đã mua hai tấm vé chứ không phải một.',
        thu: 'Hai vợ chồng thằng Lâm đi Huế bằng hai tấm vé nhăn nheo thơm mùi xà bông. Người soát vé hỏi, nó khai thiệt.',
      },
      {
        cau: 'Giấu vé thì chắc có chuyện rồi cô.',
        nhan: 'lieu',
        thoai: [
          'Cô Mùi không nói gì. Tối đó cô gài cửa buồng, để chú Lâm ngủ ngoài hiên với muỗi.',
          'Khuya, có hai tấm vé ướt mèm nhét qua khe cửa. Hai tấm, không phải một.',
          'Sáng ra mắt ai cũng sưng, một người vì khóc, một người vì muỗi.',
        ],
        lam: [
          ['vui', 'Cô Mùi', -20],
          ['quy', 'Cô Mùi', 'bạn', -6],
          ['vui', 'Chú Lâm', -28],
          ['quy', 'Chú Lâm', 'bạn', -16],
        ],
        ke: 'Bạn đoán bừa về tấm vé, và chú Lâm phải ngủ ngoài hiên một đêm.',
        thu: 'Vợ chồng thằng Lâm đi Huế rồi. Nó nhờ bà nhắn, lần sau con có đoán thì đoán giùm bên vui.',
      },
    ],
  },
];
