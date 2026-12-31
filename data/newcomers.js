// Người ở tám vùng quanh Phố Cũ. Họ sống theo giờ giấc riêng ghi ở đây, không dính vào chuyện vay nợ, cãi nhau của Phố Cũ.
//
// Mỗi vùng có:
//   nha    cửa nhà ở đâu: [u, v]. Riêng Xóm Mới thì nhà mọc dần, xem src/world/regions/plots.js
//   cho    chỗ đứng: [u, v, quay mặt hướng nào, dáng, độ cao ghế]. Hướng: 0 nam, 1.57 đông, 3.14 bắc, -1.57 tây.
//          Tên các dáng xem trong src/world/poses.js. Dáng 'an' là không thấy trên đường nữa.
//   nguoi  mỗi người hai dòng. Dòng một: tên gọi|họ tên|giới|tuổi|việc|nhà|tính cách|vài nét|mong muốn (như data/residents.js).
//          Dòng hai: mấy giờ thì ra chỗ nào, đang làm gì. "nha" là về nhà.
//   tin    những điều họ kể khi bạn hỏi có chuyện gì mới. Cách viết như trong data/chat.js
export const VILLAGES = {
  song: {
    nha: { a: [-1.55, -4.2], b: [-1.55, 4.4], c: [-1.55, -8.8], d: [-14.75, 13.16], e: [-1.55, 9.4] },
    cho: {
      do: [8.9, 0.3, 0],
      be: [7.2, -0.2, 1.57, 'chi'],
      phuong: [4.9, -4.8, 1.57, '', 0.19],
      ganh: [2.7, 3.5, -1.57, 'ban'],
      rua: [2.7, 4.6, -1.57, 'cay'],
      ghe: [5.55, 8.6, 1.57, 'bua'],
      trua: [4.9, 13, 1.57, '', 0.19],
      rau: [-8.6, 8.2, -1.57, 'cay'],
      chup: [5.4, -8.4, 1.57, 'dt'],
      hinh: [2.6, -10.4, -1.57, 'nghi'],
      gheda: [4.9, 9.2, 1.57, '', 0.19],
      ghedo: [4.9, 5.4, 1.57, '', 0.19],
      lancan: [5.55, 11.4, 1.57, 'khoanh'],
      xa: [-20.8, 0.8, -1.57, 'an'],
    },
    nguoi: `
Chú Sáu Đò|Võ Văn Sáu|m|57|do|a|r+x+s+|Chèo đò từ hồi bến này chưa có tên, câu nào cũng bắt đầu bằng "hồi đó".|Có người chịu học chèo đò
5 do Đang tát nước trong đò; 7 do Đang chờ khách sang sông; 11 phuong Đang ăn cơm dưới gốc phượng; 13 do Đang chờ khách sang sông; 18 ghedo Đang uống trà ngó dòng nước; 21 nha
Bé Ốc|Võ Thị Ốc|f|8|hs|a|t+x+c-|Con út chú Sáu, biết bơi trước khi biết đi.|Được chèo đò một mình
6 xa Đang học ở trường bên Phố Cũ; 11 be Đang đếm cá dưới cầu tàu; 13 rua Đang ngồi lựa sỏi đẹp; 16 be Đang đòi ba cho cầm mái chèo; 19 nha
Chị Diễm|Phan Ngọc Diễm|f|29|bun|b|s+x+h+|Nấu nồi nước lèo từ ba giờ sáng, nhớ mặt khách theo món.|Có chiếc ghe riêng để bán bún
5 ganh Đang múc bún cho khách; 11 rua Đang rửa tô; 12 nha; 15 ganh Đang bán bún chiều; 19 trua Đang ngồi nghỉ chân nhìn sông; 21 nha
*Chú Ngàn|Trịnh Văn Ngàn|m|51|ghe|c|s+n+x-|Nghe tiếng máy là biết ghe nhà ai, hư chỗ nào.|Đóng lại chiếc ghe của ba
6 ghe Đang vá ghe; 11 nha; 13 ghe Đang gõ lại mũi ghe; 17 lancan Đang đứng coi ghe về bến; 19 nha
*Thím Sương|Lý Thị Sương|f|47|noitro|c|r+h+|Trồng rau sau nhà, cho thì nhiều mà bán thì ít.|Chồng bớt hút thuốc
6 rau Đang tưới rau; 10 nha; 15 rau Đang nhổ cỏ luống rau; 18 nha
Khang|Trịnh Bảo Khang|m|16|hs|c|t+c-x+|Lặn giỏi, từng mò lên ba cái điện thoại của người ta.|Vô đội bơi của tỉnh
6 xa Đang học ở trường bên Phố Cũ; 12 nha; 14 lancan Đang canh con nước để nhảy xuống bơi; 16 ghe Đang phụ ba sửa ghe; 17 nha
Hiếu|Tôn Trung Hiếu|m|24|chup|e|m+t+d-|Chụp hình dạo bằng máy phim, ba ngày sau mới đưa hình.|Thấy hình mình chụp treo trong nhà người lạ
7 chup Đang chờ con cò quay mặt lại; 11 hinh Đang nhìn lại mấy tấm hình cũ; 13 nha; 15 chup Đang chụp nắng trên sông; 18 hinh Đang đợi trời tím thêm chút nữa; 20 nha
Bà Tám|Mạch Thị Tám|f|68|huu|d|h+r+x+|Ngồi bờ sông từ sáng, thuộc giờ của từng chiếc ghe.|Con trai về ăn Tết
6 gheda Đang ngồi đếm ghe qua lại; 11 nha; 14 gheda Đang ngồi hóng gió sông; 18 nha`,
    tin: [
      'A (nhỏ): Khúc sông phía bắc bỏ trống lâu rồi. Phường nói ai có ý hay thì cứ ký giấy mà làm.',
      'A: Men theo con đường này xuống phía nam là tới Xóm Chài. Tối đứng đây còn thấy cái đèn quét qua.',
      'A: Phía bắc người ta đang chia lô, kêu là Xóm Mới. Nhà chưa có mà đèn đường có rồi đó {ay}.',
      'A (cười): Muốn đi đâu xa thì đừng đi bộ. Mở bản đồ ra, bấm vô chỗ đó rồi kêu xe.',
      'A: Cần người phụ thì ở đây lúc nào cũng cần. {Ay} ra cầu tàu hỏi, làm một tiếng là có tiền một tiếng.',
    ],
  },
  ga: {
    nha: { a: [4.2, 6.7], b: [7.7, 6.7], c: [11.2, 12.9], d: [14.7, 12.9] },
    cho: {
      sanga: [-4.9, -5.1, -1.57],
      phongve: [-1.7, -8, 1.57],
      ghe: [5.37, -9.91, 0.6, '', 0.19],
      ghe2: [9.84, -4.88, -2.5, 'doc', 0.19],
      phoi: [6.2, 7.4, 0, 'mang'],
      giat: [9.8, 9.6, 3.14, 'cay'],
      chan: [-4, 1.6, -1.57, 'khoanh'],
      ray: [-5.6, -1.6, 3.14, 'nghi'],
      mia: [-11.5, 5, -1.57, 'cay'],
      mia2: [-11.4, 9.6, -1.57, 'khoanh'],
      xemia: [3.2, -2.2, 0, 'ban'],
      choi: [6.6, -5.9, 1.2, 'vui'],
      rau: [13.4, 8.4, -1.57, 'cay'],
      xa: [20.8, 0.8, 1.57, 'an'],
    },
    nguoi: `
Ông Rạng|Tạ Minh Rạng|m|66|truongga|a|c+d+m+|Trưởng ga cuối cùng, tới giờ vẫn giữ chùm chìa khóa.|Nghe lại một tiếng còi tàu
6 phongve Đang mở cửa phòng vé, dù không ai mua; 10 ghe Đang đọc báo trước ga; 12 nha; 15 sanga Đang đứng đợi trên sân ga; 18 ghe Đang ngồi coi đồng hồ nhà ga; 20 nha
Dì Hai|Tạ Thị Hai|f|54|noitro|a|r+h+|Em ông Rạng, hồi trước bán vé, còn nhớ giá từng ga.|Anh mình chịu nghỉ ngơi
7 rau Đang tưới cải; 10 nha; 16 ghe2 Đang ngồi vá áo; 18 nha
*Cô Mùi|Đặng Thị Mùi|f|48|giat|b|s+c+x-|Nhận giặt ủi cho nửa thị trấn, nhìn vết dơ là biết người ta ăn gì.|Chồng nói thiệt với mình
6 giat Đang giặt đồ; 9 phoi Đang phơi đồ; 12 nha; 14 phoi Đang thâu đồ khô; 17 nha
*Chú Lâm|Đặng Văn Lâm|m|50|mia|b|s+x-n-|Trồng mía bên kia đường ray, chiều nào cũng ngó theo hướng tàu chạy.|Đi tàu một lần cho biết
5 mia Đang chặt mía; 11 nha; 13 mia2 Đang đứng ngó đường ray; 14 mia Đang bó mía; 17 nha
*Anh Quyền|Hồ Quang Quyền|m|35|gac|c|c+s+|Gác cái chắn tàu đã chín năm không có tàu, ngày nào cũng lau.|Được bấm chuông báo tàu một lần
6 chan Đang gác chắn tàu; 11 nha; 13 chan Đang lau cái chuông báo tàu; 16 ray Đang đi dọc đường ray coi ốc; 18 chan Đang chờ tới giờ đổi ca, mà không có ai để đổi; 20 nha
*Chị Thúy|Cao Thị Thúy|f|33|nuocmia|c|x+s+r+|Bán nước mía trước ga, ép hai lần cho hết nước.|Có ngày bán hết sớm
8 xemia Đang ép nước mía; 12 nha; 13 xemia Đang rao nước mía; 18 nha
Bé Toa|Hồ Cao Toa|f|7|hs|c|x+t+|Đặt tên theo toa tàu số ba, nơi ba mẹ gặp nhau.|Lái tàu
6 xa Đang học ở trường bên Phố Cũ; 11 nha; 14 choi Đang chơi trò tàu hỏa một mình; 17 choi Đang xin làm hành khách của chính mình; 18 nha`,
    tin: [
      'A (nhỏ): Cái kho phía sau đường ray bỏ không mười năm. Ký giấy là được dùng, mà chưa ai dám ký.',
      'A: Đi dọc đường ray lên phía bắc là vô Rừng Tre. Nghe tiếng chuông thì cứ theo tiếng chuông.',
      'A: Xuống phía nam là Làng Gốm. Coi chừng đụng lu.',
      'A (nghĩ): Mía năm nay ngọt. Ai rảnh qua chặt phụ thì có công, mà nhớ mang bao tay.',
      'A: Nghe nói Việt đang kiếm chỗ hát. Nhà nó thì hàng xóm hết chịu nổi rồi.',
    ],
  },
  che: {
    nha: { a: [-6.6, 6.75], b: [5.05, 5.94], c: [-14.95, 6.1] },
    cho: {
      san: [-7.3, 7.6, 0, 'cay'],
      san2: [-5, 7.6, 0, 'mang'],
      hien: [-3.4, 6.6, 0.6, 'nghi'],
      sao: [-9.6, 6.7, 0.5, 'quet'],
      hai: [4.4, -4.4, 2.6, 'cay'],
      hai2: [-4.8, -5.4, -2.6, 'cay'],
      hai3: [8.8, -6.8, 2.2, 'cay'],
      quay: [2.4, 2.5, -1.57, 'ban'],
      bac: [1.5, -1.7, 3.14, 'vui'],
      nghi: [3.4, 6.6, 0.4, 'dt'],
      xa: [0.8, 20.8, 0, 'an'],
    },
    nguoi: `
Bà Ấm|Quách Thị Ấm|f|64|sao|a|c+n+r+|Chủ xưởng chè, ngửi là biết chè hái buổi nào.|Có người nối nghề sao chè
5 sao Đang nhóm lò sao chè; 9 san Đang lật chè phơi; 12 nha; 14 hien Đang ngửi thử mẻ chè mới; 17 san Đang gom chè khô; 19 nha
Chị Lụa|Quách Mai Lụa|f|27|sao|a|s+c-m+|Cháu bà Ấm, khéo tay mà hay nghĩ chuyện khác.|Pha được một thứ chè mang tên mình
6 san2 Đang bưng nong chè ra phơi; 9 hien Đang trông lò; 12 nha; 13 quay Đang rót chè mời khách; 17 san2 Đang bưng chè vô nhà; 19 nha
Bé Mầm|Quách Bảo Mầm|m|9|hs|a|x+r+|Cháu nội bà Ấm, uống chè từ hồi hai tuổi nên ngủ rất ít.|Đếm hết bậc đá mà không lộn
6 xa Đang học ở trường bên Phố Cũ; 11 nha; 14 bac Đang đếm bậc đá lại từ đầu; 18 nha
Anh Hiền|Vương Thế Hiền|m|31|hai|b|n-s+x-|Hái chè nhanh nhất đồi, cả ngày nói chừng mười câu.|Nói được câu thứ mười một với một người
5 hai Đang hái chè; 11 nha; 13 hai Đang hái chè; 17 nghi Đang coi dự báo thời tiết; 19 nha
*Chú Mậu|Tiêu Văn Mậu|m|53|hai|c|s+x+h+|Hái chè mà hát suốt, kể chè nghe hát thì ra lá non hơn.|Có người nghe hết một bài
5 hai2 Đang vừa hái chè vừa hát; 11 nha; 13 hai2 Đang tỉa chè già; 17 nha
*Thím Đào|Lộ Thị Đào|f|49|hai|c|r+s+|Vợ chú Mậu, hái chè ở đồi bên kia cho đỡ nghe hát.|Lên phố coi phim một lần
5 hai3 Đang hái chè; 11 nha; 13 hai3 Đang hái chè; 16 quay Đang phụ bán chè; 18 nha`,
    tin: [
      'A (nhỏ): Trên đỉnh đồi lớn có miếng đất bằng, đứng đó thấy hết cả thung lũng. Phường đang hỏi nên làm gì.',
      'A: Leo hết bậc đá đi {ay}. Mệt chút mà gió trên đó mát lắm.',
      'A: Bên tây là Rừng Tre, có chùa. Bên đông là Xóm Mới, có xe chở gạch chạy suốt ngày.',
      'A (cười): Rảnh tay thì hái phụ {as} một luống. Trả công theo giờ, uống chè khỏi trả.',
      'A: Chè hái trước sáu giờ sáng là ngon nhất. Sau sáu giờ thì ngon nhì.',
    ],
  },
  sen: {
    nha: { a: [5.8, -7.8], b: [9.95, -7], c: [16.5, 14.9] },
    cho: {
      trau: [13.5, -8.4, -1.2, 'tay'],
      ruong: [5, -14.8, 1.2, 'cay'],
      ruong2: [15.4, -5.4, -0.6, 'cay'],
      dam: [-2.05, 8.3, -1.57, 'cay'],
      bobo: [-2.05, 11.4, -1.57, 'gio'],
      vit: [8.4, 15.4, 1.3, 'gio'],
      vit2: [12.2, 13.2, 0.4, 'khoanh'],
      rom: [9.4, -4.2, 0.6, 'vui'],
      hien: [7.6, -2.9, 0.3, 'quet'],
      duong: [1, -4.4, 1.57, 'khoanh'],
      xa: [0.6, -20.8, 3.14, 'an'],
    },
    nguoi: `
*Bác Đồng|Kha Văn Đồng|m|55|ruong|a|r+n-s+|Cả đời ở giữa đồng, nói chuyện với trâu nhiều hơn với người.|Con trâu Mun sống lâu
5 trau Đang dắt trâu ra bờ cỏ; 8 ruong Đang làm cỏ lúa; 11 nha; 14 ruong Đang coi nước ruộng; 17 trau Đang tắm cho trâu; 19 nha
*Thím Bông|Tống Thị Bông|f|50|sen|a|s+m+r+|Hái sen từ lúc trời còn tối, vì mặt trời lên là sen thôi thơm.|Có người ướp chè sen với mình
4 dam Đang hái sen; 8 bobo Đang bó sen đem bán; 11 nha; 15 hien Đang quét sân; 17 bobo Đang lựa gương sen; 19 nha
Bé Ngó|Kha Thị Ngó|f|9|hs|a|x+c-|Cháu ngoại bác Đồng, cưỡi trâu giỏi hơn đạp xe.|Dạy trâu biết xin lỗi
6 xa Đang học ở trường bên Phố Cũ; 11 nha; 14 rom Đang nhảy đống rơm; 17 rom Đang dạy trâu quay đầu; 18 nha
Chú Quắn|Lưu Văn Quắn|m|44|ruong|b|n+s+c+|Ruộng thẳng hàng như kẻ thước, ai đạp lên bờ là biết liền.|Vụ này được mùa
5 ruong2 Đang be lại bờ ruộng; 11 nha; 13 ruong2 Đang đếm bông lúa ngã; 17 duong Đang canh trâu nhà người ta; 19 nha
Anh Vịt|Bùi Văn Viết|m|28|vit|c|x+m+s-|Tên thiệt là Viết. Nuôi hai trăm con vịt, đặt tên được mười một con.|Đặt tên hết hai trăm con
5 vit Đang rải lúa cho vịt; 9 vit2 Đang điểm danh vịt; 12 nha; 14 vit Đang lùa vịt xuống ao; 18 vit2 Đang đếm vịt về, thiếu một con; 20 nha`,
    tin: [
      'A (nhỏ): Giữa đầm có khúc nước trống, sen không chịu mọc. Người ta tính làm cái gì ở đó.',
      'A: Đi hết con đường dừa này là về tới Phố Cũ. Đi ngược lại thì hết đường, chỉ còn trời.',
      'A: Bên đông là biển đó {ay}. Đứng trên bờ ruộng cao là nghe mùi muối.',
      'A (cười): Dậy sớm thì qua hái sen phụ. Trả công liền tay, tay thơm cả buổi.',
      'A: Đêm rằm ra đầm mà coi. Không có gì đâu, chỉ có trăng thôi, mà nhiều.',
    ],
  },
  tre: {
    nha: { a: [11, -14.95], b: [3.41, 6.3] },
    cho: {
      sanchua: [9.4, -13, 1, 'quet'],
      quetla: [8.6, -11.4, 0.8, 'quet'],
      kinh: [11.4, -14.4, 3.14, 'xin'],
      chuong: [14, -12.2, 2.1, 'nghi'],
      cong: [9.5, -8.9, -0.4, 'dung'],
      suoi: [3, -5.5, 2.6, 'nghi'],
      dan: [5.2, 6.6, 0.4, 'go'],
      ho: [-12.3, 6.4, -1.1, 'gio'],
      re: [2.4, 1.3, 0.4, 'khoanh'],
    },
    nguoi: `
Sư thầy Minh Trúc|Thích Minh Trúc|m|58|su|a|n-c+r+|Trụ trì chùa Trúc, trả lời câu nào cũng ngắn hơn câu hỏi.|Tiếng chuông tới được tai người cần nghe
4 kinh Đang tụng kinh sáng; 7 sanchua Đang quét lá tre; 10 cong Đang đứng ngoài cổng chùa; 12 nha; 14 chuong Đang ngồi nghe gió ở tháp chuông; 17 kinh Đang tụng kinh chiều; 19 nha
Chú tiểu Nhẫn|Thích Nhẫn|m|10|tieu|a|x+c-r+|Vô chùa hai năm, tên là Nhẫn mà chờ cơm chín thì chưa nhẫn được.|Đánh chuông đúng giờ một tuần liền
5 quetla Đang quét sân chùa; 8 suoi Đang nhìn cá dưới suối; 11 nha; 13 chuong Đang đếm giờ đánh chuông; 16 suoi Đang thả lá xuống suối; 18 nha
Chị Giang|Ninh Thu Giang|f|39|dan|b|s+n-x-|Đan được mọi thứ từ tre, trừ cái áo mưa.|Mở được một lớp dạy đan
6 dan Đang đan giỏ tre; 11 nha; 13 ho Đang đi lựa tre già bên hồ nước nóng; 16 dan Đang chuốt nan; 18 re Đang đứng coi đom đóm; 20 nha`,
    tin: [
      'A: Bên hồ nước nóng còn miếng đất trống. Nước ấm quanh năm, mà chưa ai làm gì.',
      'A (nhỏ): Đi nhẹ thôi. Rừng này nghe rõ lắm.',
      'A: Theo đường ray xuống phía nam là ra Ga Cũ. Băng qua hướng đông là Đồi Chè.',
      'A: Ông Thiện bên Phố Cũ hay lên đây kiếm lá thuốc. Ông nói đất chỗ hồ trồng thuốc được.',
    ],
  },
  gom: {
    nha: { a: [-1.95, -4.6], b: [5.2, 5.8], c: [15.4, 6], d: [-1.95, 6] },
    cho: {
      lo: [7.8, -11, -2.65, 'khoanh'],
      lo2: [12, -11.9, 2.9, 'bua'],
      phoi: [5.4, -5.9, 0, 'quet'],
      phoi2: [9.6, -5.8, -1.57, 'mang'],
      men: [7, 6.4, 0, 'go'],
      nan: [13.2, 6.2, 0.2, 'cay'],
      hodat: [-9.4, -7.4, -1.57, 'cay'],
      rong: [9.2, 18.8, 3.14, 'bua'],
      quay: [2.6, -1.4, 0.4, 'ban'],
      choi: [3, 0.9, -0.8, 'vui'],
      nghi: [-4.8, 0.9, 1.57, 'dt'],
      xa: [20.8, 0.6, 1.57, 'an'],
    },
    nguoi: `
Ông Chất|Đường Văn Chất|m|61|lo|a|n+d+s+|Thợ cả của làng, nghe tiếng gõ là biết lu nào nứt.|Lò rồng đỏ lửa lại
5 lo Đang canh lửa lò; 9 phoi Đang gõ thử từng cái lu; 12 nha; 14 rong Đang trám lại lò rồng; 17 lo Đang ngồi coi khói; 19 nha
Chị Men|Đường Bích Men|f|32|men|b|t+m+n+|Con gái ông Chất, tráng men màu nào cũng cãi nhau với ba một lần.|Men của mình được bày ở thành phố
6 men Đang tráng men; 11 nha; 13 men Đang thử một màu men mới; 17 quay Đang bày hàng ra bán; 19 nha
Bé Bi|Đỗ Đường Bi|m|8|hs|b|x+c-|Con chị Men, nặn được con gì cũng ra con vịt.|Nặn ra con khủng long
6 xa Đang học ở trường bên Phố Cũ; 11 nha; 14 choi Đang nặn đất; 18 nha
*Chú Khạp|Lê Văn Khạp|m|47|gom|c|s+r+x+|Nặn khạp bằng cả hai cánh tay, ôm khạp quen hơn ôm vợ.|Nặn cái khạp chứa nổi một người
6 nan Đang nặn khạp; 11 nha; 13 hodat Đang đào đất sét; 16 nan Đang vỗ khạp cho tròn; 18 nha
*Cô Sành|Ngô Thị Sành|f|44|hang|c|h+x+c+|Vợ chú Khạp, bán hàng cho cả làng, tính nhẩm nhanh hơn máy.|Khách mua khỏi trả giá
7 quay Đang bán đồ gốm; 11 nha; 13 phoi2 Đang xếp khạp lên xe; 15 quay Đang bán đồ gốm; 17 nha
Thiên|Bành Cao Thiên|m|19|lo|d|t+x-s+|Phụ lò, dậy canh lửa ba giờ sáng mà chưa cháy mẻ nào. Trừ một mẻ.|Được ông Chất khen một câu
3 lo2 Đang thêm củi vô lò; 8 phoi2 Đang khiêng lu ra phơi; 12 nha; 14 lo2 Đang chẻ củi; 18 nghi Đang nghỉ tay; 20 nha`,
    tin: [
      'A (nhỏ): Dọc con đường gạch còn khoảng đất trống dài, đủ bày mấy chục sạp. {Ay} có ý gì không?',
      'A: Phía bắc là Ga Cũ, phía đông là Đồng Sen. Đường nào cũng đi được, trừ lúc mưa.',
      'A: Lò rồng nằm đó mười hai năm chưa đốt. Muốn đốt phải đủ người, mà người thì đi hết.',
      'A (cười): Khiêng lu phụ thì có công. Bể một cái thì trừ, mà {as} dặn trước rồi đó.',
      'A: Bác Mộc bên phố nói cái ghế ông đóng bền hơn cái khạp của làng này. Cả làng chưa ai nói chuyện lại với ông.',
    ],
  },
  bien: {
    nha: { a: [-5, -1.7], b: [-9.4, -1.75], c: [-10.2, 1.7], d: [-1.5, -8], e: [-14, -17.9] },
    cho: {
      den: [13.9, -7.9, 1.1, 'nghi'],
      cauden: [10.8, -8.8, 1.57, 'dung'],
      bai: [4.3, 3.1, 1.2, 'nghi'],
      thung: [2.4, 5.6, 0.8, 'bua'],
      luoi: [-0.7, 7.2, -2.7, 'go'],
      luoi2: [-3.8, 10.8, -2.4, 'go'],
      bang: [1.42, 0.05, 1.57, '', 0.14],
      bang2: [0.4, 1.02, 0, '', 0.14],
      bang3: [-0.62, 0.1, -1.57, '', 0.14],
      mam: [-9, -14, -1.57, 'cay'],
      mam2: [-14, -10.4, 3.14, 'ban'],
      choi: [-0.2, 4.6, 0.6, 'vui'],
      ca: [-2.2, 1.4, 0.6, 'ban'],
      khoi: [6.6, -1.4, 1.57, 'an'],
      xa: [-20.8, 0.7, -1.57, 'an'],
    },
    nguoi: `
Ông Khơi|Giáp Văn Khơi|m|63|den|d|c+x-n-|Gác hải đăng ba mươi hai năm, ngủ ngày thức đêm.|Đêm nào đèn cũng sáng
5 cauden Đang đi bộ từ hải đăng về; 7 nha; 15 den Đang lau kính đèn; 18 den Đang ngồi nhìn đường chân trời; 23 nha
*Anh Sóng|Lạc Thanh Sóng|m|30|bien|a|c-x+s+|Đi biển từ năm mười lăm, sợ mỗi cái điện thoại hết pin.|Có chiếc thuyền sơn tên con
3 khoi Đang ở ngoài khơi; 10 ca Đang khiêng cá lên bờ; 12 nha; 15 thung Đang trét lại thúng chai; 18 bang Đang ngồi dưới gốc bàng; 20 nha
*Chị Rong|Mẫn Thị Rong|f|28|luoi|a|s+h+n+|Vá lưới nhanh tới mức cá chưa kịp biết.|Chồng bớt đi đêm
6 luoi Đang vá lưới; 11 nha; 13 luoi Đang vá lưới; 17 bang2 Đang đợi chồng về; 19 nha
Bé Còng|Lạc Văn Còng|m|6|hs|a|x+c-|Chạy ngang nhanh hơn chạy thẳng.|Bắt được con cua to hơn mặt mình
7 choi Đang rượt mấy con còng; 11 nha; 14 choi Đang đắp nhà cho cua; 18 nha
*Chú Neo|Uông Văn Neo|m|52|bien|b|r+x+t-|Chủ hai chiếc thuyền, chiếc nào cũng mắc nợ.|Trả hết nợ rồi mới già
4 khoi Đang ở ngoài khơi; 9 ca Đang phân cá theo cỡ; 12 nha; 15 bang3 Đang uống trà đá dưới gốc bàng; 19 nha
*Cô Muối|Lạc Thị Muối|f|46|luoi|b|r+c+n+|Chị Hai của Sóng, nuôi em từ hồi em lên ba.|Ghe nào ra cũng về
6 bai Đang ngó ra biển; 9 luoi2 Đang gỡ lưới; 12 nha; 14 luoi2 Đang gỡ lưới; 17 bai Đang đợi ghe về; 19 nha
Dì Tư|Phùng Thị Tư|f|58|mam|e|d+s+h+|Chủ nhà thùng, nói mùi nước mắm là mùi tiền.|Có người chịu ăn mắm nguyên chất
6 mam Đang thăm mấy cái chum; 10 mam2 Đang nếm mắm; 12 nha; 14 mam Đang đậy nón lá cho chum; 18 nha`,
    tin: [
      'A (nhỏ): Sau xóm có bãi đất trống, đóng thuyền cũng được, nuôi cá cũng được. Chưa ai đứng ra làm.',
      'A: Đi theo lối ván kia là ra tới hải đăng. Đừng đi lúc sóng lớn.',
      'A: Phía bắc là Bến Sông. Chú Sáu mà chở thì xuôi nước mười phút là tới đây.',
      'A (cười): Gỡ lưới không? Tay mà lành thì gỡ, trả công theo giờ.',
      'A: Chum mắm nào úp nón lá là đang ngủ. Đừng có mở ra coi, nó giận.',
    ],
  },
  moi: {
    /* Xóm này chưa có ai, bạn xây xong công trình đầu tiên thì nhà a dọn tới. Nhà cửa nằm đâu là tùy ai tới trước.
       vi: công trình nào xong thì nhà nào tới trước, không ghi ở đây thì tới theo thứ tự chữ cái. Cách tính ở src/sim/growth.js */
    vi: {
      'song.choNoi': 'b',
      'ga.choDem': 'b',
      'gom.phienCho': 'b',
      'pho.tramXa': 'c',
      'moi.tramXa': 'c',
      'tre.vuonThuoc': 'c',
      'moi.mauGiao': 'd',
      'pho.thuVien': 'd',
      'song.yen': 'f',
      'sen.yen': 'f',
      'che.dai': 'f',
      'moi.yen': 'e',
      'ga.sanKhau': 'g',
      'song.cau': 'e',
      'sen.aoCa': 'h',
      'bien.beCa': 'h',
      'tre.suoiKhoang': 'h',
    },
    cho: {
      nga: [-1.5, 1.5, 0.8, 'khoanh'],
      nga2: [1.5, -1.5, -2.3, 'dt'],
      gach: [-7.2, -5.4, 2.6, 'bua'],
      bosong: [10.4, -3.4, 1.57, 'dt'],
      bosong2: [10.6, -9, 1.57, 'cau'],
      ghe: [-14.2, 10.4, 0, '', 0.19],
      ghe2: [-13.8, 10.4, 0, 'doc', 0.19],
      ghe3: [-10, 16.2, -1.57, '', 0.19],
      cau: [-14.6, 15.6, 2.6, 'vui'],
      du: [-11.6, 14.8, 3.14, 'vui'],
      cat: [-12.4, 8, -0.8, 'cay'],
      hang: [1.5, 4.6, -1.57, 'ban'],
      hang2: [1.5, 6, -1.57, 'gio'],
      via: [-1.5, -5.6, 1.57, 'quet'],
      via2: [-6, 1.5, 3.14, 'go'],
      via3: [1.5, -9, -1.57, 'nghi'],
      ghe4: [-17.9, 14.2, 1.57, '', 0.19],
      ghe5: [-10, 16.6, -1.57, '', 0.19],
      xa: [0.7, 20.8, 0, 'an'],
    },
    nguoi: `
*Anh Tường|Doãn Cát Tường|m|38|dien|a|s+c+r+|Thợ điện, tới nơi là sửa cái đèn đường trước rồi mới khiêng đồ.|Con học một trường cho hết cấp
6 gach Đang kéo dây điện cho nhà mới; 11 nha; 13 gach Đang dựng lại hàng rào; 17 nga Đang đứng coi đèn đường sáng; 19 nha
*Chị Nhã|Sử Thanh Nhã|f|35|tudo|a|m+c+x-|Dọn nhà bảy lần trong mười năm, thùng nào ghi chữ đó.|Lần này là lần cuối
7 via Đang quét trước nhà; 10 nha; 15 ghe Đang ngồi viết danh sách đồ còn thiếu; 18 nha
Bà Hường|Mã Thị Hường|f|67|huu|a|h+r+x+|Má anh Tường, tới xóm mới ba ngày là biết hết tên mọi người.|Có người đánh cờ tướng với mình
6 nga2 Đang đi bộ buổi sáng; 9 nha; 15 ghe2 Đang ngồi coi con nít chơi; 18 nha
Vân|Doãn Khánh Vân|f|14|hs|a|t+n+|Nhớ trường cũ, mà không nói ra.|Có một người bạn mới
6 xa Đang học ở trường bên Phố Cũ; 12 nha; 15 bosong Đang nhắn tin cho bạn ở quê cũ; 18 nha
Bắp|Doãn Gia Khiêm|m|10|hs|a|x+c-|Tới đâu cũng tìm chỗ đá banh trước.|Đá trong đội của thầy Trí
6 xa Đang học ở trường bên Phố Cũ; 11 nha; 14 cau Đang trượt cầu tuột; 18 nha
Bé Cún|Doãn An Nhiên|f|5|hs|a|r+x+|Chào từng cái cây, sợ cây chưa quen mình.|Trồng một cái cây cao hơn ba
8 cat Đang trồng hột mận; 11 nha; 15 du Đang chờ tới lượt đi xích đu; 18 nha
*Chú Phan|Khúc Văn Phan|m|45|hang|b|s+x+|Bán hàng bông trên ghe hai chục năm, giờ mới biết ngủ trên giường.|Có cái sạp che được mưa
5 hang Đang bán hàng bông; 11 nha; 14 hang Đang bán hàng bông; 18 nha
*Thím Cúc|Lâm Thị Cúc|f|42|hang|b|r+h+|Vợ chú Phan, cân lúc nào cũng dư một chút.|Con học tới nơi tới chốn
5 hang2 Đang lựa hàng bông; 10 nha; 14 hang2 Đang rao hàng; 17 nha
Tú|Khúc Cẩm Tú|f|17|hs|b|t+m+s+|Lớn lên trên ghe, đi trên đất liền vẫn thấy lắc lư.|Thi đậu trường y
6 xa Đang học ở trường bên Phố Cũ; 12 nha; 14 via3 Đang học bài; 17 hang2 Đang phụ ba mẹ dọn hàng; 18 nha
Anh Đức|Liêu Minh Đức|m|34|ysi|c|c+r+x-|Y sĩ, đi tới từng nhà đo huyết áp, ai cũng cao hơn khi thấy anh.|Ông bà nào cũng chịu uống thuốc đúng giờ
7 via2 Đang đo huyết áp cho người ta; 11 nha; 13 nga2 Đang đi thăm bệnh; 17 nha
Chị Hằng|Tào Lệ Hằng|f|29|mg|d|x+m+r+|Dạy mẫu giáo, nói chuyện với người lớn cũng cúi xuống.|Lớp học có cửa sổ nhìn ra sông
8 du Đang dắt con nít đi chơi; 11 nha; 14 cat Đang bày trò đắp cát; 17 nha
*Anh Thịnh|Viên Phú Thịnh|m|31|ho|e|s+x+|Thợ xây, xây nhà cho người ta mười năm mới xây nhà mình.|Xây nốt cái lầu
6 gach Đang trộn hồ; 11 nha; 13 gach Đang xây tường; 18 nha
*Chị Oanh|Bế Kim Oanh|f|30|noitro|e|r+c+|Vợ anh Thịnh, trồng hoa trước khi có nhà.|Con ngủ trọn đêm
7 via Đang tưới hoa trước nhà; 10 nha; 16 ghe5 Đang dỗ con; 18 nha
Bé Su|Viên Bế Su|f|3|hs|e|x+|Mới biết nói, từ nào cũng kết thúc bằng "hông".|Được ẵm
9 ghe2 Đang ngồi chơi với bà Hường; 11 nha; 16 cat Đang bốc cát; 18 nha
Ông Bách|Ưng Viễn Bách|m|62|huu|f|m+x-c+|Tới chụp cò có ba ngày rồi ở lại luôn.|Chụp được con cò đang ngáp
6 bosong Đang rình cò bên sông; 11 nha; 15 bosong2 Đang câu cá; 18 nha
Nhật|Âu Dương Nhật|m|26|tuxa|g|t+c-x-|Làm máy tính từ xa, chọn xóm này vì mạng chậm vừa đủ.|Tắt máy trước nửa đêm
9 nga2 Đang đi tìm chỗ có sóng; 11 nha; 16 ghe3 Đang gõ máy tính trên ghế đá; 18 nha
*Bác Thêm|Trang Văn Thêm|m|60|huu|h|r+n-|Bán căn nhà phố, mua miếng đất nhỏ, dư thời gian.|Trồng được trái mướp dài hai thước
6 cat Đang làm vườn; 10 nha; 15 bosong2 Đang câu cá; 18 nha
*Dì Bảy|Đàm Thị Bảy|f|57|huu|h|h+x+|Vợ bác Thêm, làm quen bằng cách mang đồ ăn qua.|Hàng xóm qua ăn cơm mỗi chủ nhật
7 via3 Đang bưng xôi qua nhà hàng xóm; 10 nha; 15 ghe4 Đang ngồi hóng chuyện; 18 nha`,
    tin: [
      'A (nhỏ): Sát bờ sông còn miếng đất to. Có trạm xá thì tốt, có chỗ gửi con cũng tốt.',
      'A: Ở phố {ay} xây thêm cái gì thì dưới này có thêm người dọn tới. Tụi {as} cũng vậy mà.',
      'A: Đi về phía tây là Đồi Chè. Sáng sớm gió thổi qua thơm lắm.',
      'A (cười): Xóm còn mới, chưa có chuyện gì cũ để kể hết.',
    ],
  },
};
