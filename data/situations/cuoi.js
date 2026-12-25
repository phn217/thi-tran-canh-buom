// Trước đám cưới của Hạnh và Tuấn: còn mấy ngày nữa mà tiền thì chưa đủ.
import { byName } from '../residents.js';
import { missing } from '../../src/sim/acts.js';
const yeu = S => S.p[byName['Hạnh']].love === byName['Tuấn'] && S.p[byName['Hạnh']].lt !== 'vc';
export default [
  {
    id: 'ao_cuoi',
    ten: 'Áo cưới treo trong tủ',
    ngay: [1, 3],
    gio: [9, 18],
    noi: 'quan:Hoa',
    ai: ['Hoa', 'Thư'],
    uu: 8,
    khi: (S, G) => yeu(S) && G.done('den_nha'),
    canh: [
      'Trong tủ kính có một chiếc áo dài trắng ngà, thêu cánh bướm nhỏ ở tay. Trên móc ghi tên Hạnh.',
      'Hoa: May xong ba tuần rồi. Con Hạnh cứ hẹn mai qua lấy. Chị biết nó chưa có tiền trả.',
      'Thư (nhỏ): Má tui định cho luôn, mà chị Hạnh kỹ tính lắm. Cho là chỉ không nhận.',
      'Hoa (nghĩ): Triệu rưỡi chớ nhiều nhặn gì. Khổ cái là nói sao cho nó chịu mặc.',
    ],
    chon: [
      {
        cau: 'Chị nói là áo mẫu, nhờ Hạnh mặc cho người ta coi tay nghề.',
        nhan: 'hoa',
        thoai: [
          'Hoa (mừng): Trời, phải ha! Áo mẫu thì ai lấy tiền.',
          'Thư (cười): Vậy tui thêu thêm chữ Hoa trong lót áo. Nói dối cũng phải cho đàng hoàng.',
        ],
        lam: [
          ['tien', 'Hạnh', 1500],
          ['quy', 'Hạnh', 'Hoa', 16],
          ['quy', 'Hoa', 'bạn', 14],
          ['quy', 'Thư', 'bạn', 12],
          ['tieng', 'Hoa', 4],
        ],
        ke: 'Bạn bày cho Hoa nói áo cưới là áo mẫu để Hạnh chịu nhận.',
        thu: 'Con Hạnh biết áo mẫu là xạo từ đầu. Nó mặc, rồi nó khóc.',
      },
      {
        cau: 'Chị cứ nói thẳng là quà cưới. Em đi đưa cho.',
        nhan: 'tin',
        thoai: [
          'Hoa: Ừ, đưa giùm chị. Nói chị giận nếu nó trả lại.',
          'Hạnh đứng ôm cái áo rất lâu. Chị trả năm trăm, phần còn lại chị ghi vô một cuốn sổ nhỏ: "Nợ chị Hoa một đời".',
        ],
        lam: [
          ['tien', 'Hạnh', 1000],
          ['quy', 'Hạnh', 'Hoa', 20],
          ['quy', 'Hạnh', 'bạn', 12],
          ['quy', 'Hoa', 'bạn', 10],
        ],
        ke: 'Bạn đem áo cưới tới cho Hạnh, nói rõ là quà của Hoa.',
      },
      {
        cau: 'Em phụ đơm nút, chị trừ công em vô tiền áo.',
        nhan: 'lam',
        tro: { loai: 'canh', ten: 'Đơm nút áo', viec: 'Luồn kim', lan: 5, dat: 0.55 },
        thang: {
          thoai: [
            'Thư (cười): Tay vầy mà nói mới làm lần đầu? Xạo.',
            'Hoa: Năm cái nút, triệu rưỡi. Công thợ đắt nhất huyện đó nghen.',
          ],
          lam: [
            ['tien', 'Hạnh', 1500],
            ['quy', 'Hoa', 'bạn', 16],
            ['quy', 'Thư', 'bạn', 18],
            ['quy', 'Hạnh', 'bạn', 14],
          ],
          ke: 'Bạn ngồi đơm nút áo cưới, đổi công lấy tiền áo cho Hạnh.',
          thu: 'Năm cái nút con đơm, con Thư khoe với khách hoài.',
        },
        thua: {
          thoai: [
            'Bạn đâm kim vô tay ba lần. Một giọt máu nhỏ xíu dính vào mặt trong tà áo.',
            'Hoa (cười): Cái này hên lắm nghen. Thôi, công có rồi, để chị làm nốt.',
          ],
          lam: [
            ['tien', 'Hạnh', 1200],
            ['quy', 'Hoa', 'bạn', 12],
            ['quy', 'Thư', 'bạn', 14],
            ['quy', 'Hạnh', 'bạn', 12],
          ],
          ke: 'Bạn đơm nút áo cưới, bị kim đâm mấy lần mà vẫn làm cho xong.',
        },
      },
    ],
  },
  {
    id: 'ba_muoi_ban',
    ten: 'Ba mươi bàn tiệc',
    ngay: [2, 3],
    gio: [13, 19],
    noi: 'nha:Tuấn',
    ai: ['Bà Lành', 'Hạnh'],
    uu: 10,
    ep: 1,
    khi: yeu,
    canh: [
      'Bà Lành: Nhà có mình thằng Tuấn. Ba mươi bàn, thiếu một bàn người ta cười vô mặt bác.',
      'Hạnh (nhỏ): Dạ… mỗi bàn năm trăm, bác. Con sợ mình lo không nổi.',
      'Bà Lành (giận): Hồi bác cưới, nghèo rớt mồng tơi mà cũng hai chục bàn!',
      'Hạnh nhìn qua bạn. Chị không nói gì, mà ánh mắt thì nói đủ.',
    ],
    hoi: 'Bạn nói gì với bà Lành?',
    chon: [
      {
        cau: 'Bớt mười lăm bàn là đủ sắm nôi cho cháu nội đó bác.',
        nhan: 'hoa',
        thoai: [
          'Bà Lành (nghĩ): Nôi hả…',
          'Bà đi vô buồng, đem ra một cái áo len bằng bàn tay, màu vàng gà con. Bà đan từ năm ngoái.',
          'Bà Lành (cười): Thôi, mười lăm bàn. Mà nôi phải là nôi gỗ nghen!',
        ],
        lam: [
          ['tien', 'Tuấn', 2600],
          ['hai', 'Bà Lành', 'Hạnh', 18],
          ['quy', 'Bà Lành', 'bạn', 16],
          ['quy', 'Hạnh', 'bạn', 16],
          ['vui', 'Bà Lành', 16],
        ],
        ke: 'Bạn thuyết phục bà Lành bớt nửa số bàn tiệc bằng một cái nôi.',
        thu: 'Bà Lành đặt bác Mộc đóng cái nôi rồi. Cưới còn chưa cưới mà nôi có trước.',
      },
      {
        cau: 'Cả thị trấn có trăm người à bác. Ba mươi bàn là phải mời luôn mấy con vịt.',
        nhan: 'lieu',
        thoai: [
          'Bà Lành ngớ ra, lẩm nhẩm đếm. Rồi bà cười tới chảy nước mắt.',
          'Bà Lành (cười): Ừ ha! Bác quên. Thôi hai chục, dư thì gói đem về.',
        ],
        lam: [
          ['tien', 'Tuấn', 1800],
          ['quy', 'Bà Lành', 'bạn', 14],
          ['quy', 'Hạnh', 'bạn', 12],
          ['hai', 'Bà Lành', 'Hạnh', 8],
          ['vui', 'Bà Lành', 14],
        ],
        ke: 'Bạn nhắc bà Lành là cả thị trấn chỉ có trăm người.',
      },
      {
        cau: 'Bác ơi, thiệt tình là tụi nhỏ không có tiền.',
        nhan: 'tin',
        thoai: [
          'Bà Lành (buồn): … Vậy mà nó nói với bác là lo đủ hết rồi.',
          'Bà lấy trong tủ ra một chiếc nhẫn cưới mỏng, gói bằng khăn tay.',
          'Bà Lành: Bán đi. Đừng nói thằng Tuấn biết.',
          'Hạnh (khóc): Bác ơi con không dám…',
        ],
        lam: [
          ['tien', 'Hạnh', 2400],
          ['vui', 'Bà Lành', -14],
          ['hai', 'Bà Lành', 'Hạnh', 14],
          ['quy', 'Tuấn', 'bạn', -6],
          ['quy', 'Bà Lành', 'bạn', 8],
          ['nho', 'nhan_ba_lanh'],
        ],
        ke: 'Bạn nói thật với bà Lành. Bà đem nhẫn cưới của mình ra bán.',
        thu: 'Chiếc nhẫn của bà Lành, thằng Tuấn biết rồi. Nó đi chuộc lại, đeo vô tay má nó giữa chợ.',
      },
      {
        cau: 'Dạ chuyện trong nhà, con không dám nói vô.',
        nhan: 'im',
        thoai: ['Hạnh cúi xuống xếp lại chồng thiệp. Ba mươi bàn thì phải in thêm một trăm tấm.'],
        lam: [
          ['vui', 'Hạnh', -10],
          ['quy', 'Hạnh', 'Bà Lành', -6],
        ],
        ke: 'Bạn không xen vào chuyện ba mươi bàn tiệc.',
      },
    ],
  },
  {
    id: 'chuoc_nhan',
    ten: 'Chiếc nhẫn ở tiệm Hoa',
    ngay: [3, 5],
    gio: [9, 19],
    noi: 'quan:Hoa',
    ai: ['Hoa'],
    uu: 8,
    can: 'nhan_ba_lanh',
    tu: ['ba_muoi_ban'],
    canh: [
      'Hoa: Bà Lành đem nhẫn lại nhờ chị bán. Chị chưa dám đưa cho ai.',
      'Hoa (nghĩ): Nhẫn cưới bốn mươi năm. Bán rồi là mất luôn. Mà chị cũng không có sẵn từng đó tiền.',
    ],
    chon: [
      {
        cau: 'Em góp tám trăm, chị giữ lại nhẫn giùm bà.',
        nhan: 'tin',
        thoai: ['Hoa: … Em mới tới đây có mấy bữa mà.', 'Chị cất chiếc nhẫn vô hộp nút áo, chỗ không ai kiếm.'],
        lam: [
          ['tien', 'bạn', -800],
          ['quy', 'Hoa', 'bạn', 20],
          ['quy', 'Bà Lành', 'bạn', 20],
          ['vui', 'Bà Lành', 26],
          ['quen', 'nhan_ba_lanh'],
          ['nho', 'giu_nhan'],
        ],
        ke: 'Bạn góp tám trăm nghìn để giữ lại chiếc nhẫn của bà Lành.',
      },
      {
        cau: 'Để em nói cho anh Tuấn biết.',
        nhan: 'tin',
        thoai: [
          'Tuấn chạy tới, còn mang một chiếc dép. Anh nhìn chiếc nhẫn, không nói được câu nào.',
          'Tối đó anh xin chạy thêm hai chuyến đêm.',
        ],
        lam: [
          ['quy', 'Tuấn', 'Bà Lành', 20],
          ['vui', 'Tuấn', -10],
          ['quy', 'Tuấn', 'bạn', 12],
          ['tien', 'Tuấn', -300],
          ['quen', 'nhan_ba_lanh'],
        ],
        ke: 'Bạn cho Tuấn biết mẹ mình đã đem bán nhẫn cưới.',
      },
      {
        cau: 'Bà quyết rồi thì mình nghe theo bà.',
        nhan: 'im',
        lam: [['quen', 'nhan_ba_lanh']],
        thoai: ['Hoa gật đầu, chậm. Chị gói chiếc nhẫn lại bằng đúng cái khăn cũ.'],
        ke: 'Bạn để chiếc nhẫn của bà Lành được bán đi.',
      },
    ],
  },
  {
    id: 'bang_ron',
    ten: 'Tấm băng rôn của Phát',
    ngay: [2, 4],
    gio: [9, 18],
    noi: 'quan:Phát',
    ai: ['Phát', 'Diệu'],
    uu: 8,
    khi: S => yeu(S) && missing(S) > 0,
    canh: [
      'Phát (cười): Nghe nói đám cưới con Hạnh thiếu tiền. Chú cho ba triệu. Cho luôn, khỏi trả.',
      'Phát: Đổi lại, cái băng rôn. Treo ngay trên đầu cô dâu chú rể.',
      'Chú mở điện thoại ra khoe bản vẽ: VẬT LIỆU PHÁT CHÚC MỪNG HẠNH PHÚC. BÊN DƯỚI: XI MĂNG BỀN NHƯ TÌNH TA.',
      'Diệu (thở dài): Tui nói rồi, chữ "bền" phải to hơn.',
    ],
    chon: [
      {
        cau: 'Treo ở cổng rạp thôi chú, chữ nhỏ lại. Chụp hình ai cũng phải đi qua cổng.',
        nhan: 'hoa',
        thoai: [
          'Phát (nghĩ): Ai cũng đi qua cổng… Ờ, vậy là lên hình nhiều hơn.',
          'Phát (cười): Con này được! Bữa nào rảnh qua bán xi măng với chú.',
        ],
        lam: [
          ['tra', 'Phát', 'Hạnh', 2200],
          ['quy', 'Phát', 'bạn', 14],
          ['quy', 'Hạnh', 'bạn', 8],
          ['quy', 'Hạnh', 'Phát', 6],
          ['tieng', 'Phát', 4],
          ['nho', 'co_bang_ron'],
        ],
        ke: 'Bạn thương lượng để băng rôn của Phát chỉ treo ở cổng rạp.',
        thu: 'Cái băng rôn "bền như tình ta" giờ treo ở chuồng gà nhà bà. Gà đẻ đều lắm.',
      },
      {
        cau: 'Được luôn chú. Ba triệu là ba triệu.',
        nhan: 'tien',
        thoai: [
          'Hạnh nghe xong, im một lúc.',
          'Hạnh: Em lo cho chị, chị biết. Mà sao em không hỏi chị một câu?',
          'Chị vẫn nhận. Chị không có quyền từ chối ba triệu.',
        ],
        lam: [
          ['tra', 'Phát', 'Hạnh', 3000],
          ['quy', 'Hạnh', 'bạn', -12],
          ['vui', 'Hạnh', -12],
          ['quy', 'Phát', 'bạn', 12],
          ['nho', 'co_bang_ron'],
        ],
        ke: 'Bạn nhận lời thay Hạnh: ba triệu đổi lấy băng rôn trên đầu cô dâu.',
      },
      {
        cau: 'Dạ thôi chú. Đám cưới chớ đâu phải hội chợ.',
        nhan: 'tin',
        thoai: [
          'Phát (gắt): Ờ, sĩ diện thì ráng mà chịu!',
          'Đi được mấy bước, bạn nghe Diệu nói nhỏ: "Người ta nói đúng đó ông."',
        ],
        lam: [
          ['quy', 'Phát', 'bạn', -12],
          ['quy', 'Hạnh', 'bạn', 12],
          ['quy', 'Diệu', 'bạn', 10],
          ['don', 'ban', [], 0.3, ['Diệu', 'Ngân'], 'khách trọ nhà bà Sáu chê ba triệu của ông Phát'],
        ],
        ke: 'Bạn từ chối tấm băng rôn của Phát.',
      },
    ],
  },
  {
    id: 'lan_mung',
    ten: 'Lan nhờ một chuyện',
    ngay: [2, 5],
    gio: [7, 20],
    noi: 'quan:Lan',
    ai: ['Lan'],
    uu: 10,
    can: 'lan_minh_hoa',
    khi: S => yeu(S) && missing(S) > 0,
    canh: [
      'Lan lau tay, kéo bạn ra sau bếp, rút trong hộp gia vị ra một xấp tiền còn thơm mùi hồi.',
      'Lan: Chị để dành sửa bếp. Bếp còn xài được, mà con Hạnh thì cưới có một lần.',
      'Lan: Em đưa nó giùm chị. Đừng nói của chị, nó biết là nó trả lại liền.',
    ],
    chon: [
      {
        cau: 'Dạ, em nói là có người gửi.',
        nhan: 'im',
        thoai: [
          'Hạnh cầm phong bì, đưa lên mũi.',
          'Hạnh (khóc): Mùi hồi. Cái con Lan này…',
          'Chị không trả lại. Chị chỉ khóc thêm một chút.',
        ],
        lam: [
          ['tra', 'Lan', 'Hạnh', 2000],
          ['quy', 'Lan', 'bạn', 16],
          ['quy', 'Hạnh', 'bạn', 10],
          ['hai', 'Lan', 'Hạnh', 10],
          ['vui', 'Hạnh', 20],
        ],
        ke: 'Bạn chuyển tiền mừng của Lan cho Hạnh. Phong bì có mùi hồi nên Hạnh đoán ra liền.',
        thu: 'Cái phong bì mùi hồi, con Hạnh không xài tới. Nó để trong tủ quần áo cho thơm.',
      },
      {
        cau: 'Chị tự đưa đi. Chỉ cần thấy chị hơn cần tiền.',
        nhan: 'tin',
        thoai: [
          'Lan (nghĩ): … Từ hồi mở quán, chị chưa đi chơi với nó được bữa nào.',
          'Chiều đó quán phở treo bảng "nghỉ một tiếng", lần đầu trong sáu năm.',
        ],
        lam: [
          ['tra', 'Lan', 'Hạnh', 2000],
          ['hai', 'Lan', 'Hạnh', 18],
          ['quy', 'Lan', 'bạn', 20],
          ['quy', 'Hạnh', 'bạn', 8],
          ['vui', 'Lan', 18],
          ['vui', 'Hạnh', 24],
        ],
        ke: 'Bạn khuyên Lan tự đem tiền mừng cho Hạnh. Quán phở nghỉ một tiếng.',
      },
      {
        cau: 'Quán chị cũng đang khó mà. Chị giữ lại đi.',
        nhan: 'tin',
        thoai: ['Lan nhìn xấp tiền, rồi nhìn cái trần bếp ám khói.', 'Lan: … Ừ. Vậy chị nấu phở cho đám. Nồi lớn nhất.'],
        lam: [
          ['tien', 'Hạnh', 900],
          ['quy', 'Lan', 'bạn', 12],
          ['quy', 'Hạnh', 'Lan', 8],
        ],
        ke: 'Bạn khuyên Lan giữ tiền lại. Lan sẽ nấu phở cho đám cưới.',
      },
    ],
  },
  {
    id: 'chuyen_xa',
    ten: 'Hai người bên ao sen',
    ngay: [2, 4],
    gio: [18, 22],
    noi: 'ao2',
    ai: ['Tuấn', 'Hạnh'],
    uu: 11,
    ep: 1,
    khi: S => yeu(S) && missing(S) > 600,
    canh: [
      'Tuấn: Có chuyến ra Bắc, bốn triệu. Đi là về kịp đúng sáng đám cưới. Nếu không kẹt đèo.',
      'Hạnh (giận): Nếu không kẹt đèo! Vậy em đứng một mình với cái rạp hả?',
      'Tuấn (gắt): Không đi thì lấy gì mà cưới?',
      'Cả hai cùng quay qua bạn. Bạn chỉ định đi ngang.',
    ],
    chon: [
      {
        cau: 'Cưới nhỏ thôi, mà cưới. Mấy chục năm nữa ai nhớ có mấy bàn.',
        nhan: 'hoa',
        thoai: [
          'Tuấn (nghĩ): Em chịu không?',
          'Hạnh (cười): Em đâu có cần rạp. Em cần anh đừng ngủ gục trên đèo.',
          'Tuấn gọi điện từ chối chuyến hàng. Giọng anh nhẹ hẳn.',
        ],
        lam: [
          ['tien', 'Tuấn', 1200],
          ['hai', 'Hạnh', 'Tuấn', 18],
          ['quy', 'Hạnh', 'bạn', 14],
          ['quy', 'Tuấn', 'bạn', 12],
          ['vui', 'Hạnh', 18],
          ['vui', 'Tuấn', 14],
        ],
        ke: 'Bạn khuyên Hạnh và Tuấn cưới nhỏ thôi, mà cưới.',
        thu: 'Hai đứa nó nói câu "cưới nhỏ thôi, mà cưới" là của con. Bà thêu lên gối rồi.',
      },
      {
        cau: 'Anh Tuấn đi đi. Có gì tụi em ở nhà lo.',
        nhan: 'lieu',
        thoai: [
          'Hạnh không nói gì nữa. Chị tháo cái vòng tay, đeo vô cho Tuấn.',
          'Hạnh: Đem theo. Về trả.',
          'Nửa đêm, tiếng xe tải nổ máy đi qua chợ.',
        ],
        lam: [
          ['tien', 'Tuấn', 4000],
          ['quy', 'Hạnh', 'Tuấn', -10],
          ['vui', 'Hạnh', -18],
          ['quy', 'Tuấn', 'bạn', 10],
          ['nho', 'tuan_di_xa'],
        ],
        ke: 'Bạn khuyên Tuấn nhận chuyến hàng xa để có tiền cưới.',
      },
      {
        cau: 'Lùi lại một tuần thì sao anh chị? Đâu có ai chạy mất.',
        nhan: 'hoa',
        thoai: [
          'Hạnh: Lùi… Thiệp ghi ngày hết rồi.',
          'Tuấn: Thì mình viết lại. Anh viết. Chữ xấu ráng chịu.',
          'Hai người ngồi sửa ngày trên từng tấm thiệp, tới khuya.',
        ],
        lam: [
          ['dam', 'Hạnh', 'Tuấn', 7],
          ['hai', 'Hạnh', 'Tuấn', 8],
          ['quy', 'Hạnh', 'bạn', 6],
          ['quy', 'Tuấn', 'bạn', 6],
        ],
        ke: 'Bạn khuyên Hạnh và Tuấn lùi đám cưới lại một tuần.',
      },
    ],
  },
  {
    id: 'nhac_dam',
    ten: 'Ban nhạc của ông Tơ',
    ngay: [2, 4],
    gio: [14, 20],
    noi: 'dinh',
    ai: ['Ông Tơ', 'Quân', 'Việt'],
    uu: 7,
    ep: 1,
    khi: S => yeu(S) && missing(S) > 0,
    canh: [
      'Ông Tơ: Đám cưới phải có đờn cò! Cò mới ra cái tình.',
      'Việt: Dạ, thời này phải có beat, ông ơi.',
      'Quân (nghĩ): Tui chơi ghi-ta thôi, mà hai người này không ai chịu nhỏ tiếng.',
      'Ban nhạc này chơi không lấy tiền. Vấn đề là họ chưa chơi chung được bài nào.',
    ],
    chon: [
      {
        cau: 'Để em giữ nhịp. Mọi người theo tay em.',
        nhan: 'lam',
        tro: { loai: 'nhip', ten: 'Giữ nhịp cho ban nhạc', bai: 'cuoi', dat: 0.5 },
        thang: {
          thoai: [
            'Tiếng đờn cò trôi trên nền trống của Việt, ghi-ta của Quân nằm ở giữa. Mấy đứa nhỏ ngoài sân đình đứng lại nghe.',
            'Ông Tơ (mừng): Bà Nguyệt ơi, ra coi! Hai trăm năm mới có một ban nhạc!',
          ],
          lam: [
            ['tien', 'Hạnh', 1200],
            ['hai', 'Ông Tơ', 'Việt', 16],
            ['hai', 'Quân', 'Việt', 12],
            ['quy', 'Ông Tơ', 'bạn', 16],
            ['quy', 'Quân', 'bạn', 12],
            ['quy', 'Việt', 'bạn', 14],
            ['vui', 'Ông Tơ', 16],
            ['nho', 'ban_nhac'],
          ],
          ke: 'Bạn giữ nhịp cho ông Tơ, Quân và Việt chơi chung được một bài.',
          thu: 'Ban nhạc của ông Tơ giờ có tên rồi: Ba Đời Một Nhịp. Ổng in áo luôn.',
        },
        thua: {
          thoai: [
            'Bài hát đi theo ba hướng, gặp nhau đúng một lần rồi chia tay.',
            'Việt (cười): Dở mà vui ghê. Mai tập tiếp nghen ông!',
          ],
          lam: [
            ['tien', 'Hạnh', 800],
            ['hai', 'Ông Tơ', 'Việt', 10],
            ['quy', 'Ông Tơ', 'bạn', 10],
            ['quy', 'Việt', 'bạn', 10],
            ['quy', 'Quân', 'bạn', 8],
            ['nho', 'ban_nhac'],
          ],
          ke: 'Bạn giữ nhịp cho ban nhạc đám cưới, trật lung tung mà vui.',
        },
      },
      {
        cau: 'Mỗi người một bài. Cô dâu chú rể tự chọn.',
        nhan: 'hoa',
        thoai: ['Ông Tơ: Ờ. Để coi nó chọn ai!', 'Ba người giải tán, ai cũng tin là mình sẽ được chọn.'],
        lam: [
          ['tien', 'Hạnh', 700],
          ['quy', 'Ông Tơ', 'bạn', 6],
          ['quy', 'Việt', 'bạn', 6],
          ['quy', 'Quân', 'bạn', 6],
        ],
        ke: 'Bạn đề nghị mỗi người chơi một bài trong đám cưới.',
      },
    ],
  },
  {
    id: 'hop_xom',
    ten: 'Họp xóm ở sân đình',
    gio: [18, 21],
    noi: 'dinh',
    ai: ['Ông Khôi', 'Bà Sáu', 'Hạnh'],
    uu: 18,
    ep: 1,
    khi: (S, G) => {
      const w = S.wed.find(w => w.a === byName['Hạnh'] || w.b === byName['Hạnh']);
      return !!w && w.day - S.day === 1 && missing(S) > 0;
    },
    canh: [
      'Ghế nhựa xếp kín sân đình. Đèn dây mắc từ cây đa qua cột cờ.',
      'Ông Khôi (nghiêm): Thưa bà con. Mai là đám cưới con Hạnh. Còn thiếu {thieu}. Tôi nói thẳng vậy, giấu làm gì.',
      'Hạnh (buồn): Bác Khôi, con có xin họp đâu… Bà Sáu nói phải không?',
      'Bà Sáu: Bà nói đó. Có giỏi thì giận bà đi.',
      'Sân đình im. Người này nhìn người kia. Ai cũng chờ có người đứng lên trước.',
    ],
    hoi: 'Bạn ngồi hàng ghế thứ hai.',
    chon: [
      {
        cau: 'Đứng dậy nói với mọi người.',
        nhan: 'lieu',
        lam: [
          ['gop', 1],
          ['quy', 'Hạnh', 'bạn', 20],
          ['quy', 'Bà Sáu', 'bạn', 14],
          ['vui', 'Hạnh', 24],
        ],
        thoai: (S, G, x) => [
          'Bạn (nghĩ): Con mới tới đây có mấy ngày. Mà ngày nào cũng có người hỏi con ăn cơm chưa.',
          'Bạn: Chị Hạnh dạy hết con nít xóm này. Hôm nay mình trả lời chỉ một câu, được không bà con?',
          x.dung > 14
            ? `${x.ten} đứng dậy đầu tiên. Rồi ghế nhựa kêu lên khắp sân. ${x.dung} người.`
            : x.dung > 5
              ? `${x.ten} đứng dậy. Rồi từng người một. ${x.dung} người, những người bạn đã gặp mấy ngày qua.`
              : x.dung
                ? `${x.ten} đứng dậy. Thêm vài người nữa. ${x.dung} người. Bạn chưa kịp quen nhiều hơn.`
                : 'Không ai đứng dậy. Bạn chưa kịp quen ai trong thị trấn này. Bà Sáu kéo tay bạn ngồi xuống.',
          x.dung
            ? `Cái nón lá của bà Sáu đi một vòng, quay về với ${x.tien}.`
            : 'Cái nón lá của bà Sáu đi một vòng, quay về nhẹ tênh.',
          x.thieu > 0
            ? `Ông Khôi: Còn thiếu ${x.thieuChu}. Tôi… để tôi về bàn lại với bà Mười.`
            : 'Ông Khôi (cười): Đủ. Dư nữa. Ghi biên bản!',
        ],
        ke: 'Bạn đứng lên nói trong buổi họp xóm, và những người bạn đã gặp cùng đứng dậy.',
        thu: 'Cái đêm ở sân đình, con đứng lên, bà ngồi dưới mà run. Tới giờ bà vẫn nhớ có mấy người đứng theo.',
      },
      {
        cau: 'Đưa hết số tiền còn lại của bạn.',
        nhan: 'tin',
        lam: [
          ['dochet', 'Hạnh'],
          ['gop', 0.6],
          ['quy', 'Hạnh', 'bạn', 24],
          ['quy', 'Tuấn', 'bạn', 16],
          ['vui', 'Hạnh', 20],
        ],
        thoai: (S, G, x) => [
          'Bạn không nói gì. Bạn chỉ đi lên, dốc túi vô cái nón lá của bà Sáu.',
          x.dung
            ? `Út bật cười: "Ngồi coi hoài kỳ quá". Rồi ${x.dung} người nữa đứng dậy.`
            : 'Hàng ghế sau có tiếng ghế xê dịch, rồi thôi.',
          x.thieu > 0 ? `Ông Khôi: Còn thiếu ${x.thieuChu}.` : 'Ông Khôi (cười): Đủ! Ghi biên bản!',
        ],
        ke: 'Bạn dốc hết túi tiền cho đám cưới của Hạnh trước cả xóm.',
        thu: 'Con dốc sạch túi mà không chừa tiền xe về. Bà phải nhét lại vô vali cho con đó, thấy chưa?',
      },
      {
        cau: 'Ngồi yên. Chuyện này của người trong xóm.',
        nhan: 'im',
        lam: [
          ['gop', 0.35],
          ['quy', 'Hạnh', 'bạn', -4],
        ],
        thoai: (S, G, x) => [
          'Một lúc lâu, Thím Loan đứng dậy. Rồi vài người nữa.',
          x.thieu > 0 ? `Ông Khôi: Còn thiếu ${x.thieuChu}. Thôi, bà con về nghỉ.` : 'Ông Khôi: Vừa đủ. Cảm ơn bà con.',
          'Trên đường về, bà Sáu không nói gì với bạn.',
        ],
        ke: 'Bạn ngồi yên trong buổi họp xóm.',
      },
    ],
  },
];
