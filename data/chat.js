// Bắt chuyện với bất kỳ ai ngoài đường. A là người đang đứng trước mặt bạn.
//   "A (vui): ..." là lời của A, "Bạn: ..." là lời của bạn, câu không có tên là lời dẫn. Nét mặt dùng được xem trong src/story/script.js.
//   {as} {ay} A xưng và gọi bạn, {am} {an} bạn xưng và gọi A, {a} tên A, {b} người được nhắc tới. Viết hoa {As} để đứng đầu câu.
//   {q} tên quán, {m} số tiền, {n} con số, {mong} điều A mong, {txt} lời đồn về bạn.
// Mỗi mục là một danh sách, máy chọn một câu. Câu có dấu | là nhiều câu nói liền nhau.

/* ---------- Chào ---------- */
export const CHAO = {
  // lần đầu gặp, theo tính cách nổi nhất: h hóng chuyện, n nóng, r rộng rãi, c cẩn thận, t tham vọng, d sĩ diện, m lãng mạn, s siêng, x hòa đồng
  dau: {
    tre: [
      'A (vui): {Ay} là người mới tới đi xe khách hả? Em là {a}!|A: Trong vali có gì vậy {ay}?',
      'A (nghĩ): Em chưa thấy {ay} bao giờ.|A (vui): Vậy là {ay} chưa thấy em luôn. Em tên {a}.',
    ],
    h: [
      'A (cười): A, {ay} đây rồi! Cả chợ nói về {ay} từ sáng tới giờ.|A: {As} là {a} nè. Cần biết gì cứ hỏi, {as} không giấu ai cái gì đâu.',
      'A (nhỏ): Khách nhà bà Sáu phải không? {As} là {a}. {Ay} tới có việc gì, nói {as} nghe đi, {as} kín miệng lắm.',
    ],
    n: [
      'A (lạnh): Nhìn gì? … À, khách mới.|A: {As} là {a}. Nóng tính có tiếng, mà chưa cắn ai.',
      'A: Đứng xích vô, xe chạy trúng bây giờ!|A: {As} là {a}. La vậy là lo cho {ay} đó.',
    ],
    r: [
      'A (vui): Tới hồi nào vậy? Ăn gì chưa? {As} là {a}.',
      'A (vui): Khách mới hả! {As} là {a}, thiếu gì cứ qua nhà {as} lấy.',
    ],
    c: [
      'A (nghĩ): Khách mới tới hả? Ban đêm nhớ gài cửa sổ nghen.|A: {As} là {a}.',
      'A: {As} là {a}. {Ay} đi đứng coi chừng, khúc này đường hay trơn.',
    ],
    t: [
      'A (cười): Chào {ay}! {As} là {a}. Nhớ cái tên này nghen, mai mốt khỏi phải hỏi lại.',
      'A (vui): Người ở nơi khác tới hả? Hay quá, {as} đang cần ý kiến người ngoài. {As} là {a}.',
    ],
    d: ['A: {As} là {a}. Chắc {ay} nghe tên rồi.', 'A (lạnh): Chào {ay}. {As} là {a}, ở đây ai cũng biết.'],
    m: [
      'A (cười): Đi bộ một mình mà nhìn trời, vậy là người dễ thương rồi. {As} là {a}.',
      'A (vui): Gió bữa nay đẹp ha. {As} là {a}.',
    ],
    s: [
      'A: Chào {ay}, {as} đang dở tay. {As} là {a}.|A (cười): Nói đi, tay {as} làm mà tai {as} vẫn nghe.',
      'A: {As} là {a}. Xin lỗi nghen, tay {as} dơ, khỏi bắt.',
    ],
    x: ['A (vui): Khách mới phải không? {As} là {a}. Đứng đây chơi chút đi, vội gì!'],
    it: ['A (im): … Chào {ay}.|A: {As} là {a}.', 'A (ngượng): Dạ… chào {ay}. {As} là {a}. … Vậy thôi.'],
  },
  than: [
    'A (vui): Mới nhắc {ay} xong đó, linh ghê!',
    'A (cười): Thấy cái dáng đi là {as} biết {ay} rồi.',
    'A (vui): Lại đây! {As} để dành chuyện cho {ay} từ sáng.',
    'A (cười): {Ay} đó hả? Đứng xích vô đây cho mát.',
  ],
  quen: [
    'A (vui): Lại gặp {ay} rồi.',
    'A: {Ay} đi đâu đó?',
    'A (cười): {Ay} đó hả? Ăn uống gì chưa?',
    'A: Bữa nay {ay} rảnh dữ ha.',
  ],
  la: ['A: Chào {ay}.', 'A: Ờ, {ay} trọ nhà bà Sáu.', 'A: Có chuyện gì không {ay}?'],
  gian: ['A (lạnh): … Có chuyện gì?', 'A (lạnh): {As} đang bận.', 'A (lạnh): Hôm trước {ay} nói gì, {as} còn nhớ đó.'],
  ghet: ['A (gắt): {As} không có gì để nói với {ay} hết.', 'A (lạnh): Đường rộng mà, {ay} đi bên kia giùm.'],
  sang: ['A (vui): Dậy sớm dữ {ay}!', 'A: Sáng sớm mát ha {ay}.'],
  trua: ['A: Trưa nắng vầy mà {ay} cũng đi hả?', 'A: Trưa rồi, ăn cơm chưa {ay}?'],
  toi: ['A: Tối rồi, {ay} chưa về hả?', 'A (cười): Đi hóng gió hả {ay}?'],
  mua: ['A: Mưa vầy mà {ay} không che gì hết hả?', 'A: Đứng vô đây kẻo ướt {ay}.'],
  buon: ['A (buồn): … Ừ. Chào {ay}.', 'A (thở dài): {Ay} đó hả.'],
  don: ['A (nhỏ): Nè, {as} nghe nói {txt}. Thiệt hả {ay}?', 'A (cười): Nghe đồn {txt}. Cả xóm biết rồi đó {ay}.'],
};

/* ---------- Dạo này sao rồi ---------- */
export const HOI = ['Dạo này {an} sao rồi?', '{An} khỏe không?', 'Bữa nay {an} thấy trong người sao?'];
export const SAO = {
  om: ['A (buồn): Đầu nặng như đội cái cối. Mong mau khỏe thôi {ay}.'],
  lo: [
    'A (thở dài): Lỗ {n} ngày liền rồi {ay} ơi. Mở cửa thì lỗ, đóng cửa thì buồn.',
    'A (lo): {Q} ế quá. {As} đếm ghế trống riết thuộc luôn.',
  ],
  dong: ['A (buồn): Đi ngang chỗ quán cũ là {as} nhìn qua bên kia đường.'],
  cuoi: [
    'A (lo): Lo đám cưới với {b} chớ gì nữa. {As} ngủ mà mơ thấy bàn tiệc thiếu ghế.',
    'A (cười): Sắp cưới rồi mà coi bộ {as} với {b} cưới cái danh sách không à.',
  ],
  gian: [
    'A (giận): Đừng có nhắc tên {b} trước mặt {as}!',
    'A (lạnh): Bình thường. Miễn đừng gặp {b} là bình thường.',
    'A (thở dài): Còn chuyện với {b} chưa xong. Nghĩ tới là mất ngủ.',
  ],
  no: ['A (lo): Còn thiếu {b} {m}. Thấy {b} đầu đường là {as} quẹo vô hẻm.', 'A (thở dài): Nợ {b} {m} mà tới giờ chưa gom đủ.'],
  that: [
    'A (buồn): Đang kiếm việc. Sáng nào cũng dậy sớm, mà dậy rồi không biết đi đâu.',
    'A (nghĩ): Chưa có chỗ làm. Ai hỏi {as} cũng nói là "đang tính".',
  ],
  thuong: [
    'A (ngượng): Dạo này… {as} hay đi ngang chỗ {b}. Đừng có cười!',
    'A (ngượng): Bình thường mà. Ủa, bữa nay {ay} có thấy {b} đi đâu không?',
  ],
  vui: [
    'A (cười): Ngon lành! Mấy bữa nay làm gì cũng trúng.',
    'A (vui): Vui chớ. Mà vui quá cũng sợ, sợ mai hết vui.',
    'A (cười): Ngủ ngon, ăn ngon, không ai đòi nợ. Vậy là nhất rồi.',
  ],
  buon: [
    'A (buồn): Không sao. … Nói vậy chớ cũng có sao.',
    'A (thở dài): Mấy bữa nay {as} thấy trong lòng nặng nặng. Không biết tại cái gì.',
  ],
  mong: [
    'A: Cũng vậy thôi. {As} chỉ mong {mong}.',
    'A (nghĩ): Bình thường {ay}. Có một điều {as} mong hoài: {mong}.',
    'A (cười): Hỏi thiệt thì nói thiệt, {as} ước {mong}. Còn lại sao cũng được.',
  ],
};
/* Bạn đáp lại. viec: nhận lời giúp (hoa làm hòa, no xin khất, viec tìm việc, y dò ý). phut: mất bao nhiêu phút */
export const DAP = {
  gian: [
    {
      cau: 'Để {am} nói với {b} một tiếng nghen.',
      viec: 'hoa',
      thoai: [
        'A (nghĩ): … Tùy {ay}. {As} không có nhờ đó nghen.|Vậy là {a} đã nhờ rồi đó.',
        'A (thở dài): Nói thì nói. Mà đừng nói là {as} mất ngủ.',
      ],
    },
    { cau: 'Kệ đi {an}, giận chi cho mệt.', quy: 2, thoai: ['A (lạnh): Nói thì dễ.'] },
  ],
  no: [
    {
      cau: 'Để {am} xin {b} cho khất thêm ít bữa.',
      viec: 'no',
      thoai: ['A (mừng): Được vậy thì quý quá. {As} ngại mở miệng lắm.'],
    },
    {
      cau: '{Am} trả giùm {an} trước, khi nào có thì đưa lại.',
      tra: 1,
      quy: 26,
      vui: 22,
      thoai: ['A (khóc): Trời ơi {ay}… {As} nhớ. {As} nhớ kỹ.'],
    },
  ],
  that: [
    {
      cau: 'Để {am} đi hỏi chỗ làm giùm {an}.',
      viec: 'viec',
      thoai: ['A (mừng): Thiệt hả? {As} làm gì cũng được, miễn đừng bắt {as} hát.'],
    },
    {
      cau: 'Chưa có thì nghỉ ngơi đã {an}.',
      quy: 4,
      vui: 4,
      thoai: ['A (cười): Nghỉ riết {as} rành từng con kiến trong nhà rồi.'],
    },
  ],
  thuong: [
    {
      cau: 'Để {am} dò ý {b} giùm cho.',
      viec: 'y',
      thoai: ['A (ngượng): Dò khéo khéo nghen! Đừng nói tên {as}! Mà… nếu {b} hỏi thì nói cũng được.'],
    },
    { cau: 'Thương thì nói đi {an}, để dành chi.', quy: 5, thoai: ['A (ngượng): Nói… mai nói. Bữa nay áo {as} xấu.'] },
  ],
  lo: [
    {
      cau: 'Để {am} ra ngã ba kêu người ta tới.',
      phut: 60,
      khach: 9,
      quy: 16,
      vui: 14,
      thoai: [
        'Bạn đứng ngã ba một tiếng đồng hồ, kêu khan cả cổ.|A (mừng): Có người tới! Bốn người! À không, năm!',
        'Bạn viết tấm bảng: "Hôm nay {q} dễ thương hơn hôm qua". Có người dừng lại đọc, rồi có người bước vô.',
      ],
    },
    { cau: 'Ngày nào cũng có ngày ế mà {an}.', quy: 3, thoai: ['A (thở dài): Ừ. Mong là vậy.'] },
  ],
  buon: [
    {
      cau: 'Ngồi xuống đây với {am} một lát.',
      phut: 20,
      quy: 12,
      vui: 16,
      thoai: [
        'Hai người ngồi im một hồi. Không ai nói gì mà vẫn đỡ hơn.|A (cười): … Cảm ơn {ay}. Lạ ghê, chưa nói gì mà nhẹ rồi.',
        'Bạn ngồi nghe {a} kể, từ chuyện này lan qua chuyện khác. Lâu lâu gật đầu một cái.|A: Nói ra hết rồi. Nhẹ.',
      ],
    },
    { cau: 'Rồi cũng qua thôi {an}.', quy: 3, vui: 3, thoai: ['A: Ừ. Ai cũng nói vậy.'] },
  ],
  mong: [
    {
      cau: '{Am} tin là được mà.',
      quy: 5,
      vui: 5,
      thoai: [
        'A (cười): {Ay} nói nghe chắc chắn ghê. {As} mượn đỡ cái chắc chắn đó nghen.',
        'A (vui): Có người tin thì đỡ sợ hơn chút.',
      ],
    },
    {
      cau: 'Sao {an} không làm luôn đi?',
      quy: 2,
      thoai: ['A (nghĩ): … Ờ. Ừ ha. Sao không ta?', 'A (cười): Dễ vậy thì {as} làm từ hồi {ay} chưa đẻ.'],
    },
  ],
};
DAP.dong = DAP.om = DAP.buon;

/* ---------- Chuyện mới ---------- */
export const HOI_TIN = [
  'Có chuyện gì mới không {an}?',
  'Bữa nay trong xóm có gì vui không {an}?',
  '{An} có nghe chuyện gì không?',
];
export const DAN_TIN = ['A (nhỏ): {tin}', 'A (nhỏ): Nói nhỏ thôi nghen. {tin}', 'A: Có. {tin}'];
export const HET_TIN = {
  h: [
    'A (buồn): Bữa nay yên quá. {As} đi hai vòng chợ mà không nghe được gì.',
    'A (thở dài): Hết rồi. Còn chuyện nào {ay} biết thì kể {as} nghe đi!',
  ],
  kin: ['A (lạnh): Có mà {as} không kể. Chuyện người ta mà.', 'A: {As} không hay để ý chuyện người khác.'],
  thuong: ['A: Không có gì mới. Vậy là tốt đó {ay}.', 'A (nghĩ): Không nghe gì hết. Để mai coi sao.'],
};

/* ---------- Kể lại, đính chính ---------- */
export const KE_LAI = {
  mo: ['Kể cho {an} nghe một chuyện.', '{An} nghe chuyện này chưa?'],
  xau: ['A (nhỏ): Trời đất. Thiệt hả?', 'A (nghĩ): Hèn chi mấy bữa nay thấy lạ lạ.', 'A: Vậy sao. … Mà {ay} nghe ai nói vậy?'],
  xau_h: ['A (mừng): Trời ơi! Đứng đó nghen, {as} đi hỏi thêm!', 'A (mừng): {As} biết liền mà! {As} nói từ đầu rồi!'],
  xau_c: ['A (nghiêm): {Ay} thấy tận mắt không? Không thấy thì đừng kể nữa.'],
  tot: ['A (vui): Vậy hả! Nghe mà vui lây.', 'A (cười): Có vậy chớ. Chuyện vầy thì kể hoài cũng được.'],
  veho: ['A (thở dài): … Ờ. Thì cũng có chuyện đó.|A: Cảm ơn {ay} nói thẳng với {as}, chớ người ta toàn nói sau lưng.'],
  doi: [
    'A (giận): Ai nói?! Làm gì có chuyện đó!|A (thở dài): … Mà cảm ơn {ay}. {Ay} là người đầu tiên hỏi thẳng {as}.',
    'A (buồn): Không có. Không hề có.|A: Hèn chi mấy bữa nay ai gặp {as} cũng nhìn kỳ kỳ.',
  ],
};
export const CHINH = {
  cau: 'Chuyện người ta đồn về {b} là không có đâu {an}.',
  thoai: [
    'A (ngượng): Vậy hả? … Mà {as} lỡ kể cho ba người rồi.|A: Thôi để {as} đi kể lại. Chuyện này đi chậm hơn, mà cũng phải đi.',
    'A (nghĩ): {Ay} hỏi tận nơi rồi hả? Ừ, vậy thì {as} tin {ay}.',
  ],
};

/* ---------- Việc nhận lời giúp. A bây giờ là người thứ hai, {b} là người đã nhờ ---------- */
export const VIEC = {
  hoa: {
    ten: 'Nói giúp cho {b} với {a} làm hòa',
    cau: 'Chuyện {an} với {b}… {am} nói một câu được không?',
    duoc: [
      'A (lạnh): Nói gì thì nói đi.|Bạn: {B} mất ngủ mấy bữa rồi đó {an}.|A (nghĩ): … Mất ngủ thiệt hả?|A (thở dài): Thôi. Nói với {b} là {as} bỏ qua. Mà {b} phải chào trước đó.',
      'Bạn: Hai người giận nhau chuyện gì, {an} còn nhớ không?|A (nghĩ): Nhớ chớ! Tại… Tại cái chuyện… Ờ.|A (cười): Ờ ha. Thôi, huề.',
    ],
    hong: ['A (giận): {Ay} mới tới, đừng xen vô chuyện này!', 'A (lạnh): Chưa. Để {as} nguôi đã. Mai rồi nói.'],
    ke: 'Bạn nói giúp, {a} và {b} làm hòa.',
  },
  no: {
    ten: 'Xin {a} cho {b} khất nợ',
    cau: 'Tiền của {b}, {an} cho khất thêm ít bữa được không?',
    duoc: [
      'A (nghĩ): {B} nhờ {ay} nói hả? Sao không tự qua?|Bạn: Dạ, ngại.|A (thở dài): Ừ, thì thêm mười ngày. Mà nói {b} ghé uống nước, đừng quẹo vô hẻm nữa.',
    ],
    hong: ['A (lạnh): Khất hoài. {As} cũng có chỗ phải trả chớ.', 'A (nghiêm): Để {b} tự nói với {as}.'],
    ke: 'Bạn xin {a} cho {b} khất nợ thêm mười ngày.',
  },
  viec: {
    ten: 'Tìm việc giúp {b}',
    cau: 'Chỗ {an} có cần thêm người không? {B} đang tìm việc.',
    duoc: [
      'A (nghĩ): {B} hả? Có siêng không?|Bạn: Dạ, sáng nào cũng dậy sớm mà chưa biết đi đâu.|A (cười): Vậy mai qua đây mà đi. {As} trả lương tuần.',
    ],
    hong: ['A (thở dài): Quán đang ế, nuôi thêm người không nổi {ay} ơi.', 'A: Đang đủ người rồi. Có gì {as} nhắn.'],
    ke: 'Bạn xin được cho {b} một chỗ làm với {a}.',
  },
  y: {
    ten: 'Dò ý {a} giúp {b}',
    cau: 'Hỏi thiệt {an} nghen. {An} thấy {b} sao?',
    duoc: [
      'A (ngượng): {B} hả? Thì… cũng được. Cũng dễ thương. Ủa mà sao {ay} hỏi?|Tai {a} đỏ lên từng chút một.',
      'A (cười): {B} nhờ {ay} hỏi phải không? … Nói với {b} là tự qua đây mà hỏi.',
    ],
    hong: ['A: {B} hả? Tốt mà. Như người nhà vậy đó.|"Như người nhà". Bạn nghĩ coi nên kể lại câu này sao cho nhẹ.'],
    ke: 'Bạn dò ý {a} giúp {b}.',
  },
};
/* Quay về báo cho người nhờ dò ý. A là người nhờ, {b} là người được thương */
export const BAO = {
  cau: 'Chuyện {b} đó, {am} hỏi rồi.',
  co: [
    'A (sợ): Sao? Sao? Nói lẹ đi!|Bạn: {B} nói {an} tự qua mà hỏi.|A (mừng): … Trời ơi. Áo này được không? Tóc {as} được không?|Mười phút sau, có hai người đứng nói chuyện dưới gốc cây đa, đứng hơi xa mà cười hơi nhiều.',
  ],
  khong: [
    'A (sợ): Sao rồi?|Bạn: {B} coi {an} như người nhà.|A (buồn): … Ừ. Người nhà. Cũng là được ngồi chung mâm.|{a} cười, mà cười chậm.',
  ],
};

/* ---------- Mua đồ. Chìa khóa là loại quán ---------- */
export const MUA = {
  pho: {
    cau: 'Cho {am} một tô.',
    an: 1,
    thoai: [
      'Tô phở nóng tới mức phải đợi. Trong lúc đợi, bạn nghe được chuyện của ba cái bàn.',
      'Nước lèo ngọt, hành trần giòn. Bạn húp tới đáy tô rồi mới nhớ là mình chưa đói.',
    ],
  },
  com: {
    cau: 'Cho {am} một dĩa cơm tấm.',
    an: 1,
    thoai: ['Sườn còn cháy cạnh, mỡ hành chảy xuống cơm. Người ngồi kế nhìn dĩa của bạn rồi kêu thêm một dĩa.'],
  },
  banhmi: { cau: 'Cho {am} một ổ.', do: 'banhmi', thoai: ['A: Nóng đó, cầm hai tay nghen.'] },
  caphe: { cau: 'Cho {am} một ly đem đi.', do: 'caphe', thoai: ['A: Phin này nhỏ giọt lâu lắm. Mà cái gì ngon cũng lâu.'] },
  trasua: {
    cau: 'Cho {am} ly nào lạ lạ.',
    do: 'trasua',
    thoai: ['A (vui): Món mới nè: trà sữa vị khoai môn nướng! {Ay} là người thứ hai uống. Người thứ nhất là {as}.'],
  },
  che: { cau: 'Cho {am} một bịch chè.', do: 'che', thoai: ['A (vui): Nhiều nước cốt dừa nghen!'] },
  taphoa: { cau: 'Bán cho {am} bịch kẹo.', do: 'keo', thoai: ['A: Mua cho con nít hả? {As} lựa bịch mới cho.'] },
  thuoc: {
    cau: 'Bán cho {am} chai dầu gió.',
    do: 'dau',
    thoai: ['A: Bôi ngoài da thôi nghen. {As} nhắc vậy tại có người uống rồi.'],
  },
  toc: {
    cau: 'Cắt cho {am} kiểu khác đi.',
    toc: 1,
    thoai: ['A (vui): Ngồi yên nghen. Cắt mà nói chuyện là lệch đó. {As} nói thôi, {ay} đừng nói.'],
  },
  may: { cau: 'Có áo màu khác không {an}?', ao: 1, thoai: ['A: Vóc {ay} mặc áo may sẵn là vừa. Đưa tay ra {as} đo.'] },
  suaxe: {
    cau: 'Cho {am} thuê chiếc xe đạp.',
    xe: 1,
    thoai: ['A: Xe cũ mà thắng ăn. Đi mấy bữa cũng được, đừng chạy xuống ao là {as} mừng rồi.'],
  },
  net: { cau: 'Chơi một ván.', choi: 1, thoai: ['Bạn ngồi vô máy số ba. Ghế còn ấm.'] },
  vatlieu: null,
  rau: { cau: 'Bán cho {am} bó rau.', do: 'rau', thoai: ['A (vui): Tặng thêm cọng hành nè!'] },
  ca: { cau: 'Lựa cho {am} con cá.', do: 'ca', thoai: ['A (vui): Con này mới hồi nãy còn chửi {as} đó. Tươi khỏi nói!'] },
  thit: { cau: 'Cân cho {am} ký thịt.', do: 'thit', thoai: ['Con dao đi ba đường, không thừa một miếng.'] },
  traicay: {
    cau: 'Lựa cho {am} bịch trái cây.',
    do: 'traicay',
    thoai: ['{a} gõ vô trái dưa, nghiêng đầu nghe, rồi lắc đầu, gõ trái kế bên.'],
  },
  trau: {
    cau: 'Têm cho {am} một miếng trầu.',
    do: 'trau',
    thoai: ['A (cười): {Ay} ăn hả? Không hả? Vậy là đem đi lấy lòng ai rồi.'],
  },
};
export const KIEU_TOC = {
  ngan: 'Cắt ngắn',
  dinh: 'Dựng lên',
  bob: 'Ngang vai',
  dai: 'Để dài',
  duoi: 'Cột đuôi gà',
  bui: 'Búi lên',
};
export const MAU_AO = {
  '#d8377a': 'Màu hoa giấy',
  '#f2c14e': 'Màu nghệ',
  '#2b8f8a': 'Màu lá sen',
  '#e8743b': 'Màu gạch',
  '#5f7fd0': 'Màu mực',
  '#f5efe2': 'Màu gạo',
};

/* ---------- Làm công một buổi. loai, mon, viec giống các trò trong data/games.js ---------- */
const CAN = (ten, viec) => ({ loai: 'canh', ten, viec, lan: 5, dat: 0.5 });
export const LAM = {
  hoi: ['Chỗ {an} có cần người phụ không?', 'Cho {am} làm phụ một buổi nghen {an}.'],
  nhan: ['A (mừng): Có chớ! Đang thiếu tay đây. Vô liền!', 'A: Được. Làm tới đâu {as} trả tới đó.'],
  gioi: [
    'A (cười): Coi bộ {ay} làm nghề này được đó! Tiền công nè, cầm đi.',
    'A (vui): Chưa thấy ai mới vô mà lanh vậy. Nè, {as} đưa thêm chút.',
  ],
  vua: ['A: Ừ, tạm. Lần đầu mà. Tiền công nè.'],
  do: [
    'A (thở dài): … Thôi, nghỉ tay đi {ay}. Tiền công nè, trừ hai cái tô.',
    'A (cười): Không sao. Hồi {as} mới làm còn tệ hơn. Cầm đỡ nè.',
  ],
  tro: {
    pho: { loai: 'nho', ten: 'Bưng phở giờ đông', mon: 'pho', dat: 0.5 },
    com: { loai: 'nho', ten: 'Bưng cơm trưa', mon: 'com', dat: 0.5 },
    caphe: { loai: 'nho', ten: 'Nhớ nước của khách', mon: 'nuoc', dat: 0.5 },
    trasua: { loai: 'nho', ten: 'Nhớ topping', mon: 'trasua', dat: 0.5 },
    che: { loai: 'nho', ten: 'Múc chè', mon: 'che', dat: 0.5 },
    taphoa: { loai: 'nho', ten: 'Lấy hàng cho khách', mon: 'taphoa', dat: 0.5 },
    thuoc: { loai: 'nho', ten: 'Đưa đúng thuốc', mon: 'thuoc', dat: 0.5 },
    banhmi: CAN('Canh lò bánh mì', 'Mở lò'),
    may: CAN('Luồn kim', 'Luồn'),
    toc: CAN('Phụ gội đầu', 'Xả nước'),
    suaxe: CAN('Siết ốc', 'Siết'),
    net: CAN('Bấm dây mạng', 'Bấm'),
    vatlieu: CAN('Vác bao xi măng', 'Giữ thăng bằng'),
    rau: CAN('Cân rau', 'Dừng cân'),
    ca: CAN('Bắt cá trong thau', 'Chụp'),
    thit: CAN('Cân thịt', 'Dừng cân'),
    traicay: CAN('Gõ dưa', 'Gõ'),
    trau: CAN('Têm trầu', 'Gấp lá'),
  },
};

/* ---------- Phụ một tay, theo việc người ta làm ---------- */
export const PHU = {
  hoi: ['{An} cần phụ gì không?', 'Để {am} phụ {an} một tay.'],
  hs: [
    'Bạn giải giùm {a} hai bài toán. Một bài chắc là đúng.|A (vui): Cô mà hỏi thì em nói em tự làm nghen!',
    '{a} nhờ bạn cầm đầu kia sợi dây. Ba mươi phút sau bạn mới biết là mình đang chơi, không phải đang phụ.',
  ],
  huu: [
    'Bạn xỏ kim giùm {a}. Cây kim không khó, khó là câu chuyện đi kèm.|A (cười): Mai qua nữa nghen, còn cái áo thứ hai.',
    'Bạn khiêng chậu mai từ góc này qua góc kia, rồi khiêng về chỗ cũ.|A (vui): Ờ, để vậy đẹp hơn thiệt.',
  ],
  ruong: ['Bạn nhổ cỏ chung với {a} một luống. {a} nhổ xong ba luống.|A (cười): Không sao, cỏ nó chờ được.'],
  ho: [
    'Bạn chuyền gạch cho {a}, từng viên một, tới lúc hết biết tay mình ở đâu.|A (vui): Mai mà nhấc không nổi cái chén là bình thường nghen!',
  ],
  moc: ['Bạn giữ đầu tấm ván cho {a} cưa. Mùi gỗ mới bay khắp hẻm.|A: Giữ chắc vậy là có nghề đó.'],
  veso: ['Bạn cầm giùm nửa xấp vé số, đi chung một vòng, mời được bốn người.|A (vui): Bằng nửa buổi của {as} rồi đó!'],
  om: [
    'Bạn phụ lau xe. {a} lau tới đâu kể chuyện tới đó, nên lau rất lâu.|A (cười): Mai mốt {ay} đi đâu, {as} chở miễn phí một cuốc.',
  ],
  lai: ['Bạn phụ chằng lại đống hàng trên thùng xe.|A: Chắc. Chạy tới tỉnh cũng không xê dịch.'],
  yta: ['Bạn xếp lại tủ thuốc theo ngày hết hạn, bỏ ra được một bịch.|A (cười): Việc này {as} hẹn với mình hai tháng rồi.'],
  gv: [
    'Bạn cắt giùm hai mươi bông hoa giấy cho lớp học. Mười chín bông giống nhau.|A (cười): Bông thứ hai mươi để {as} dán chính giữa.',
  ],
  to: [
    'Bạn đi dán giùm {a} năm tờ thông báo, tờ nào cũng được dặn là phải thẳng.|A (nghiêm): Tờ thứ ba nghiêng hai độ. Mà thôi, được.',
  ],
  phuong: [
    'Bạn xếp hồ sơ theo chữ cái giùm {a}. Họ Nguyễn chiếm nguyên một cái bàn.|A (thở dài): Cảm ơn {ay}. Đó mới là tủ thứ nhất.',
  ],
  canh: [
    'Bạn đi một vòng coi khóa cửa chung với {a}. Mọi thứ đều bình thường.|A (vui): Bình thường là kết quả tốt nhất đó {ay}.',
  ],
  buudien: ['Bạn chạy bộ giao giùm {a} ba gói hàng gần chợ.|A (cười): Đúng nhà hết trơn! Có người làm hai năm còn lộn.'],
  tudo: [
    '{a} nhờ bạn coi giùm cái đang làm dở rồi nói thiệt lòng. Bạn nói thiệt lòng, có chọn chữ.|A (nghĩ): … Ừ. Khúc giữa dở thiệt.',
  ],
  noitro: ['Bạn phụ {a} lặt rau. Lặt hết rổ rau là biết hết chuyện của ba nhà kế bên.|A (cười): Ở lại ăn cơm luôn không?'],
  that: ['Bạn ngồi coi giùm {a} tờ đơn xin việc, gạch bớt một nửa.|A (cười): Ngắn vầy mà nghe giống {as} hơn.'],
  dinh: ['Bạn quét lá sân đình với {a}. Quét xong thì gió đổ xuống một lớp lá mới.|A (cười): Mai còn việc để làm. Vậy là tốt.'],
  /* người ở các vùng quanh Phố Cũ */
  do: [
    'Bạn tát nước trong đò với {a}. Tát tới gáo thứ bốn mươi thì {a} bắt đầu kể chuyện hồi đó.|A (cười): Đò khô rồi. Chuyện thì chưa hết đâu.',
  ],
  bun: [
    'Bạn rửa giùm {a} hai mươi cái tô. Tô thứ mười chín mới sạch bằng tô thứ nhất của {a}.|A (vui): Ngồi xuống ăn một tô đã rồi đi.',
  ],
  ghe: ['Bạn trét chai vô mấy kẽ ván với {a}. Tay bạn dính chai, tóc bạn cũng dính chai.|A: Ghe này nổi được là có phần {ay}.'],
  chup: [
    'Bạn cầm giùm {a} tấm giấy bạc hắt nắng, đứng yên mười phút.|A (nghĩ): … Con cò bay mất rồi. Mà hình {ay} cầm giấy bạc cũng đẹp.',
  ],
  truongga: [
    'Bạn lau chùm chìa khóa với {a}. Hai mươi mốt chìa, {a} nhớ hết chìa nào mở cửa nào.|A (vui): Chìa số bảy là phòng chờ. Mà phòng chờ có khóa bao giờ đâu.',
  ],
  giat: ['Bạn vắt giùm {a} cái mền, mỗi người một đầu, vặn ngược nhau.|A (cười): Vặn cùng chiều thì có mà vắt tới tối.'],
  mia: ['Bạn ôm mía ra đường với {a}, mỗi chuyến mười cây. Lá mía cắt nhẹ mà nhớ lâu.|A: Bữa sau mặc áo tay dài nghen.'],
  gac: ['Bạn lau cái chuông báo tàu với {a}. Chuông sáng tới mức soi được mặt.|A (nghĩ): Lỡ mai có tàu thì sao. Phải sạch chớ.'],
  nuocmia: ['Bạn quay máy ép giùm {a}. Quay nhanh thì văng, quay chậm thì tắt.|A (vui): Ly này của {ay}. Ép hai lần luôn!'],
  sao: ['Bạn đảo chè trong chảo với {a}, bằng tay không, nóng vừa đủ để không dám dừng.|A: Ngửi tay đi. Mùi đó ba ngày mới hết.'],
  hai: [
    'Bạn hái chè cạnh {a}. {a} được một gùi, bạn được một nắm.|A (cười): Nắm của {ay} hái đúng hai lá một tôm. Vậy là biết hái rồi.',
  ],
  sen: ['Bạn xếp sen vô thúng giùm {a}, bông quay ra ngoài, lá lót bên dưới.|A (vui): Khéo vậy thì mai xuống đầm luôn đi!'],
  vit: ['Bạn lùa vịt về chuồng với {a}. Bạn đi đằng này thì vịt đi đằng kia.|A (cười): Đừng rượt. Đứng im là tụi nó tự lại.'],
  su: ['Bạn quét sân chùa. Thầy không nói gì, chỉ đem ra cho bạn một ly nước.|A: Quét được một nửa cũng là sạch.'],
  tieu: [
    'Bạn xếp dép trước thềm chùa với {a}. Có một chiếc không thành đôi.|A (nhỏ): Của em đó. Chiếc kia em giấu để khỏi phải đi hái củi.',
  ],
  dan: ['Bạn chuốt nan với {a}. Nan của {a} đều như kẻ, nan của bạn thì có cá tính.|A (cười): Để đan cái rổ xài trong nhà.'],
  lo: [
    'Bạn chụm củi cho lò với {a}, mười phút một thanh, không được nói chuyện lớn tiếng.|A (nghiêm): Lửa mà giật mình là gốm nứt.',
  ],
  men: ['Bạn khuấy men giùm {a}, một chiều, không được đổi tay.|A (vui): Khuấy tới mỏi vậy là màu lên đẹp lắm.'],
  gom: ['Bạn nhồi đất với {a}. Đất nguội, nặng, rồi mềm ra lúc nào không hay.|A: Đất chịu tay {ay} rồi đó.'],
  hang: ['Bạn khiêng hàng, xếp lại sạp giùm {a}. Trái lớn để trước, trái ngọt để trong.|A (cười): Người ta mua bằng mắt mà.'],
  den: [
    'Bạn lau tấm kính trên ngọn đèn với {a}. Bên ngoài là biển, bên trong là hai người thở hụt hơi.|A: Sạch một tấc là sáng thêm một dặm.',
  ],
  bien: ['Bạn cuốn dây neo với {a}, vòng nào chồng vòng đó.|A (vui): Đêm ra khơi mà dây rối là có chuyện liền. Cảm ơn nghen.'],
  luoi: [
    'Bạn vá lưới cạnh {a}. {a} vá mười mắt thì bạn vá một mắt, mà mắt đó rất chắc.|A (cười): Con cá nào dính mắt đó là hết đường về.',
  ],
  mam: ['Bạn khuấy chum mắm với {a}, nín thở được tới vòng thứ ba.|A (cười): Tháng sau hết hôi, qua năm là thơm.'],
  dien: ['Bạn giữ thang cho {a}. Bóng đèn đường chớp hai cái rồi sáng.|A (vui): Đó, tối nay cả khúc này khỏi vấp.'],
  ysi: [
    'Bạn ghi sổ giùm {a} đi đo huyết áp ba nhà. Nhà nào cũng nói tại mới leo cầu thang.|A (nghĩ): Mà xóm này đâu có nhà nào có lầu.',
  ],
  mg: ['Bạn cắt giùm {a} ba chục con cá giấy. Có con có chân, con nít nói vậy mới lạ.|A (cười): Vậy là đủ một cái biển.'],
  tuxa: ['Bạn ngồi canh cuộc họp giùm {a} để {a} chạy đi tắt nồi cơm.|A: Có ai hỏi gì hông? … Hông hả. Vậy là họp tốt.'],
  lam: ['Bạn lau bàn, xếp ghế phụ {a}. Ghế nhựa đỏ, xếp mười cái một chồng.|A (vui): Đỡ ghê! Để {as} rót cho {ay} ly trà đá.'],
};

/* ---------- Tặng quà ---------- */
export const TANG = {
  mo: 'Tặng {an} cái này.',
  thich: ['A (mừng): Cho {as} thiệt hả? Trời ơi, đúng món {as} thích!', 'A (vui): Sao {ay} biết hay vậy! {As} cảm ơn nghen.'],
  thuong: ['A (cười): {Ay} chu đáo ghê. {As} cảm ơn.', 'A: Ủa, cho {as} hả? Vậy {as} nhận nghen.'],
  gian: ['A (lạnh): … Để đó đi.|Một lát sau, {a} vẫn cầm món quà lên.'],
};
export const CHAO_VE = ['Thôi, {am} đi nghen.', '{Am} đi tiếp đây.', 'Bữa khác nói tiếp nghen {an}.'];
export const DI = {
  vui: ['A (vẫy): Ừ, đi đi {ay}. Mai gặp!', 'A (vẫy): Rảnh ghé chơi nghen!'],
  thuong: ['A: Ừ.', 'A: Đi cẩn thận nghen {ay}.'],
  lanh: ['A (lạnh): Ừ.'],
};
