// Những chuyện xảy ra thật trong lúc bạn đang ở gần: cãi nhau, đồn chuyện, giúp nhau, và những quyết định người ta sắp làm tối nay.
// Hai người trong cuộc là A và B. Trong câu dùng được:
//   {a} {b} tên hai người, {c} người thứ ba      {x} {y} A xưng và gọi B, {u} {v} B xưng và gọi A
//   {as} {ay} A xưng và gọi bạn, {bs} {by} B xưng và gọi bạn, {am} {an} bạn xưng và gọi A, {bm} {bn} bạn xưng và gọi B
//   {f} người nên xin lỗi trước, {q} tên quán, {dd} món đồ, {m} số tiền, {r} lời đồn. Viết hoa chữ đầu, {Y} hay {As}, để đứng đầu câu.
// alt: đổi hướng chuyện đó trong bộ mô phỏng (xem ALT trong data/words.js)
// them: những lệnh chỉ làm khi đúng người đúng chuyện
import { byName } from '../residents.js';

const CAI = {
  xe: [
    'A (giận): {Y} để xe vậy khách {x} đi đường nào?',
    'B (gắt): Có một chút xíu mà la gì dữ vậy!',
    'A (giận): Một chút xíu mười năm nay rồi!',
  ],
  karaoke: [
    'A (giận): {Y} hát nữa là {x} cúp cầu dao đó!',
    'B (gắt): Ban ngày ban mặt, hát cũng cấm hả?',
    'A (giận): Hát thì được. Hát có một bài mà ba tiếng đồng hồ!',
  ],
  ga: [
    'A (giận): Con gà nhà {y} ăn sạch luống rau của {x}!',
    'B (gắt): Gà nó biết gì đâu. {V} rào vườn lại đi!',
    'Con gà đứng giữa hai người, trong miệng còn cọng cải.',
  ],
  rac: [
    'A (giận): Bịch rác này có tên {y} nè, đọc coi!',
    'B (gắt): Gió thổi chớ bộ {u} đem bỏ chắc?',
    'A (giận): Gió nào thổi mà cột luôn hai nút!',
  ],
  nuoc: ['A (giận): Nước nhà {y} chảy qua, thềm nhà {x} thành cái ao rồi!', 'B (gắt): Trời cho dốc bên đó, {u} biết làm sao!'],
  khoi: [
    'A (giận): Đồ {x} vừa phơi xong, giờ ám khói hết trơn!',
    'B (gắt): Đốt có nắm lá chớ mấy!',
    'A (giận): Nắm lá mà khói tới đầu chợ!',
  ],
  muon: [
    'A (giận): {Y} mượn {dd} từ tháng trước, giờ nói trả rồi là trả hồi nào?',
    'B (gắt): Trả bữa trời mưa đó! {V} không nhớ thì thôi!',
  ],
  cho: ['A (giận): Chó nhà {y} sủa cả đêm, tha luôn chiếc dép của {x}!', 'B (gắt): Nó giữ nhà cho cả xóm mà còn bị la!'],
  thoi: ['B (giận): Thiếu mười ngàn nè, đếm lại đi!', 'A (gắt): {X} buôn bán bao năm, đi gạt {y} mười ngàn hả?'],
  gia: [
    'A (giận): {X} cầm trước mà!',
    'B (gắt): Cầm mà chưa trả tiền thì chưa phải của {v}!',
    'Bó rau ở giữa đang bị kéo dài ra.',
  ],
  hang: ['A (giận): Xếp hàng đi {y}!', 'B (gắt): {U} để cục gạch giữ chỗ từ sáng rồi!'],
  co: ['A (giận): Đi rồi không được đi lại!', 'B (gắt): Tay {u} chưa buông con cờ mà!'],
  loi: ['A (giận): {Y} nói vậy mà nghe được hả?', 'B (gắt): {U} giỡn thôi, làm gì căng vậy!', 'A (giận): Giỡn cũng có mức chớ!'],
  no: ['A (giận): Hứa ba lần rồi đó {y}. {X} cũng cần tiền vậy!', 'B (buồn): Thì {u} có nói không trả đâu…'],
  cu: ['A (giận): Chuyện hôm trước {x} chưa quên đâu!', 'B (gắt): {U} cũng chưa quên!'],
  ghen: ['A (giận): Người hồi nãy là ai?', 'B (gắt): Khách! {V} coi ai cũng thành chuyện hết trơn!'],
  quen: [
    'A (buồn): Đợi cả tiếng đồng hồ. {Y} có nhớ bữa nay ngày gì không?',
    'B (lo): Bữa nay… thứ mấy ta?',
    'Đó không phải câu trả lời đúng.',
  ],
  nha: ['A (giận): Cả ngày nhờ có một việc thôi mà!', 'B (gắt): Thì {u} nói để mai!'],
  khach: ['A (giận): Khách đang đi vô chỗ {x} mà {y} kéo qua!', 'B (gắt): Chân người ta, người ta đi đâu thì đi chớ!'],
  viec: ['A (giận): Khách đợi nửa tiếng rồi kìa!', 'B (gắt): {U} có hai cái tay thôi!'],
};
const loi = e => (e.x?.topic === 'thoi' ? 'A' : 'B'),
  kia = e => (loi(e) === 'A' ? 'B' : 'A');
const xung = k => (k === 'A' ? '{x}' : '{u}');
/* Cùng một loại chuyện thì mỗi lần kể một kiểu, đỡ nghe đi nghe lại */
const doi = (e, ...L) => L[((e.d || 0) * 5 + (e.h || 0) + (e.who?.[0] || 0)) % L.length];
const lanMinh = e => [byName.Lan, byName.Minh].every(i => e.who.includes(i));

/* Đang xảy ra ngay lúc này */
export const LIVE = {
  cai: {
    n: 2,
    dang: ['cai', 'cai'],
    ten: 'Có người cãi nhau',
    loi,
    canh: e => [...(CAI[e.x?.topic] || CAI.loi), 'Cả hai cùng ngó qua bạn, chờ một người đứng về phía mình.'],
    chon: [
      {
        cau: 'Nói nhỏ với {f}: xin lỗi trước một câu đi.',
        alt: 'xinloi',
        nhan: 'hoa',
        thoai: e =>
          doi(
            e,
            [
              `${loi(e)} (xin lỗi): Thôi, ${xung(loi(e))} sai. Xin lỗi nghen.`,
              `${kia(e)}: … Ờ. Thì ${xung(kia(e))} cũng hơi lớn tiếng.`,
            ],
            [
              `${loi(e)} (ngượng): Cho ${xung(loi(e))} xin lỗi một câu. Một câu thôi đó.`,
              `${kia(e)} (cười): Một câu cũng được. Để dành mai mốt còn cãi tiếp.`,
            ],
            [
              '{F} gãi đầu, nhìn xuống đất, nói gì đó nhỏ xíu.',
              `${kia(e)}: Hả? Nói lớn coi.`,
              `${loi(e)} (gắt): Xin lỗi!`,
              'Câu xin lỗi lớn nhất chợ từ trước tới giờ. Rồi cả hai bật cười.',
            ],
          ),
        them: e => (lanMinh(e) ? [['nho', 'lan_minh_hoa']] : []),
        lam: [
          ['quy', 'A', 'bạn', 8],
          ['quy', 'B', 'bạn', 8],
        ],
        ke: 'Bạn khuyên {f} xin lỗi trước, chuyện dừng ở đó.',
      },
      {
        cau: 'Kéo {a} đi chỗ khác uống nước.',
        alt: 'tranh',
        nhan: 'hoa',
        thoai: e =>
          doi(
            e,
            ['A (thở dài): … Ừ. Đi. Đứng đây một hồi nói bậy à.'],
            ['{A} đi theo bạn mà còn ngoái lại ba lần. Tới lần thứ tư thì quên mất mình đang nói tới đâu.'],
            ['A (gắt): Buông ra, để {as} nói nốt!', 'Uống hết ly trà đá thì câu nói nốt đó cũng hết luôn.'],
          ),
        lam: [['quy', 'A', 'bạn', 10]],
        ke: 'Bạn kéo {a} ra chỗ khác trước khi hai bên to tiếng.',
      },
      {
        cau: '{A} nói đúng đó!',
        alt: 'lon',
        nhan: 'lieu',
        thoai: e =>
          doi(
            e,
            [
              'A (giận): Thấy chưa! Người ngoài người ta còn thấy!',
              'B (giận): Hay quá ha! Mới tới mà biết chuyện dữ!',
              'Cửa sổ quanh đó mở ra từng cái một.',
            ],
            ['A (giận): Đó! Nghe chưa!', 'B (gắt): Kêu cả xóm ra đây luôn đi!', 'Cả xóm ra thiệt.'],
            ['B (giận): Ai hỏi {by}?', 'Câu hỏi rất đúng. Bạn không có câu trả lời.', 'A (giận): {X} hỏi! Được chưa!'],
          ),
        lam: [
          ['quy', 'A', 'bạn', 14],
          ['quy', 'B', 'bạn', -18],
        ],
        ke: 'Bạn đứng về phía {a}, vụ cãi nhau to thêm.',
      },
      {
        cau: 'Đứng coi thôi.',
        nhan: 'im',
        thoai: e =>
          doi(
            e,
            ['Hai người nói thêm một hồi, rồi mỗi người đi một ngả.'],
            ['Có thêm ba người tới đứng coi chung với bạn. Một người còn bưng theo dĩa hột dưa.'],
            ['Hết chuyện để cãi thì hai người im. Im kiểu đó coi bộ còn lâu.'],
          ),
        lam: [],
        ke: 'Bạn đứng coi {a} và {b} cãi nhau.',
      },
    ],
  },
  ke: {
    n: 1,
    dang: ['noi'],
    ten: 'Có người đang kể chuyện',
    khi: e => !['tot', 'mo', 'ban'].includes(e.x?.r),
    canh: [
      'A (nhỏ): Nè {ay}, nghe chưa? {R}',
      'A (nhỏ): {As} nói mình {ay} nghe thôi đó.',
      'Từ sáng tới giờ, chắc cũng có vài người được "nghe thôi".',
    ],
    chon: [
      {
        cau: 'Mình đâu có thấy tận mắt. Thôi đừng kể nữa {an}.',
        alt: 'im',
        nhan: 'hoa',
        thoai: ['A: … Ờ. Ờ ha.', 'Câu chuyện nằm lại đó, chưa kịp đi đâu.'],
        lam: [['quy', 'A', 'bạn', -2]],
        ke: 'Bạn khuyên {a} đừng kể tiếp chuyện của người khác.',
      },
      {
        cau: 'Trời, thiệt hả? Kể tiếp đi {an}!',
        alt: 'them',
        nhan: 'lieu',
        thoai: [
          'A (mừng): Còn nữa! Mà {ay} đừng nói là {as} nói nghen!',
          'Phần sau hay hơn phần trước nhiều. Có điều phần sau không ai chắc là có.',
        ],
        lam: [['quy', 'A', 'bạn', 12]],
        ke: 'Bạn hóng chuyện, {a} kể thêm mắm thêm muối.',
      },
      {
        cau: 'Dạ. (Nghe rồi thôi)',
        nhan: 'im',
        thoai: [],
        lam: [['quy', 'A', 'bạn', 3]],
        ke: 'Bạn nghe {a} kể chuyện mà không nói gì.',
      },
    ],
  },
  giup: {
    n: 2,
    dang: ['mang', 'dung'],
    ten: 'Có người cần một tay',
    canh: e =>
      doi(
        e,
        ['{A} đang phụ {b} một tay, mà coi bộ một người thì không xuể.', 'B: {By} rảnh không? Đỡ giùm {bs} cái đầu này với!'],
        ['{A} với {b} khiêng một cái tủ. Cái tủ đang thắng.', 'B: {By} ơi! Một góc thôi!'],
        [
          '{A} giữ thang cho {b} thay bóng đèn đầu hẻm. Cái thang chưa tin ai hết.',
          'B (lo): {By} ơi, vịn giùm {bs} một bên với!',
        ],
      ),
    chon: [
      {
        cau: 'Phụ một tay.',
        nhan: 'lam',
        thoai: e =>
          doi(
            e,
            ['Ba người thì xong mau. {B} rót cho mỗi người một ly trà đá.'],
            ['Tủ qua được cửa, rớt lại một ngăn kéo.', 'B (cười): Ngăn đó xưa giờ cũng kẹt. Cảm ơn {by} nghen!'],
            ['Bóng đèn sáng lên. Đang giữa ban ngày mà ai đi ngang cũng ngó lên khen.'],
          ),
        lam: [
          ['quy', 'A', 'bạn', 10],
          ['quy', 'B', 'bạn', 12],
          ['vui', 'B', 6],
        ],
        ke: 'Bạn phụ {a} giúp {b} một tay.',
      },
      {
        cau: '{Bm} đang bận, xin lỗi {bn}.',
        nhan: 'im',
        thoai: ['B: Ừ, không sao.'],
        lam: [],
        ke: 'Bạn đi ngang lúc {a} đang giúp {b}.',
      },
    ],
  },
};

/* Tối nay mới xảy ra, nhưng bạn gặp người ta trước đó một hai tiếng */
export const TOI = {
  to: {
    n: 1,
    dang: ['nghi'],
    cam: 'hoa',
    noi: 'ao',
    ten: 'Có người đang tập nói một câu',
    canh: [
      '{A} đứng bên ao, nói nhỏ với đám sen: "{B} ơi, thiệt ra…" rồi thôi, rồi bắt đầu lại.',
      'A (ngượng): Trời! {Ay} đứng đó hồi nào vậy?',
      'A (lo): {As} tính tối nay nói với {b}. Nói cái chuyện… đó đó. {Ay} thấy sao?',
    ],
    chon: [
      {
        cau: 'Nói đi {an}. Để hoài, đám sen nó thuộc luôn rồi.',
        nhan: 'tinh',
        thoai: ['A (cười): Ừ. Sen còn chịu nghe thì chắc {b} cũng chịu.'],
        lam: [
          ['quy', 'A', 'bạn', 12],
          ['vui', 'A', 8],
        ],
        ke: 'Bạn khuyên {a} nói thật lòng với {b}.',
      },
      {
        cau: 'Chắc chưa đâu {an}. Chờ thêm chút đi.',
        alt: 'im',
        nhan: 'im',
        thoai: ['A (thở dài): … Ừ. Để bữa khác.', '{A} thả một cánh sen xuống nước rồi đi về.'],
        lam: [
          ['quy', 'A', 'bạn', 4],
          ['vui', 'A', -6],
        ],
        ke: 'Bạn khuyên {a} khoan nói với {b}.',
      },
      {
        cau: '{Am} đi với {an} tới đó, đứng xa xa.',
        alt: 'nguoc',
        nhan: 'lieu',
        thoai: e =>
          e.x?.ok
            ? [
                'Bạn đứng xa xa. Không đủ xa.',
                '{B} nhìn thấy bạn trước khi kịp nghe hết câu. Câu trả lời ngắn hơn nó đáng ra phải ngắn.',
              ]
            : ['Có người đứng sau lưng, {a} nói được hết câu, không vấp chữ nào.', '{B} im một lúc. Rồi cười.'],
        lam: [['quy', 'A', 'bạn', 6]],
        ke: 'Bạn đi cùng {a} tới gặp {b}.',
      },
    ],
  },
  tuchoi: {
    n: 1,
    dang: ['nghi'],
    noi: 'cau',
    ten: 'Có người tính hỏi mượn tiền',
    canh: [
      'A (nghĩ): {As} tính tối nay hỏi mượn {b} {m}.',
      'A (lo): Mà {b} kỹ tính lắm. Mở miệng ra chắc bị từ chối. {Ay} có quen {b} không?',
    ],
    chon: [
      {
        cau: 'Để {am} nói với {b} giùm một tiếng.',
        alt: 'chovay',
        nhan: 'tin',
        thoai: ['Bạn tới gặp {b}, nói đúng ba câu, câu nào cũng thật.', 'Tối đó {b} đưa tiền cho {a}, có giấy, có ngày.'],
        lam: [
          ['quy', 'A', 'bạn', 16],
          ['vui', 'A', 14],
        ],
        ke: 'Bạn nói giúp, {b} cho {a} mượn {m}.',
      },
      {
        cau: 'Cứ hỏi thử đi {an}.',
        nhan: 'im',
        thoai: ['A: Ừ, thì thử.'],
        lam: [['quy', 'A', 'bạn', 4]],
        ke: 'Bạn khuyên {a} cứ thử hỏi mượn tiền {b}.',
      },
    ],
  },
  dong: {
    n: 1,
    dang: ['buon'],
    ten: 'Cửa cuốn kéo xuống nửa chừng',
    canh: [
      '{A} đứng trước {q}, tay giữ cửa cuốn, kéo xuống được một nửa.',
      'A (buồn): Hết hôm nay là {as} nghỉ bán. Lỗ hoài rồi {ay}.',
    ],
    chon: [
      {
        cau: 'Giảm giá một tuần đi {an}. {Am} đi kêu người ta tới.',
        alt: 'giam',
        nhan: 'lam',
        thoai: ['Bạn viết bảng, đứng ngay ngã ba, kêu từng người.', 'Tới tối {q} hết sạch đồ. Lời thì không có, mà ghế thì kín.'],
        lam: [
          ['quy', 'A', 'bạn', 24],
          ['vui', 'A', 20],
          ['khach', 'A', 12],
        ],
        ke: 'Bạn giúp {a} kéo khách về, {q} chưa phải đóng cửa.',
      },
      {
        cau: 'Để {am} đi hỏi vay giùm {an}.',
        alt: 'vay',
        nhan: 'tien',
        thoai: ['Bạn đi ba nhà. Nhà thứ ba gật đầu.', 'A (khóc): {As} không biết nói sao luôn {ay} ơi.'],
        lam: [
          ['quy', 'A', 'bạn', 22],
          ['vui', 'A', 14],
        ],
        ke: 'Bạn đi hỏi vay vốn giúp {a} giữ {q}.',
      },
      {
        cau: 'Nghỉ cũng được mà {an}. {An} mệt lắm rồi.',
        nhan: 'tin',
        thoai: ['{A} kéo nốt nửa cửa còn lại. Rồi ngồi xuống bậc thềm, lần đầu tiên trong ngày.'],
        lam: [
          ['quy', 'A', 'bạn', 12],
          ['vui', 'A', 10],
        ],
        ke: 'Bạn ngồi với {a} trong buổi tối {q} đóng cửa.',
      },
    ],
  },
  chia: {
    n: 1,
    dang: ['buon'],
    noi: 'cau',
    ten: 'Một mình ở cầu ao',
    canh: [
      'A (buồn): Tối nay {as} nói với {b} là thôi.',
      'A: Không phải hết thương. Mà mệt quá rồi. Hai người nói gì cũng thành cãi.',
    ],
    chon: [
      {
        cau: 'Lần cuối hai người ngồi ăn chung với nhau là hồi nào?',
        alt: 'khoan',
        nhan: 'hoa',
        thoai: [
          '{A} nghĩ rất lâu mà không nhớ ra.',
          'Tối đó có hai người ngồi ở quán, một tô phở, hai đôi đũa. Nói chuyện tới lúc chủ quán tắt đèn.',
        ],
        lam: [
          ['quy', 'A', 'bạn', 18],
          ['quy', 'B', 'bạn', 10],
        ],
        ke: 'Bạn khuyên {a} ngồi lại với {b}. Hai người không chia tay.',
      },
      {
        cau: 'Mệt vậy thì dừng lại cũng là thương.',
        nhan: 'tin',
        thoai: ['{A} gật đầu, thả tay ra khỏi lan can cầu.'],
        lam: [
          ['quy', 'A', 'bạn', 12],
          ['vui', 'A', 8],
        ],
        ke: 'Bạn nói với {a} là dừng lại cũng được.',
      },
    ],
  },
  nghi: {
    n: 1,
    dang: ['nghi'],
    ten: 'Có người muốn nghỉ việc',
    canh: ['A (thở dài): Mai {as} xin nghỉ ở {q}. Làm với {b} riết {as} thở không nổi.'],
    chon: [
      {
        cau: 'Nói thẳng với {b} trước đã. Chắc {b} không biết đâu.',
        alt: 'olai',
        nhan: 'hoa',
        thoai: ['Hai người nói chuyện sau giờ đóng cửa. Lúc đầu lớn tiếng, sau thì nhỏ dần.'],
        lam: [
          ['quy', 'A', 'bạn', 10],
          ['quy', 'B', 'bạn', 12],
        ],
        ke: 'Bạn khuyên {a} nói chuyện thẳng với {b} trước khi nghỉ việc.',
      },
      {
        cau: 'Nghỉ đi {an}. Sức khỏe là của mình.',
        nhan: 'lieu',
        thoai: ['A (cười): {Ay} nói câu đó y như người từng trải.'],
        lam: [
          ['quy', 'A', 'bạn', 12],
          ['quy', 'B', 'bạn', -4],
        ],
        ke: 'Bạn khuyên {a} nghỉ việc nếu thấy quá mệt.',
      },
    ],
  },
  mo2: {
    n: 1,
    dang: ['chi'],
    noi: 'ngatu',
    ten: 'Có người sắp mở quán',
    khi: e => e.who[0] !== byName.Vinh,
    canh: ['A (mừng): Nè {ay}! {As} gom đủ vốn rồi. Mai mở {k}!', 'A (lo): Mà… {ay} nghĩ có ai tới không?'],
    chon: [
      {
        cau: '{Am} là khách đầu tiên.',
        nhan: 'tin',
        thoai: ['A (mừng): Nhớ nghen! Ly đầu tiên khỏi trả tiền!'],
        lam: [
          ['quy', 'A', 'bạn', 16],
          ['vui', 'A', 16],
          ['khach', 'A', 4],
        ],
        ke: 'Bạn hứa làm vị khách đầu tiên của {a}.',
      },
      {
        cau: 'Khoan đã {an}. Giữ vốn thêm một thời gian đi.',
        alt: 'khong',
        nhan: 'tin',
        thoai: ['{A} nhìn xấp tiền trong tay, đếm lại, rồi cất vô túi trong.'],
        lam: [
          ['quy', 'A', 'bạn', 2],
          ['vui', 'A', -10],
        ],
        ke: 'Bạn khuyên {a} khoan mở quán.',
      },
    ],
  },
};
