// Lan và Minh: quán phở với tiệm sửa xe sát vách, một chỗ để xe, hai người không ai chịu mở lời trước.
import { byName } from '../residents.js';
const dangGian = S => {
  const r = S.p[byName.Lan].rel[byName.Minh];
  return !!r && (r.a < -14 || r.q !== undefined);
};
export default [
  {
    id: 'pho_sang',
    ten: 'Quán phở thiếu người',
    ngay: [1, 4],
    gio: [7, 10],
    noi: 'quan:Lan',
    ai: ['Lan', 'Dì Mận'],
    uu: 9,
    khi: (S, G) => G.done('den_nha'),
    canh: [
      'Khói phở bốc lên trắng cả mặt tiền. Bàn nào cũng có người giơ tay.',
      'Lan: Em ngồi đâu cũng được nghen! Chờ chị chút xíu!',
      'Dì Mận (nhỏ): Con Lan có hai cái tay mà khách bốn chục người. Bữa nay thằng phụ quán xin nghỉ.',
    ],
    chon: [
      {
        cau: 'Để em bưng phụ cho.',
        nhan: 'lam',
        tro: { loai: 'nho', ten: 'Nhớ món của khách', mon: 'pho', dat: 0.6 },
        thang: {
          thoai: [
            'Dì Mận (cười): Coi được! Tay nghề vầy mà ở nhà ngủ uổng.',
            'Lan (cười): Cầm lấy tám chục, đừng có cãi. Tô kia chị múc sẵn cho em rồi đó.',
            'Lan (thở dài): Đông vầy mà cửa cứ bị xe bên tiệm chú Tám tràn qua chắn. Nói hoài không ai nghe.',
          ],
          lam: [
            ['tra', 'Lan', 'bạn', 80],
            ['quy', 'Lan', 'bạn', 18],
            ['quy', 'Dì Mận', 'bạn', 12],
            ['khach', 'Lan', 8],
            ['nho', 'phu_pho'],
            ['nho', 'biet_xe'],
          ],
          ke: 'Bạn bưng phở phụ Lan qua cơn đông khách, không nhầm bàn nào.',
          thu: 'Dì Mận nói con bưng phở còn lanh hơn con Lan hồi mới ra nghề.',
        },
        thua: {
          thoai: [
            'Bàn hai ăn nhầm tô của bàn năm. Bàn năm nói thôi, ăn vậy cũng được.',
            'Lan (cười): Không sao, bữa đầu chị còn đổ nguyên tô lên quần khách.',
            'Lan (thở dài): Tại chỗ này chật nữa. Xe bên tiệm chú Tám cứ tràn qua, khách không có lối đi.',
          ],
          lam: [
            ['quy', 'Lan', 'bạn', 12],
            ['quy', 'Dì Mận', 'bạn', 8],
            ['khach', 'Lan', 3],
            ['nho', 'phu_pho'],
            ['nho', 'biet_xe'],
          ],
          ke: 'Bạn bưng phở phụ Lan, nhầm vài bàn nhưng không ai giận.',
        },
      },
      {
        cau: 'Cho em một tô tái, em ngồi góc này.',
        lam: [
          ['tra', 'bạn', 'Lan', 40],
          ['khach', 'Lan', 1],
          ['quy', 'Lan', 'bạn', 6],
          ['nho', 'an_pho'],
          ['nho', 'biet_xe'],
        ],
        thoai: [
          'Nước lèo ngọt tới đáy tô. Bạn hiểu vì sao người ta chịu đứng chờ.',
          'Bàn bên có người càm ràm: xe bên tiệm chú Tám lại chắn cửa, dắt con vô ăn mà phải bồng qua yên xe.',
        ],
        ke: 'Bạn ăn phở Lan và nghe khách than chuyện xe chắn cửa.',
      },
      {
        cau: 'Đông quá, để bữa khác.',
        thoai: ['Lan (cười): Ừ, mai nghen em!'],
        lam: [['quy', 'Lan', 'bạn', 2]],
        ke: 'Bạn thấy quán phở đông quá nên đi tiếp.',
      },
    ],
  },
  {
    id: 'xe_minh',
    ten: 'Hàng xe trước cửa quán phở',
    ngay: 1,
    gio: [13, 19],
    noi: 'quan:Chú Tám',
    ai: ['Minh'],
    uu: 9,
    ep: 1,
    can: 'biet_xe',
    tu: ['pho_sang'],
    dang: { Minh: 'bua' },
    canh: [
      'Bảy chiếc xe chờ sửa đứng thành hàng, chiếc cuối đã lấn qua thềm quán phở.',
      'Minh: Sửa gì? À, khách bà Sáu. Nghe nói em mới tới.',
      'Minh (gắt): Bên đó lại nói tui chớ gì. Khách đông thì xe nhiều, tui đội lên đầu được hả?',
    ],
    chon: [
      {
        cau: 'Mình kẻ một vạch sơn đi anh. Xe đứng bên này, khách đi bên kia.',
        nhan: 'hoa',
        thoai: [
          'Minh (nghĩ): … Vạch sơn. Mười năm nay sao không ai nghĩ ra ta.',
          'Minh (cười): Có thùng sơn thừa sau nhà. Em cầm đầu dây kia, kéo cho thẳng nghen.',
          'Vạch vàng còn ướt thì Bé Na chạy qua, để lại đúng một dấu dép. Không ai nỡ sơn lại.',
        ],
        lam: [
          ['ngan', 'Lan', 'Minh'],
          ['hai', 'Lan', 'Minh', 16],
          ['quy', 'Minh', 'bạn', 16],
          ['quy', 'Lan', 'bạn', 12],
          ['tieng', 'Lan', 5],
          ['nho', 'vach_son'],
          ['nho', 'lan_minh_hoa'],
        ],
        ke: 'Bạn bày cho Minh kẻ vạch sơn chia chỗ để xe trước quán phở.',
        thu: 'Cái vạch sơn vàng trước quán con Lan còn nguyên dấu dép của Bé Na.',
      },
      {
        cau: 'Chị Lan bực lắm rồi đó. Anh coi dẹp bớt đi.',
        nhan: 'lieu',
        thoai: [
          'Minh (giận): Thì ra em qua đây đòi giùm! Về nói với bả, giỏi thì tự qua mà nói!',
          'Bạn nghe tiếng cờ-lê rớt xuống nền xi măng, mạnh hơn mức cần thiết.',
        ],
        lam: [
          ['quy', 'Minh', 'Lan', -14],
          ['quy', 'Minh', 'bạn', -8],
        ],
        ke: 'Bạn nói thẳng với Minh là Lan đang bực. Minh giận thêm.',
      },
      {
        cau: 'Hồi sáng có người phải bồng con qua yên xe mới vô ăn được.',
        nhan: 'hoa',
        thoai: [
          'Minh im một lúc, tay vẫn lau dầu.',
          'Minh: … Con nít hả. Lỡ ống bô còn nóng thì sao.',
          'Anh đứng dậy dắt chiếc xe cuối qua chỗ khác. Sáu chiếc còn lại thì chưa.',
        ],
        lam: [
          ['quy', 'Minh', 'Lan', 10],
          ['quy', 'Minh', 'bạn', 8],
          ['nho', 'minh_nghi'],
        ],
        ke: 'Bạn kể cho Minh nghe chuyện khách phải bồng con qua yên xe.',
      },
      {
        cau: 'Dạ em chỉ đi ngang thôi.',
        nhan: 'im',
        lam: [],
        ke: 'Bạn thấy hàng xe chắn cửa quán phở mà không nói gì với Minh.',
      },
    ],
  },
  {
    id: 'xe_sau',
    ten: 'Minh ngồi ở cầu ao',
    ngay: [2, 4],
    gio: [16, 21],
    noi: 'cau',
    ai: ['Minh'],
    uu: 11,
    ep: 1,
    tru: 'lan_minh_hoa',
    khi: dangGian,
    dang: { Minh: 'buon' },
    canh: [
      'Minh ngồi cuối cầu ao, thả từng miếng bánh mì xuống nước mà không nhìn cá.',
      'Minh (buồn): Tui biết tui sai chỗ nào rồi. Mà hễ mở miệng là nó ra câu khác.',
      'Minh: Hồi mẹ Lan còn sống, bả cho tui ăn thiếu cả năm trời. Giờ tui đi cãi nhau với con bả vì mấy chiếc xe.',
    ],
    chon: [
      {
        cau: 'Anh viết ra giấy đi. Em đem qua cho.',
        nhan: 'hoa',
        thoai: ['Minh loay hoay với mặt sau tờ hóa đơn. Mất mười phút cho hai dòng.', 'Minh (ngượng): Đừng có đọc à nghen.'],
        lam: [
          ['quy', 'Minh', 'bạn', 14],
          ['nho', 'giay_minh'],
        ],
        ke: 'Bạn nhận đem tờ giấy xin lỗi của Minh qua cho Lan.',
      },
      {
        cau: 'Đi, em đi với anh qua đó liền.',
        nhan: 'lieu',
        thoai: [
          'Hai người đứng trước cửa quán phở. Minh hít một hơi dài như sắp lặn.',
          'Minh (xin lỗi): Lan. Mai tui dẹp xe. Bữa trước… tui nói bậy.',
          'Trong quán, tiếng rửa tô dừng lại.',
          'Bé Na thò đầu ra: "Mẹ con nói chú Minh ăn tô lớn hay tô nhỏ?"',
        ],
        lam: [
          ['hoa', 'Lan', 'Minh'],
          ['hai', 'Lan', 'Minh', 10],
          ['quy', 'Minh', 'bạn', 20],
          ['quy', 'Lan', 'bạn', 14],
          ['nho', 'lan_minh_hoa'],
        ],
        ke: 'Bạn dắt Minh qua xin lỗi Lan ngay trong tối đó.',
        thu: 'Thằng Minh mà biết xin lỗi, bà sống sáu mươi tám năm mới thấy.',
      },
      {
        cau: 'Mai mốt chỉ quên thôi anh.',
        nhan: 'im',
        thoai: ['Minh: Ừ. Chắc vậy.', 'Anh thả miếng bánh cuối cùng. Con cá đớp một cái rồi lặn mất.'],
        lam: [
          ['quy', 'Minh', 'bạn', 4],
          ['vui', 'Minh', -8],
        ],
        ke: 'Bạn nói với Minh là từ từ Lan sẽ quên.',
      },
    ],
  },
  {
    id: 'giay_minh',
    ten: 'Đưa tờ giấy cho Lan',
    ngay: [2, 9],
    gio: [6, 21],
    noi: 'quan:Lan',
    ai: ['Lan'],
    uu: 14,
    ep: 1,
    can: 'giay_minh',
    tru: 'lan_minh_hoa',
    tu: ['xe_sau'],
    canh: [
      'Tờ giấy gập làm tư, còn dính vết dầu nhớt.',
      'Lan đọc. Rồi đọc lại.',
      'Lan: "Xin lỗi. Mai tui kẻ vạch. Phở mẹ Lan nấu tui còn nhớ." … Chữ gì xấu dữ thần.',
    ],
    chon: [
      {
        cau: 'Ảnh viết mười phút mới được hai dòng đó chị.',
        nhan: 'hoa',
        thoai: [
          'Lan bật cười, rồi quay mặt vô nồi nước lèo hơi lâu.',
          'Lan: Khói quá. Em qua nói ảnh, tô lớn để phần đó, nguội ráng chịu.',
        ],
        lam: [
          ['hoa', 'Lan', 'Minh'],
          ['hai', 'Lan', 'Minh', 14],
          ['quy', 'Lan', 'bạn', 14],
          ['quy', 'Minh', 'bạn', 10],
          ['nho', 'lan_minh_hoa'],
        ],
        ke: 'Bạn đưa tờ giấy xin lỗi, Lan để phần Minh một tô phở lớn.',
        thu: 'Con Lan ép tờ giấy của thằng Minh dưới mặt kiếng bàn thu tiền, nói là để coi chữ xấu cho vui.',
      },
      {
        cau: 'Chị muốn trả lời gì không? Em đem về.',
        nhan: 'hoa',
        thoai: [
          'Lan (nghĩ): Nói ảnh… vạch thì kẻ cho thẳng.',
          'Bạn chạy qua chạy lại ba lần. Tới lần thứ tư thì hai người tự đứng nói với nhau.',
        ],
        lam: [
          ['hoa', 'Lan', 'Minh'],
          ['quy', 'Lan', 'bạn', 10],
          ['quy', 'Minh', 'bạn', 12],
          ['nho', 'lan_minh_hoa'],
        ],
        ke: 'Bạn chạy qua chạy lại đưa tin cho Lan và Minh tới khi hai người tự nói chuyện.',
      },
    ],
  },
  {
    id: 'na_ve_tranh',
    ten: 'Bức tranh của Bé Na',
    ngay: [2, 9],
    gio: [16, 19],
    noi: 'giengnuoc',
    ai: ['Bé Na'],
    uu: 5,
    dang: { 'Bé Na': 'doc' },
    canh: [
      'Bé Na nằm sấp trên thềm giếng, tô màu bằng ba cây bút chì cụt.',
      'Bé Na: Em vẽ nhà em. Đây là mẹ, đây là nồi nước lèo, đây là ba.',
      'Chỗ của ba, em chừa trắng, chỉ có một đường viền.',
      'Bé Na (nghĩ): Em không nhớ mặt ba. {AC} vẽ giùm được không?',
    ],
    chon: [
      {
        cau: 'Mình vẽ người em thương nhất vô đó cũng được.',
        nhan: 'tre',
        thoai: [
          'Bé Na nghĩ một hồi, rồi vẽ dì Mận với cái khăn lau bàn.',
          'Bé Na (cười): Dì Mận hay la, mà dì để dành đùi gà cho em.',
        ],
        lam: [
          ['quy', 'Bé Na', 'bạn', 18],
          ['vui', 'Bé Na', 18],
          ['vui', 'Dì Mận', 14],
          ['quy', 'Dì Mận', 'bạn', 8],
        ],
        ke: 'Bạn và Bé Na vẽ dì Mận vào chỗ trống trong bức tranh gia đình.',
        thu: 'Dì Mận dán bức tranh Bé Na vẽ lên tủ chén. Ai tới cũng bị dắt vô coi.',
      },
      {
        cau: 'Để trắng cũng đẹp mà. Chừng nào nhớ thì vẽ.',
        nhan: 'tre',
        thoai: ['Bé Na: Để trắng thì giống ba đi làm xa ha.', 'Em tô thêm một con mèo nằm ngay chỗ trống, "để giữ chỗ".'],
        lam: [
          ['quy', 'Bé Na', 'bạn', 14],
          ['vui', 'Bé Na', 10],
        ],
        ke: 'Bạn nói với Bé Na là chỗ trống trong tranh cứ để đó.',
      },
      {
        cau: 'Hỏi mẹ em coi, chắc mẹ có hình.',
        nhan: 'tin',
        thoai: [
          'Bé Na (nhỏ): Em hỏi rồi. Mẹ nói mẹ bận.',
          'Tối đó, Lan mở cái hộp thiếc cất trên nóc tủ lần đầu tiên sau nhiều năm.',
        ],
        lam: [
          ['quy', 'Bé Na', 'bạn', 10],
          ['quy', 'Lan', 'bạn', 8],
          ['vui', 'Lan', -4],
          ['quy', 'Bé Na', 'Lan', 10],
        ],
        ke: 'Bạn khuyên Bé Na hỏi mẹ về hình của ba.',
      },
    ],
  },
];
