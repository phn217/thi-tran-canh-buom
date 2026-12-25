// Ngày cưới của Hạnh và Tuấn: cưới, hoãn, dọn rạp, hoặc xấp thiệp không gửi nữa.
import { byName } from '../residents.js';
import { missing } from '../../src/sim/acts.js';
/* Đám cưới của Hạnh còn đang chờ ngày */
const cho = S => S.wed.find(w => [w.a, w.b].includes(byName['Hạnh']));
export default [
  {
    id: 'dam_cuoi',
    ten: 'Đám cưới',
    gio: [7, 13],
    noi: [-1.15, 3.2, 0],
    ai: ['Hạnh', 'Tuấn', 'Bà Lành', 'Bà Sáu'],
    uu: 20,
    ep: 1,
    khi: S => !!S.tent && [S.tent.a, S.tent.b].includes(byName['Hạnh']),
    dang: { Hạnh: 'noi', Tuấn: 'noi', 'Bà Lành': 'vui', 'Bà Sáu': 'vay' },
    canh: [
      'Rạp hồng dựng giữa đường. Ai cũng mặc cái áo đẹp nhất mà mình có, kể cả mấy con chó.',
      'Bà Lành (khóc): Bác không có khóc. Khói bếp thôi.',
      'Tuấn (ngượng): Cà vạt này thắt sao em? Anh lái được mười tám bánh mà thua cái này.',
      'Hạnh (cười): {ten}, đứng gần đây với chị. Nhà gái thiếu một người.',
    ],
    hoi: 'Bà Sáu dúi việc vô tay bạn.',
    chon: [
      {
        cau: 'Bưng mâm quả với nhà gái.',
        nhan: 'lam',
        tro: { loai: 'canh', ten: 'Bưng mâm quả qua hàng ghế', viec: 'Giữ thăng bằng', lan: 5, dat: 0.5 },
        thang: {
          thoai: [
            'Mâm quả qua hết mười lăm bàn, không rớt trái nào.',
            'Hạnh nắm tay bạn thật chặt, một giây, rồi buông ra để nắm tay Tuấn.',
          ],
          lam: [
            ['quy', 'Hạnh', 'bạn', 20],
            ['quy', 'Tuấn', 'bạn', 14],
            ['quy', 'Bà Lành', 'bạn', 10],
            ['vui', 'Hạnh', 10],
          ],
          ke: 'Bạn bưng mâm quả trong đám cưới của Hạnh và Tuấn.',
        },
        thua: {
          thoai: [
            'Một trái cam lăn xuống, chạy thẳng ra ao. Bin nhào theo, ướt từ đầu tới chân.',
            'Cả rạp cười. Sau này ai coi lại hình cũng hỏi thằng nhỏ ướt nhẹp là con ai.',
          ],
          lam: [
            ['quy', 'Hạnh', 'bạn', 16],
            ['quy', 'Bin', 'bạn', 12],
            ['vui', 'Hạnh', 14],
          ],
          ke: 'Bạn bưng mâm quả, một trái cam lăn xuống ao và cả rạp cười.',
        },
      },
      {
        cau: 'Chụp hình cho cô dâu chú rể.',
        nhan: 'tinh',
        thoai: [
          'Tấm nào Tuấn cũng nhắm mắt. Tấm duy nhất anh mở mắt là tấm anh đang nhìn Hạnh.',
          'Bà Sáu: Tấm này rửa lớn cho bà. Treo giữa nhà.',
        ],
        lam: [
          ['quy', 'Hạnh', 'bạn', 18],
          ['quy', 'Tuấn', 'bạn', 16],
          ['quy', 'Bà Sáu', 'bạn', 10],
        ],
        ke: 'Bạn chụp hình cưới cho Hạnh và Tuấn.',
        thu: 'Tấm hình con chụp, bà treo giữa nhà. Khách tới ai cũng hỏi, bà kể hoài không mệt.',
      },
      {
        cau: 'Lên hát tặng một bài.',
        nhan: 'lieu',
        tro: { loai: 'nhip', ten: 'Hát tặng cô dâu chú rể', bai: 'cuoi', dat: 0.5 },
        thang: {
          thoai: ['Tới điệp khúc thì cả rạp hát theo. Ông Khôi hát trật nhịp mà to nhất.'],
          lam: [
            ['quy', 'Hạnh', 'bạn', 18],
            ['quy', 'Tuấn', 'bạn', 18],
            ['quy', 'Ông Khôi', 'bạn', 8],
            ['vui', 'Hạnh', 14],
            ['vui', 'Tuấn', 14],
          ],
          ke: 'Bạn hát tặng Hạnh và Tuấn, cả rạp hát theo.',
        },
        thua: {
          thoai: [
            'Bạn hát trật tông từ câu đầu. Kiều đứng dậy cầm micrô thứ hai, dắt bạn về đúng đường.',
            'Kiều (cười): Hát dở mà gan. Tui thích.',
          ],
          lam: [
            ['quy', 'Kiều', 'bạn', 16],
            ['quy', 'Hạnh', 'bạn', 16],
            ['vui', 'Hạnh', 10],
          ],
          ke: 'Bạn hát trật tông trong đám cưới, Kiều lên hát đỡ.',
        },
      },
    ],
  },
  {
    id: 'hoan_cuoi',
    ten: 'Buổi sáng không có rạp',
    gio: [7, 13],
    noi: 'cau',
    ai: ['Hạnh'],
    uu: 18,
    ep: 1,
    dang: { Hạnh: 'buon' },
    khi: (S, G) => G.stay > 4 && cho(S)?.day > S.day && !G.flags.lui_cuoi,
    canh: S => [
      'Hôm nay đáng lẽ có rạp hồng giữa đường. Chỉ có Hạnh ngồi ở cầu ao, chân trần.',
      missing(S) > 0
        ? 'Hạnh (buồn): Tụi chị lùi lại rồi. Còn thiếu {thieu}.'
        : 'Hạnh: Tụi chị lùi lại rồi. Tiền thì đủ, mà ngày thì chưa tới.',
      'Hạnh: Hồi sáng chị vẫn dậy lúc bốn giờ. Chải tóc xong mới nhớ là không phải hôm nay.',
    ],
    chon: [
      {
        cau: 'Ngồi xuống kế bên, không nói gì.',
        nhan: 'hoa',
        thoai: ['Hai người ngồi tới khi nắng lên tới bậc thứ ba.', 'Hạnh: Cảm ơn em. Ai cũng khuyên chị. Có mình em chịu ngồi.'],
        lam: [
          ['quy', 'Hạnh', 'bạn', 20],
          ['vui', 'Hạnh', 18],
          ['nho', 'lui_cuoi'],
        ],
        ke: 'Bạn ngồi với Hạnh vào buổi sáng đáng lẽ là đám cưới.',
        thu: 'Bữa đám cưới lùi lại, con Hạnh nói may có con ngồi với nó ở cầu ao.',
      },
      {
        cau: 'Còn {con} ngày nữa. Mình tính lại từ đầu, em phụ chị.',
        nhan: 'lam',
        thoai: ['Hạnh lau mắt, lấy trong túi ra cuốn sổ.', 'Hạnh (cười): Rồi. Dòng đầu tiên: thôi khỏi thuê cổng hoa.'],
        lam: [
          ['quy', 'Hạnh', 'bạn', 16],
          ['vui', 'Hạnh', 14],
          ['tien', 'Hạnh', 700],
          ['nho', 'lui_cuoi'],
        ],
        ke: 'Bạn cùng Hạnh tính lại từng khoản cho đám cưới.',
      },
    ],
  },
  {
    id: 'don_rap',
    ten: 'Dọn rạp',
    gio: [14, 19],
    noi: [-1.15, 3.2, 0],
    ai: ['Bà Lành', 'Dì Năm'],
    uu: 12,
    ep: 1,
    khi: S => !!S.tent && [S.tent.a, S.tent.b].includes(byName['Hạnh']),
    dang: { 'Bà Lành': 'mang', 'Dì Năm': 'quet' },
    canh: [
      'Khách về gần hết. Còn lại ba trăm cái chén, một chiếc giày con nít, và mùi khói pháo giấy.',
      'Dì Năm: Đám nào cũng vậy. Ăn thì đủ mặt, rửa thì đủ dì với bà Lành.',
      'Bà Lành: Thôi con về nghỉ đi. … Mà con rửa chén nhanh không?',
    ],
    chon: [
      {
        cau: 'Dạ nhanh. Đưa con cái thau.',
        nhan: 'lam',
        tro: { loai: 'canh', ten: 'Rửa ba trăm cái chén', viec: 'Tráng chén', lan: 6, dat: 0.5 },
        thang: {
          thoai: [
            'Sáu người, bốn cái thau, không bể cái nào. Chuyện nghe được trong lúc rửa còn nhiều hơn chén.',
            'Bà Lành (cười): Mai mốt con cưới, bác rửa trả lại đủ ba trăm.',
          ],
          lam: [
            ['quy', 'Bà Lành', 'bạn', 18],
            ['quy', 'Dì Năm', 'bạn', 18],
            ['quy', 'Hạnh', 'bạn', 8],
            ['vui', 'Bà Lành', 10],
          ],
          ke: 'Bạn ở lại rửa ba trăm cái chén sau đám cưới.',
          thu: 'Ba trăm cái chén con rửa hôm đám cưới, chị Lành kể cho cả chợ nghe, lần nào cũng thêm vài chục cái.',
        },
        thua: {
          thoai: ['Bể mười hai cái. Dì Năm đếm từng tiếng.', 'Dì Năm: Bể đám cưới là hên. Mười hai cái là hên nguyên năm.'],
          lam: [
            ['quy', 'Bà Lành', 'bạn', 10],
            ['quy', 'Dì Năm', 'bạn', 14],
          ],
          ke: 'Bạn rửa chén sau đám cưới, làm bể mười hai cái.',
        },
      },
      {
        cau: 'Đồ ăn còn nhiều quá. Để con đem chia cho mấy nhà.',
        nhan: 'hoa',
        thoai: [
          'Bạn xách bốn cái cà mên đi một vòng.',
          'Bà Chín nhận phần lớn nhất, rồi đem chia lại cho ba nhà kế bên. Tới tối cả hẻm ăn cùng một món.',
        ],
        lam: [
          ['quy', 'Bà Chín', 'bạn', 16],
          ['quy', 'Bà Lành', 'bạn', 10],
          ['quy', 'Dì Năm', 'bạn', 8],
          ['vui', 'Bà Chín', 12],
        ],
        ke: 'Bạn đem đồ ăn đám cưới chia cho mấy nhà trong hẻm.',
      },
      {
        cau: 'Ngồi xuống một cái ghế trống, nhìn rạp.',
        nhan: 'im',
        thoai: [
          'Đèn rạp chưa ai tắt. Con Mực nằm dưới bàn số bảy, bụng tròn vo.',
          'Hôm nay là một ngày dài. Ngày dài kiểu này thì được.',
        ],
        lam: [['quy', 'Bà Lành', 'bạn', 2]],
        ke: 'Bạn ngồi lại trong rạp cưới tới khi trời dịu nắng.',
      },
    ],
  },
  {
    id: 'thuyen_giay',
    ten: 'Xấp thiệp không gửi nữa',
    ngay: [2, 9],
    gio: [8, 19],
    noi: 'cau',
    ai: ['Hạnh'],
    uu: 16,
    ep: 1,
    dang: { Hạnh: 'buon' },
    khi: S => S.p[byName['Hạnh']].love !== byName['Tuấn'],
    canh: [
      'Hạnh ngồi ở cầu ao, gấp từng tấm thiệp cưới thành thuyền giấy.',
      'Hạnh (buồn): Chín mươi tấm. Mới thả được hai chục.',
      'Hạnh: Chị với Tuấn thôi rồi. Nói ra được thành tiếng rồi, thấy cũng… nói được.',
    ],
    chon: [
      {
        cau: 'Ngồi xuống gấp thuyền với chị.',
        nhan: 'hoa',
        thoai: [
          'Hai người gấp tới tấm cuối. Ao sen có nguyên một đoàn thuyền, chiếc nào cũng ghi tên hai người.',
          'Hạnh (cười): Coi vậy mà đẹp hơn cái rạp.',
        ],
        lam: [
          ['quy', 'Hạnh', 'bạn', 24],
          ['vui', 'Hạnh', 22],
        ],
        ke: 'Bạn ngồi với Hạnh gấp xấp thiệp cưới thành thuyền giấy.',
        thu: 'Mấy chiếc thuyền con gấp với con Hạnh, tuần sau bà còn thấy một chiếc đậu bên đám sen.',
      },
      {
        cau: 'Để em đi lấy lại tiền cọc rạp cho chị.',
        nhan: 'lam',
        thoai: ['Chủ rạp nghe xong thì trả đủ, còn dúi thêm một bịch kẹo cưới.', 'Hạnh: Đưa kẹo chi vậy trời. … Mà ngon.'],
        lam: [
          ['tien', 'Hạnh', 2500],
          ['quy', 'Hạnh', 'bạn', 16],
          ['vui', 'Hạnh', 10],
        ],
        ke: 'Bạn đi lấy lại tiền cọc rạp cưới cho Hạnh.',
      },
      {
        cau: 'Anh Tuấn đứng đầu hẻm nãy giờ đó chị.',
        nhan: 'tinh',
        thoai: [
          'Hạnh không ngước lên. Tay chị dừng giữa một nếp gấp.',
          'Hạnh: … Đứng lâu chưa?',
          'Bạn nói từ lúc chiếc thuyền thứ nhất. Chị gỡ chiếc đang gấp ra, vuốt cho phẳng lại.',
        ],
        lam: [
          ['hoa', 'Hạnh', 'Tuấn'],
          ['hai', 'Hạnh', 'Tuấn', 18],
          ['doi', 'Hạnh', 'Tuấn'],
          ['quy', 'Tuấn', 'bạn', 18],
          ['quy', 'Hạnh', 'bạn', 10],
        ],
        ke: 'Bạn nói với Hạnh là Tuấn vẫn đứng chờ, hai người nói chuyện lại với nhau.',
      },
    ],
  },
];
