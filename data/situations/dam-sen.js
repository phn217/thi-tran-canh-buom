// Đồng Sen: con trâu của bác Đồng đi lạc qua ruộng chú Quắn.
export default [
  {
    id: 'trau_lac',
    ten: 'Con trâu đi lạc',
    ta: 'Trâu của bác Đồng qua ruộng chú Quắn, lúa ngã một vạt.',
    vung: 'sen',
    gio: [13, 18],
    noi: ['sen', 15.2, -12, 0],
    ai: ['Chú Quắn', 'Bác Đồng', 'Bé Ngó'],
    uu: 6,
    ep: 1,
    vat: 'trau',
    dang: { 'Chú Quắn': 'cai', 'Bác Đồng': 'tay', 'Bé Ngó': 'so' },
    canh: [
      'Con trâu Mun đứng giữa ruộng chú Quắn, nhai rất từ tốn. Sau lưng nó là một vạt lúa nằm rạp.',
      'Chú Quắn (giận): Hai mươi bốn bước! Tui đếm rồi! Lúa đang ngậm sữa mà nó đi như đi chợ!',
      'Bác Đồng (im): Nó hiền lắm. Nó lộn bờ thôi.',
    ],
    hoi: 'Bé Ngó đứng sau lưng ông ngoại, tay giấu một khúc dây. Em nhìn bạn, lắc đầu lia lịa.',
    chon: [
      {
        cau: 'Ngó ơi, sợi dây đó là sao em?',
        nhan: 'tin',
        thoai: [
          'Bé Ngó (khóc): Em tháo ra cho nó đi chơi. Em tưởng nó biết đường về.',
          'Hai ông lớn nhìn nhau, hết biết giận ai.',
          'Chú Quắn: … Mai ra be lại bờ với chú. Chú đo, con dậm.',
          'Bé Ngó (nhỏ): Mun ơi, xin lỗi chú Quắn đi.',
          'Con trâu gật đầu. Chắc là đuổi ruồi, mà ai cũng tính là gật đầu.',
        ],
        lam: [
          ['quy', 'Bé Ngó', 'bạn', 8],
          ['quy', 'Bác Đồng', 'bạn', 12],
          ['quy', 'Chú Quắn', 'bạn', 14],
          ['vui', 'Bé Ngó', 10],
          ['hoa', 'Bác Đồng', 'Chú Quắn'],
        ],
        ke: 'Bạn hỏi ra chuyện Bé Ngó tháo dây cho trâu đi chơi.',
        thu: 'Con Ngó ngoài Đồng Sen với chú Quắn be bờ ruộng thẳng băng. Con trâu đi ngang còn né.',
      },
      {
        cau: 'Để tui đền chú trăm ngàn, bớt giận nghen.',
        nhan: 'hoa',
        thoai: [
          'Chú Quắn cầm tiền, đếm, ngó con trâu, rồi ngó bạn.',
          'Chú Quắn: Trâu của ổng, lúa của tui, mà tiền của {ten}. Nghe kỳ dữ.',
          'Tối đó bác Đồng xách qua nhà chú Quắn một bao lúa. Không ai nói gì, chú Quắn lấy.',
        ],
        lam: [
          ['tien', 'bạn', -100],
          ['quy', 'Chú Quắn', 'bạn', 10],
          ['quy', 'Bác Đồng', 'bạn', 18],
          ['hoa', 'Bác Đồng', 'Chú Quắn'],
        ],
        ke: 'Bạn đền tiền lúa giùm bác Đồng.',
        thu: 'Bác Đồng gởi lên cho bà một bao gạo mới, nói trả nợ con trâu. Bà không hiểu, mà gạo thì thơm.',
      },
      {
        cau: 'Dắt nó ra khỏi ruộng trước đã.',
        nhan: 'lam',
        tro: { loai: 'canh', ten: 'Dắt con trâu Mun', viec: 'Kéo nhẹ', lan: 5, dat: 0.6 },
        thang: {
          thoai: [
            'Mun bước ra đúng những dấu chân cũ của nó, không đụng thêm một bông lúa.',
            'Chú Quắn (nghĩ): Nó đi khéo vậy, tui giận cũng khó.',
            'Bác Đồng (cười): Tui nói nó hiền mà.',
          ],
          lam: [
            ['quy', 'Bác Đồng', 'bạn', 24],
            ['vui', 'Bác Đồng', 22],
            ['quy', 'Chú Quắn', 'bạn', 14],
            ['quy', 'Bé Ngó', 'bạn', 14],
          ],
          ke: 'Bạn dắt con trâu Mun ra khỏi ruộng, không ngã thêm bông lúa nào.',
          thu: 'Bác Đồng nói con trâu Mun còn nhớ con. Nó đứng ngó con đường dừa hoài, mà cũng có thể là ngó cỏ.',
        },
        thua: {
          thoai: [
            'Mun quay đầu. Rồi quay luôn hết một vòng. Vạt lúa ngã thành một hình tròn rất đẹp.',
            'Chú Quắn (khóc): Bốn mươi mốt bước…',
            'Chiều đó có người trên phố xuống chụp hình cái vòng tròn, trả chú Quắn hai trăm ngàn. Chú nín liền.',
          ],
          lam: [
            ['quy', 'Bác Đồng', 'bạn', 12],
            ['quy', 'Chú Quắn', 'bạn', -2],
            ['vui', 'Chú Quắn', -6],
            ['quy', 'Bé Ngó', 'bạn', 18],
            ['vui', 'Bé Ngó', 16],
          ],
          ke: 'Bạn dắt trâu ra ruộng, và nó quay một vòng tròn giữa đám lúa.',
          thu: 'Cái vòng tròn giữa ruộng thằng Quắn lên báo rồi. Báo ghi hiện tượng lạ, không ai dám khai là con trâu.',
        },
      },
    ],
  },
];
