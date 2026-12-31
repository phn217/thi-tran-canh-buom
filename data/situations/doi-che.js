// Đồi Chè: mẻ chè chị Lụa lỡ tay làm cháy.
export default [
  {
    id: 'me_che',
    ten: 'Mẻ chè cháy',
    ta: 'Chị Lụa lỡ tay. Bà Ấm chưa biết, mà khách sắp tới lấy hàng.',
    vung: 'che',
    gio: [7, 15],
    noi: ['che', -3.2, 2.5, 3.14],
    ai: ['Chị Lụa'],
    uu: 6,
    ep: 1,
    vat: 'nong',
    dang: { 'Chị Lụa': 'so' },
    canh: [
      'Khói bay ra từ xưởng chè, khét mà thơm thơm. Chị Lụa quạt lấy quạt để bằng cái nón lá.',
      'Chị Lụa (sợ): Chị lo nhìn mây. Ngó lại thì mười hai ký chè đen thui.',
      'Chị Lụa: Bà Ấm qua đồi bên kia, trưa về. Ba giờ khách tới lấy hàng. Em cứu chị với.',
    ],
    chon: [
      {
        cau: 'Đừng đổ. Sao lại bằng lửa nhỏ coi sao.',
        nhan: 'lieu',
        tro: { loai: 'canh', ten: 'Sao lại mẻ chè', viec: 'Đảo chè', lan: 6, dat: 0.5 },
        thang: {
          thoai: [
            'Nước ra màu hổ phách, có mùi khói bếp lúc xế chiều.',
            'Bà Ấm về tới cửa, ngửi, không nói gì. Bà uống một ngụm, rồi uống hết chén.',
            'Bà Ấm: Mẻ này tên gì?',
            'Chị Lụa (sợ): Dạ… chè cháy.',
            'Bà Ấm (cười): Chè Lụa. Ghi lên thùng đi. Tính giá gấp rưỡi.',
          ],
          lam: [
            ['quy', 'Chị Lụa', 'bạn', 30],
            ['vui', 'Chị Lụa', 44],
            ['quy', 'Bà Ấm', 'bạn', 18],
            ['vui', 'Bà Ấm', 20],
            ['do', 'chelua'],
          ],
          ke: 'Bạn sao lại mẻ chè cháy với chị Lụa. Nó thành một thứ chè mới, mang tên chị.',
          thu: 'Trên đồi giờ bán chè Lụa, mắc gấp rưỡi. Bà uống thử, nghe mùi như hồi nhà mình cháy bếp, mà ngon.',
        },
        thua: {
          thoai: [
            'Nước ra đen như nước mắm. Bạn nuốt được, mà mắt thì không giấu được.',
            'Bà Ấm về tới cửa, ngửi, rồi tự rót cho mình một chén.',
            'Bà Ấm: Dở. Lần sau nhớ tắt lửa trước, nhìn mây sau.',
            'Khách nhận hàng trễ một ngày, được tặng thêm nửa ký.',
          ],
          lam: [
            ['quy', 'Chị Lụa', 'bạn', 16],
            ['vui', 'Chị Lụa', -6],
            ['quy', 'Bà Ấm', 'bạn', 8],
          ],
          ke: 'Bạn với chị Lụa sao lại mẻ chè cháy, và uống không nổi.',
        },
      },
      {
        cau: 'Nói thiệt với bà Ấm, trước khi bà ngửi ra.',
        nhan: 'tin',
        thoai: [
          'Chị Lụa nói một hơi, mắt nhìn xuống đất.',
          'Bà Ấm: Má tui cháy mẻ đầu năm hai mươi. Tui cháy năm hai mươi ba. Con Lụa hai mươi bảy, vậy là trễ.',
          'Bà Ấm (cười): Cháy một mẻ mới kể là vô nghề. Xúc đổ gốc cây đi, mai làm lại.',
        ],
        lam: [
          ['quy', 'Chị Lụa', 'bạn', 18],
          ['vui', 'Chị Lụa', 22],
          ['quy', 'Bà Ấm', 'bạn', 18],
          ['vui', 'Bà Ấm', 18],
        ],
        ke: 'Bạn khuyên chị Lụa nói thật với bà Ấm về mẻ chè cháy.',
        thu: 'Bà Ấm trên đồi nói nghề sao chè có người nối rồi. Bả nói tỉnh bơ, mà tay rót trà đổ ra ngoài.',
      },
      {
        cau: 'Nói là tại em vô phá lò.',
        nhan: 'tinh',
        thoai: [
          'Bà Ấm nghe xong, gật gù.',
          'Bà Ấm: Ai đứng lò thì tay có mùi. Hai đứa chìa tay ra coi.',
          'Tay bạn không có mùi gì. Chị Lụa giấu tay ra sau lưng.',
          'Bà Ấm (nghiêm): Nói dối giùm người khác thì tội nhẹ hơn. Phạt hai đứa bưng nước tưới hết luống này.',
        ],
        lam: [
          ['quy', 'Chị Lụa', 'bạn', 24],
          ['vui', 'Chị Lụa', 10],
          ['quy', 'Bà Ấm', 'bạn', 8],
        ],
        ke: 'Bạn nhận lỗi giùm chị Lụa, và hai người cùng bị phạt bưng nước tưới chè.',
        thu: 'Con Lụa trên đồi kể có người nhận tội giùm nó. Kể xong nó cười, mà mắt đỏ.',
      },
    ],
  },
];
