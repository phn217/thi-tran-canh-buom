// Người lớn tuổi: tập dưỡng sinh, ông Cả và bến đò cũ, chữ của ông Nho, ván cờ, sinh nhật ngoại Tư, bánh in.
import { byName } from '../residents.js';
export default [
  {
    id: 'duong_sinh',
    ten: 'Tập dưỡng sinh bên ao',
    ngay: [2, 9],
    gio: [6, 8],
    noi: [2.75, 8.6, 1.2],
    ai: ['Bà Lành', 'Ngoại Tư', 'Bà Phước'],
    uu: 7,
    dang: { 'Bà Lành': 'duc', 'Ngoại Tư': 'duc', 'Bà Phước': 'duc' },
    canh: [
      'Sương còn đọng trên lá sen. Ba bà cụ đứng thành hàng, tay đưa lên, tay hạ xuống, chậm như mây.',
      'Ngoại Tư (vẫy): Vô đây con! Đứng coi hoài lạnh chân đó.',
    ],
    chon: [
      {
        cau: 'Vô hàng tập theo các bà.',
        nhan: 'hoa',
        tro: { loai: 'nhip', ten: 'Dưỡng sinh buổi sáng', bai: 'sang', dat: 0.5 },
        thang: {
          thoai: [
            'Tới động tác cuối, bốn người hạ tay xuống cùng một lúc. Mặt ao không gợn.',
            'Bà Phước (cười): Hai mươi hai tuổi mà xương dẻo dữ. Để tụi già này có người đứng chung.',
          ],
          lam: [
            ['quy', 'Bà Lành', 'bạn', 12],
            ['quy', 'Ngoại Tư', 'bạn', 14],
            ['quy', 'Bà Phước', 'bạn', 12],
            ['vui', 'Ngoại Tư', 8],
          ],
          ke: 'Bạn tập dưỡng sinh với các bà bên ao sen, đều nhịp tới động tác cuối.',
          thu: 'Sáng nào mấy bà cũng chừa một chỗ trong hàng. Bà Phước nói chỗ đó của con.',
        },
        thua: {
          thoai: [
            'Bạn đưa tay trái thì ba bà đưa tay phải. Bạn sửa thì ba bà đã đổi bên.',
            'Bà Lành (cười): Kệ, trật mà vui là khỏe rồi.',
          ],
          lam: [
            ['quy', 'Bà Lành', 'bạn', 10],
            ['quy', 'Ngoại Tư', 'bạn', 10],
            ['quy', 'Bà Phước', 'bạn', 10],
            ['vui', 'Bà Lành', 8],
          ],
          ke: 'Bạn tập dưỡng sinh với các bà, trật nhịp từ đầu tới cuối.',
        },
      },
      {
        cau: 'Dạ con coi thôi.',
        nhan: 'im',
        thoai: ['Ngoại Tư: Ừ, coi trước, mai tập sau.'],
        lam: [['quy', 'Ngoại Tư', 'bạn', 3]],
        ke: 'Bạn đứng coi các bà tập dưỡng sinh.',
      },
    ],
  },
  {
    id: 'ong_ca',
    ten: 'Ông Cả tìm bến đò',
    ngay: [2, 8],
    gio: [6, 11],
    noi: 'ngatu',
    ai: ['Ông Cả'],
    uu: 10,
    ep: 1,
    dang: { 'Ông Cả': 'nghi' },
    canh: [
      'Ông Cả đứng giữa ngã tư, chân mang hai chiếc dép khác nhau, tay xách một cái giỏ trống.',
      'Ông Cả: Con ơi, bến đò đi hướng nào? Trễ chuyến là má thằng nhỏ chờ.',
      'Bến đò bây giờ nằm ngoài sông, qua khỏi mấy dãy phố. Còn chỗ ông đang nhìn là một cái ao sen.',
    ],
    chon: [
      {
        cau: 'Dạ, để con đi với ông.',
        nhan: 'hoa',
        lam: [
          ['quy', 'Ông Cả', 'bạn', 18],
          ['nho', 'ben_do'],
        ],
        ke: 'Bạn dắt ông Cả đi tìm bến đò ngày xưa.',
        tiep: {
          canh: (S, G) => [
            'Hai ông cháu đi thật chậm. Tới mép ao, ông dừng lại, gõ gõ gậy lên bậc đá.',
            'Ông Cả: Chỗ này nè. Hồi đó nước lên tới đây. Đò ngang, một đồng một lượt.',
            ...(G.flags.ngoai
              ? [
                  'Ông Cả (nghĩ): Có con nhỏ bán bánh da lợn, bữa nào cũng đi chuyến đầu. Tóc dài, hay cười. Nó thiếu tiền đò tui hoài.',
                  'Ông nói một cái tên. Đó là tên ngoại của bạn.',
                ]
              : [
                  'Ông Cả (cười): Tui gặp bả ở đây. Bả đi đò mà quên đem tiền. Tui cho thiếu, thiếu tới giờ là năm mươi sáu năm.',
                  'Bả là bà Thơm.',
                ]),
          ],
          chon: [
            {
              cau: 'Kể nữa đi ông.',
              lam: [
                ['quy', 'Ông Cả', 'bạn', 12],
                ['vui', 'Ông Cả', 26],
                ['quy', 'Dũng', 'bạn', 10],
                ['quy', 'Bà Thơm', 'bạn', 14],
              ],
              thoai: (S, G) => [
                ...(G.flags.ngoai
                  ? [
                      'Ông Cả: Bữa cuối nó đi, nó trả đủ tiền đò. Trả luôn mấy lần thiếu. Tui đâu có đòi.',
                      'Bạn ngồi xuống bậc đá, chỗ ngoại từng bước lên đò.',
                    ]
                  : ['Ông kể tới khi nắng lên đỉnh đầu. Có vài đoạn ông kể hai lần, lần nào cũng khác, lần nào cũng hay.']),
                'Dũng chạy tới, thở không ra hơi, tay cầm chiếc dép còn lại.',
                'Dũng: Trời ơi, cảm ơn em… Cả nhà tìm từ năm giờ.',
              ],
              ke: 'Bạn ngồi nghe ông Cả kể chuyện bến đò cũ cho tới khi Dũng tới đón.',
              thu: 'Ông Cả hỏi thăm con hoài, mà cứ kêu tên ngoại con. Thôi kệ, ổng vui.',
            },
          ],
        },
      },
      {
        cau: 'Ông ơi, bến đò dời ra sông lâu rồi. Con đưa ông về.',
        nhan: 'tin',
        thoai: [
          'Ông Cả nhìn quanh. Mắt ông từ từ nhận ra cái chợ, cột cờ, dây điện.',
          'Ông Cả (buồn): … Ờ. Lấp lâu rồi ha.',
          'Ông đi về rất nhanh, không nói thêm câu nào.',
        ],
        lam: [
          ['quy', 'Dũng', 'bạn', 14],
          ['quy', 'Nhàn', 'bạn', 12],
          ['vui', 'Ông Cả', -18],
        ],
        ke: 'Bạn đưa ông Cả về nhà và nhắc ông là bến đò cũ đã lấp.',
      },
      {
        cau: 'Chạy đi kêu người nhà ông.',
        nhan: 'lam',
        thoai: [
          'Khi bạn quay lại với Dũng, ông không còn ở ngã tư.',
          'Tìm nửa tiếng mới thấy ông ngồi bên ao, chân thả xuống nước, đang nói chuyện với Bống về cá.',
        ],
        lam: [
          ['quy', 'Dũng', 'bạn', 10],
          ['vui', 'Dũng', -8],
        ],
        ke: 'Bạn chạy đi gọi Dũng khi ông Cả đi lạc.',
      },
    ],
  },
  {
    id: 'ong_nho',
    ten: 'Ông Nho cho chữ',
    ngay: [1, 8],
    gio: [8, 18],
    noi: 'dinh',
    ai: ['Ông Nho'],
    uu: 6,
    ep: 1,
    khi: (S, G) => G.done('den_nha'),
    dang: { 'Ông Nho': 'doc' },
    canh: [
      'Ông Nho ngồi trên chiếu, mực mài sẵn, giấy đỏ trải thẳng. Không có bảng giá nào.',
      'Ông Nho: Chữ thì cho, không bán. Mà người xin phải nói được vì sao xin chữ đó.',
    ],
    hoi: 'Bạn xin chữ gì?',
    chon: [
      {
        cau: 'Chữ An. Con muốn ngủ được một giấc ngon.',
        nhan: 'tin',
        thoai: [
          'Ông viết một nét, dừng, rồi viết nốt.',
          'Ông Nho: Chữ An là người phụ nữ ngồi dưới mái nhà. Con có mái nhà rồi, còn ngồi xuống thì con phải tự ngồi.',
        ],
        lam: [
          ['quy', 'Ông Nho', 'bạn', 16],
          ['do', 'chu_an'],
          ['nho', 'chu', 'An'],
        ],
        ke: 'Ông Nho cho bạn chữ An.',
        thu: 'Chữ An ông Nho cho con, bà dán trên đầu giường gác. Ai ở trọ cũng ngủ thẳng cẳng.',
      },
      {
        cau: 'Chữ Đi. Con sợ mình đứng lại lâu quá.',
        nhan: 'lieu',
        thoai: ['Ông Nho (nghĩ): Chưa có ai xin chữ này.', 'Nét cuối ông kéo dài ra khỏi mép giấy, qua luôn mặt chiếu.'],
        lam: [
          ['quy', 'Ông Nho', 'bạn', 18],
          ['do', 'chu_di'],
          ['nho', 'chu', 'Đi'],
        ],
        ke: 'Ông Nho cho bạn chữ Đi, nét cuối kéo dài qua khỏi mép giấy.',
        thu: 'Chữ Đi của con, nét cuối còn dính trên chiếu ông Nho. Ổng không chịu giặt.',
      },
      {
        cau: 'Chữ Thương. Con chưa biết nói câu đó.',
        nhan: 'tinh',
        thoai: [
          'Ông Nho cười, lần đầu tiên trong buổi sáng.',
          'Ông Nho: Chữ này ông viết cho bà nhà ông bốn mươi năm. Bả nói xấu. Mà bả giữ hết.',
        ],
        lam: [
          ['quy', 'Ông Nho', 'bạn', 20],
          ['vui', 'Ông Nho', 12],
          ['do', 'chu_thuong'],
          ['nho', 'chu', 'Thương'],
        ],
        ke: 'Ông Nho cho bạn chữ Thương.',
        thu: 'Chữ Thương con đem đi rồi, nhớ xài nghen con, đừng cất.',
      },
      {
        cau: 'Con không xin chữ. Ông dạy con cầm bút được không?',
        nhan: 'lam',
        tro: { loai: 'canh', ten: 'Nét chữ đầu tiên', viec: 'Nhấc bút', lan: 5, dat: 0.55 },
        thang: {
          thoai: ['Nét ngang run ở giữa, mà thẳng ở cuối.', 'Ông Nho (mừng): Hai mươi năm nay ông chờ một người hỏi câu đó.'],
          lam: [
            ['quy', 'Ông Nho', 'bạn', 28],
            ['vui', 'Ông Nho', 26],
            ['quy', 'Mai', 'bạn', 10],
            ['nho', 'hoc_chu'],
          ],
          ke: 'Bạn học ông Nho viết nét chữ đầu tiên.',
          thu: 'Nét ngang con viết, ông Nho đóng khung. Ổng nói đó là học trò đầu tiên của ổng.',
        },
        thua: {
          thoai: ['Mực đổ lên áo bạn, lên chiếu, và lên râu ông Nho.', 'Ông Nho (cười): Hồi đó thầy ông cũng bị ông làm y vậy.'],
          lam: [
            ['quy', 'Ông Nho', 'bạn', 22],
            ['vui', 'Ông Nho', 18],
            ['nho', 'hoc_chu'],
          ],
          ke: 'Bạn học viết chữ với ông Nho, mực dính tới râu ông.',
        },
      },
    ],
  },
  {
    id: 'co_tuong',
    ten: 'Ván cờ dưới gốc đa',
    ngay: [1, 8],
    gio: [9, 18],
    noi: 'cayda',
    ai: ['Dượng Hải', 'Ông Khôi'],
    uu: 5,
    ep: 1,
    khi: (S, G) => G.done('loa') || G.stay > 1,
    dang: { 'Dượng Hải': 'nghi', 'Ông Khôi': 'khoanh' },
    canh: [
      'Ván thứ bốn trăm mười hai. Tỉ số, theo Dượng Hải, là "sát nút".',
      'Ông Khôi: Bốn trăm mười một không. Đi đi ông.',
      'Dượng Hải (nhỏ): Con ơi… con ngó giùm dượng. Đi xe, đi pháo, hay đi mã?',
      'Tướng của ông Khôi nằm ở góc, sát bên là con sĩ. Con mã của dượng cách đó đúng hai bước nhảy.',
    ],
    chon: [
      {
        cau: 'Mã, dượng ơi. Mã.',
        nhan: 'lieu',
        thoai: [
          'Dượng Hải đặt mã xuống. Ông Khôi định nói gì đó, rồi ngậm miệng lại.',
          'Một phút. Hai phút. Ông Khôi tháo mắt kính ra lau.',
          'Dượng Hải (mừng): BÀ BA ƠI! BỐN TRĂM MƯỜI MỘT MỘT!',
        ],
        lam: [
          ['quy', 'Dượng Hải', 'bạn', 26],
          ['vui', 'Dượng Hải', 36],
          ['quy', 'Ông Khôi', 'bạn', 4],
          ['quy', 'Cô Ba', 'bạn', 6],
          ['nho', 'thang_co'],
        ],
        ke: 'Bạn chỉ Dượng Hải nước mã, và ông thắng ông Khôi lần đầu tiên.',
        thu: 'Dượng Hải đóng khung con mã, treo cạnh hình cưới. Cô Ba chưa nói chuyện lại với ổng.',
      },
      {
        cau: 'Xe, quét thẳng xuống.',
        thoai: [
          'Ông Khôi ăn con xe, ăn luôn miếng bánh in của Dượng Hải.',
          'Dượng Hải (thở dài): Bốn trăm mười hai không. Thôi, sát nút.',
        ],
        lam: [
          ['quy', 'Dượng Hải', 'bạn', 8],
          ['vui', 'Ông Khôi', 8],
        ],
        ke: 'Bạn mách nước xe cho Dượng Hải. Ông thua ván thứ bốn trăm mười hai.',
      },
      {
        cau: 'Coi cờ không nói. Con chỉ coi thôi.',
        nhan: 'im',
        thoai: ['Ông Khôi (cười): Biết luật đó. Hiếm.', 'Dượng Hải nhìn bạn như nhìn một người vừa bỏ mình lại giữa biển.'],
        lam: [
          ['quy', 'Ông Khôi', 'bạn', 14],
          ['quy', 'Dượng Hải', 'bạn', -4],
        ],
        ke: 'Bạn coi cờ mà không mách nước.',
      },
    ],
  },
  {
    id: 'ngoai_tu',
    ten: 'Ngoại Tư ngồi trước cửa',
    ngay: [2, 4],
    gio: [9, 15],
    noi: 'nha:Ngoại Tư',
    ai: ['Ngoại Tư'],
    uu: 9,
    ep: 1,
    dang: { 'Ngoại Tư': 'tay' },
    canh: [
      'Ngoại Tư ngồi trước cửa, trên đùi là cuốn sổ ghi sinh nhật của tất cả con nít trong thị trấn.',
      'Ngoại Tư: Bữa nay mười bảy. Mai là thằng Nghĩa, mốt là con Bống…',
      'Ngón tay bà lướt qua một dòng rồi đi tiếp. Dòng đó ghi "Tư", ngày hôm nay.',
      'Bạn (nghĩ): Bà nhớ sinh nhật của cả thị trấn. Có ai nhớ của bà không?',
    ],
    chon: [
      {
        cau: 'Đi rủ tụi nhỏ làm sinh nhật cho ngoại.',
        nhan: 'tre',
        thoai: [
          'Bạn đứng dậy, làm bộ tỉnh. Bà không hỏi gì.',
          'Bống: Bà Tư có sinh nhật hả? Em tưởng bà đẻ ra là bà rồi.',
          'Trong nửa tiếng, tin chạy khắp trường. Tối nay, bảy giờ, trước tiệm bánh mì.',
        ],
        lam: [
          ['quy', 'Bống', 'bạn', 10],
          ['quy', 'Nghĩa', 'bạn', 10],
          ['quy', 'Phúc', 'bạn', 10],
          ['nho', 'tiec_ngoai'],
        ],
        ke: 'Bạn rủ tụi nhỏ làm sinh nhật bất ngờ cho ngoại Tư.',
      },
      {
        cau: 'Chúc mừng sinh nhật ngoại.',
        nhan: 'tin',
        thoai: [
          'Bà ngẩng lên. Cuốn sổ trượt khỏi đùi.',
          'Ngoại Tư (cười): Mèn ơi. Bảy mươi hai. Con là người đầu tiên bữa nay đó.',
          'Bà vô nhà, đem ra một cái bánh bò, bẻ đôi. "Nửa này của con."',
        ],
        lam: [
          ['quy', 'Ngoại Tư', 'bạn', 24],
          ['vui', 'Ngoại Tư', 22],
        ],
        ke: 'Bạn chúc mừng sinh nhật ngoại Tư, người đầu tiên trong ngày.',
        thu: 'Bà Tư ghi tên con vô cuốn sổ rồi. Con không nói ngày sinh, bả để trống, chờ.',
      },
      {
        cau: 'Nhắc Phúc hôm nay là ngày gì.',
        nhan: 'tin',
        thoai: [
          'Phúc buông khay bánh. Mặt trắng hơn bột.',
          'Phúc (buồn): Bà nuôi anh từ năm ba tuổi. Mà anh quên.',
          'Chiều đó tiệm bánh mì có một ổ bánh hình số bảy và số hai. Số hai hơi cháy.',
        ],
        lam: [
          ['quy', 'Phúc', 'bạn', 14],
          ['hai', 'Phúc', 'Ngoại Tư', 14],
          ['vui', 'Ngoại Tư', 18],
        ],
        ke: 'Bạn nhắc Phúc nhớ sinh nhật ngoại Tư.',
      },
    ],
  },
  {
    id: 'tiec_ngoai',
    ten: 'Sinh nhật ngoại Tư',
    ngay: [2, 4],
    gio: [19, 22],
    noi: 'nha:Ngoại Tư',
    ai: ['Ngoại Tư', 'Phúc', 'Bống', 'Nghĩa'],
    uu: 14,
    ep: 1,
    can: 'tiec_ngoai',
    tu: ['ngoai_tu'],
    dang: { Bống: 'vui', Nghĩa: 'vui', Phúc: 'mang' },
    khi: (S, G) => G.day === G.log.find(l => l.s === 'ngoai_tu')?.day,
    canh: [
      'Bảy giờ tối. Đèn đường vừa bật, hai chục đứa nhỏ ùa ra từ sau gốc cây, mỗi đứa cầm một cây đèn cầy.',
      'Tụi nhỏ: CHÚC MỪNG SINH NHẬT NGOẠI!',
      'Ngoại Tư (khóc): Trời đất… Đứa nào bày ra vậy nè.',
      'Hai chục ngón tay chỉ về phía bạn.',
    ],
    chon: [
      {
        cau: 'Bắt nhịp cho cả xóm hát.',
        nhan: 'tre',
        tro: { loai: 'nhip', ten: 'Mừng sinh nhật ngoại Tư', bai: 'vui', dat: 0.45 },
        thang: {
          thoai: [
            'Cửa sổ quanh ngã tư mở ra từng cái một. Tới câu cuối, cả con phố hát.',
            'Ngoại Tư lật cuốn sổ, xóa số bảy mươi hai, viết lại: "bảy mươi hai, vui nhất".',
          ],
          lam: [
            ['quy', 'Ngoại Tư', 'bạn', 26],
            ['vui', 'Ngoại Tư', 40],
            ['quy', 'Phúc', 'bạn', 12],
            ['quy', 'Bống', 'bạn', 12],
            ['quy', 'Nghĩa', 'bạn', 12],
            ['hai', 'Phúc', 'Ngoại Tư', 14],
            ['quy', 'Hạnh', 'bạn', 6],
            ['quen', 'tiec_ngoai'],
          ],
          ke: 'Bạn bắt nhịp, cả con phố hát mừng sinh nhật ngoại Tư.',
          thu: 'Bà Tư nói bảy mươi hai năm mới có một cái sinh nhật mà cả phố mở cửa sổ.',
        },
        thua: {
          thoai: [
            'Mỗi đứa hát một nhịp, đứa cuối cùng hát xong sau mọi người đúng nửa phút.',
            'Không ai thấy phiền. Ngoại Tư bắt hát lại lần nữa.',
          ],
          lam: [
            ['quy', 'Ngoại Tư', 'bạn', 22],
            ['vui', 'Ngoại Tư', 34],
            ['quy', 'Bống', 'bạn', 10],
            ['quy', 'Nghĩa', 'bạn', 10],
            ['quen', 'tiec_ngoai'],
          ],
          ke: 'Tụi nhỏ hát mừng sinh nhật ngoại Tư, trật nhịp hai lần.',
        },
      },
      {
        cau: 'Đẩy Phúc lên trước. Ổ bánh là của ảnh.',
        nhan: 'hoa',
        thoai: [
          'Phúc (ngượng): Con… con nướng ba lần mới được, ngoại.',
          'Bà bẻ miếng đầu tiên, đút cho Phúc, như hồi anh ba tuổi.',
        ],
        lam: [
          ['hai', 'Phúc', 'Ngoại Tư', 22],
          ['vui', 'Ngoại Tư', 34],
          ['vui', 'Phúc', 20],
          ['quy', 'Phúc', 'bạn', 16],
          ['quy', 'Ngoại Tư', 'bạn', 16],
          ['quen', 'tiec_ngoai'],
        ],
        ke: 'Trong sinh nhật ngoại Tư, bạn nhường Phúc bưng bánh lên trước.',
      },
    ],
  },
  {
    id: 'banh_in',
    ten: 'Khuôn bánh in của bà Thơm',
    ngay: [3, 9],
    gio: [13, 18],
    noi: 'nha:Bà Thơm',
    ai: ['Bà Thơm'],
    uu: 5,
    ep: 1,
    dang: { 'Bà Thơm': 'ban' },
    canh: [
      'Bà Thơm úp khuôn gỗ xuống mâm, gõ một cái. Cái bánh rơi ra, in hình con cá chép.',
      'Bà Thơm: Khuôn này của má bà. Năm nay bà bảy lăm. Dạy ai cũng nói bận.',
      'Bà Thơm: Tay bà run rồi. Gõ mạnh thì bể, gõ nhẹ thì dính.',
    ],
    chon: [
      {
        cau: 'Bà chỉ con đi. Gõ sao cho vừa?',
        nhan: 'lam',
        tro: { loai: 'canh', ten: 'Gõ khuôn bánh in', viec: 'Gõ', lan: 5, dat: 0.55 },
        thang: {
          thoai: [
            'Con cá thứ năm rơi ra nguyên vẹn, đủ cả râu.',
            'Bà Thơm (mừng): Được rồi! Bà mà có mệnh hệ gì thì khuôn này có người cầm.',
            'Bà gói cho bạn mười cái, cột bằng dây chuối.',
          ],
          lam: [
            ['quy', 'Bà Thơm', 'bạn', 24],
            ['vui', 'Bà Thơm', 26],
            ['quy', 'Nhàn', 'bạn', 8],
            ['do', 'banh', 3],
            ['nho', 'biet_banh'],
          ],
          ke: 'Bạn học được cách gõ khuôn bánh in của bà Thơm.',
          thu: 'Bà Thơm khoe khắp chợ là bả có học trò. Khuôn bánh in, bả nói để phần con.',
        },
        thua: {
          thoai: [
            'Bốn con cá không đầu, một con cá không đuôi. Bé Thỏ ăn hết, khen ngon.',
            'Bà Thơm: Từ từ con. Bà bể ba năm mới được một mâm.',
          ],
          lam: [
            ['quy', 'Bà Thơm', 'bạn', 16],
            ['vui', 'Bà Thơm', 16],
            ['quy', 'Bé Thỏ', 'bạn', 8],
            ['do', 'banh', 1],
          ],
          ke: 'Bạn gõ bể gần hết mâm bánh in của bà Thơm.',
        },
      },
      {
        cau: 'Để con quay lại cách bà làm, mai mốt còn coi.',
        nhan: 'tin',
        thoai: [
          'Bà Thơm chỉnh lại tóc, ngồi thẳng lưng.',
          'Bà Thơm (nghiêm): Quay đi. Quay cái tay thôi, đừng quay cái mặt.',
          'Mười hai phút, không cắt. Ngân xin về đăng, bà nói để bà chết rồi hãy đăng.',
        ],
        lam: [
          ['quy', 'Bà Thơm', 'bạn', 18],
          ['vui', 'Bà Thơm', 14],
          ['quy', 'Ngân', 'bạn', 4],
        ],
        ke: 'Bạn quay lại cách bà Thơm làm bánh in.',
      },
    ],
  },
];
