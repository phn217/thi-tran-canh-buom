// 100 người gốc Phố Cũ, rồi tới 60 người ở các vùng chung quanh (viết trong data/newcomers.js). Cột: tên gọi | họ tên | giới | tuổi | việc | nhà | tính cách | vài nét | mong muốn
// Việc: "pho!" là chủ quán phở, "pho" là người làm ở quán phở. Nhà: tên quán hoặc số nhà.
// Dấu * hoặc # trước tên gọi: hai người cùng dấu trong một nhà là vợ chồng.
// Tính cách: n nóng, s siêng, r rộng rãi, h hóng chuyện, t tham vọng, d sĩ diện, m lãng mạn, c cẩn thận, x hòa đồng
import { VILLAGES } from './newcomers.js';

const RAW = `
Lan|Phạm Ngọc Lan|f|34|pho!|pho|s+d+x-n+|Nấu phở theo công thức của mẹ, dậy từ ba giờ sáng để hầm xương.|Giữ quán phở của mẹ thật lâu
Bé Na|Phạm An Na|f|9|hs|pho|x+m+|Con gái Lan, thích ngồi vẽ bên thùng nước lèo.|Được nuôi một con mèo
Dì Mận|Phạm Thị Mận|f|58|pho|pho|s+h-r+|Em của mẹ Lan, rửa tô nhanh nhất thị trấn.|Thấy Lan bớt cực
Minh|Trần Quang Minh|m|36|suaxe|3|n+d+t+s+|Nghe tiếng máy là biết xe hỏng chỗ nào, nhưng khó mở miệng xin lỗi.|Mở tiệm sửa xe của riêng mình
*Chú Tám|Ngô Văn Tám|m|55|suaxe!|suaxe|d+r-s+|Mở tiệm sửa xe ba mươi năm, không tin xe điện.|Truyền nghề cho người đáng tin
*Thím Loan|Lý Thị Loan|f|52|noitro|suaxe|h+x+r+|Nấu chè ngon, hay gọi cả xóm sang ăn.|Có quán chè nhỏ trước nhà
Bin|Ngô Gia Bin|m|12|hs|suaxe|n+c-|Cháu nội chú Tám, đá banh vỡ ba cửa kính năm ngoái.|Vào đội bóng của trường
*Út|Huỳnh Văn Út|m|41|com!|com|x+s+r+|Nướng sườn vừa hát, khách quen gọi là ca sĩ khói.|Mở thêm một quán cơm nữa
*Thắm|Đỗ Hồng Thắm|f|38|com|com|c+n+r-|Giữ sổ sách quán cơm, không bao giờ thối nhầm tiền.|Mua được chiếc xe tải nhỏ
Tí|Huỳnh Tấn Tí|m|10|hs|com|x+c-|Biết tên mọi con chó trong thị trấn.|Nuôi một con chó săn
Phúc|Lâm Hoàng Phúc|m|26|banhmi!|banhmi|m+s+x-|Bỏ việc văn phòng về nướng bánh mì, thương thầm ai cũng giấu.|Dám nói lời thương
Ngoại Tư|Lâm Thị Tư|f|72|huu|banhmi|r+x+h-|Bà ngoại của Phúc, nhớ sinh nhật của tất cả trẻ con.|Thấy Phúc có gia đình
Quân|Đoàn Minh Quân|m|31|caphe!|caphe|m+x-t-|Từng chơi đàn ở thành phố, về mở quán cà phê để nghe gió.|Viết xong một bài hát
Vy|Đoàn Thảo Vy|f|22|caphe|caphe|x+h+t+|Em gái Quân, nhớ khách uống gì từ lần thứ hai.|Đi học làm bánh
Trúc|Phùng Thanh Trúc|f|30|caphe|13|s+c+d-|Pha cà phê phin chậm mà ngon, tối về dạy con học.|Đủ tiền cho Huy học bơi
Mây|Tạ Bích Mây|f|25|trasua!|trasua|t+x+c-|Mỗi tuần nghĩ ra một món trà sữa kỳ lạ.|Bán được một trăm ly mỗi ngày
Nhi|Tạ Yến Nhi|f|20|trasua|trasua|m+h+s-|Em của Mây, hay chép thơ lên ly.|Có người viết thơ cho mình
*Cô Ba|Trương Thị Ba|f|56|taphoa!|taphoa|h+c+r-|Cho mua chịu nhưng nhớ từng đồng, sổ nợ dày hơn từ điển.|Đòi hết nợ trước Tết
*Dượng Hải|Vương Đình Hải|m|59|huu|taphoa|x+s-d+|Cờ tướng giỏi nhì thị trấn, không ai dám hỏi ai giỏi nhất.|Thắng ông Khôi một ván cờ
Cường|Vương Mạnh Cường|m|28|taphoa|taphoa|n+t+x+|Giao gạo bằng xe đạp, tập tạ bằng bao gạo.|Mở phòng tập thể dục
An|Dương Hoài An|f|33|thuoc!|thuoc|c+r+x-|Dược sĩ, dặn uống thuốc kỹ đến mức ai cũng thuộc.|Có thêm một ngày nghỉ
Ông Thiện|Dương Phúc Thiện|m|70|huu|thuoc|r+c+n-|Cha của An, từng là thầy lang, trồng đủ loại lá thuốc.|Truyền lại vườn thuốc
Hoa|Bùi Kim Hoa|f|45|may!|may|s+m+d+|May áo dài cho ba thế hệ cô dâu trong thị trấn.|May áo cưới cho con gái
Thư|Nguyễn Minh Thư|f|21|may|may|m+x-c+|Con gái Hoa, thêu hoa nhỏ ở chỗ không ai thấy.|Mở lớp thêu
Phong|Hà Thanh Phong|m|30|toc!|toc|x+h+d+|Vừa cắt tóc vừa kể chuyện, tóc đẹp hay xấu tùy chuyện hay dở.|Đoạt giải thợ tóc của huyện
Khánh|Hà Duy Khánh|m|23|toc|toc|s-m+x+|Em của Phong, đổi màu tóc theo tuần.|Lên thành phố học nghề
Đạt|Mai Tiến Đạt|m|27|net!|net|x-t+c+|Tự lắp cả tiệm máy, thức khuya và nói ít.|Làm ra trò chơi của mình
Tèo|Mai Văn Tèo|m|15|hs|net|s-c-|Em của Đạt, điểm toán cao, điểm danh thấp.|Thi đấu trò chơi ở huyện
*Phát|Quách Tấn Phát|m|48|vatlieu!|vatlieu|t+d+r-|Bán vật liệu xây dựng, thích nói chuyện làm ăn lớn.|Có tên trên bảng doanh nhân
*Diệu|Lưu Mỹ Diệu|f|44|vatlieu|vatlieu|d+c+h+|Quản kho xi măng mà lúc nào cũng thơm.|Xây nhà cao nhất thị trấn
Khoa|Quách Đăng Khoa|m|17|hs|vatlieu|m+x-|Con trai Phát, muốn học vẽ nhưng chưa dám nói.|Thi vào trường mỹ thuật
Ngân|Quách Kim Ngân|f|20|tudo|vatlieu|t+x+c-|Bán hàng qua mạng, quay phim ở bất cứ đâu.|Có một trăm nghìn người theo dõi
Bà Sáu|Võ Thị Sáu|f|68|trau!|1|h+x+c-|Bán trầu cau đầu chợ, tin gì cũng tới tai bà trước loa phường.|Biết hết chuyện trong thị trấn
Hạnh|Lê Thị Hạnh|f|27|gv|1|r+c+n-m+|Cháu họ bà Sáu, dạy lớp hai, giữ lời với cả học trò nhỏ nhất.|Cưới Tuấn trong tháng này
*Cô Nở|Cao Thị Nở|f|49|rau!|2|x+h+s+|Bán rau, tặng thêm hành cho người biết cười.|Có sạp ở góc đẹp nhất chợ
*Chú Bảy|Phan Văn Bảy|m|53|ruong|2|s+x-n-|Nhìn mây đoán mưa trúng hơn bản tin.|Được mùa vụ này
Sen|Phan Thị Sen|f|19|rau|2|m+s+|Phụ mẹ bán rau, tối học thêm tiếng Anh.|Đậu đại học
*Dì Năm|Kiều Thị Năm|f|51|ca!|4|n+x+d-|Giọng lớn nhất chợ, giận nhanh mà quên cũng nhanh.|Sửa lại mái nhà
*Chú Hên|Tăng Văn Hên|m|54|ca|4|s+c-|Tên Hên mà câu cá toàn về không.|Câu được con cá mười ký
Lượm|Tăng Văn Lượm|m|24|om|4|x+r+t+|Chạy xe ôm, biết mọi đường tắt.|Mua một chiếc xe mới
*Sang|Châu Quốc Sang|m|39|thit!|5|n+d+s+|Bán thịt, mài dao đều như đánh nhịp.|Mua sạp bên cạnh
*Kiều|Thái Ngọc Kiều|f|35|thit|5|m+h+r+|Thuộc hết tuồng cải lương, hát trong lúc cân thịt.|Được hát trên sân khấu
Bảo|Châu Gia Bảo|m|8|hs|5|x+n+|Sưu tầm nắp chai, đổi được cả thế giới.|Có một nghìn nắp chai
Cẩm|Tô Hồng Cẩm|f|42|traicay!|6|s+c+d+|Bán trái cây, chọn dưa bằng cách gõ và nghe.|Lo cho My học xa
My|Tô Diễm My|f|14|hs|6|d+t+|Lớp trưởng, có kế hoạch cho mười năm tới.|Làm bác sĩ
*Hương|Sầm Thu Hương|f|34|traicay|25|x+h+s-|Phụ sạp trái cây, ăn thử hơi nhiều.|Đi biển một chuyến
Tuấn|Nguyễn Anh Tuấn|m|29|lai|7|x+r+c-|Lái xe tải đường dài, về là mang quà cho cả xóm.|Mua lại chiếc xe đang lái thuê
Bà Lành|Trịnh Thị Lành|f|60|huu|7|r+n-c+|Mẹ của Tuấn, đan áo cho cháu dù chưa có cháu.|Sớm có cháu bồng
*Ông Khôi|Đặng Văn Khôi|m|61|to|8|c+d+s+n-|Tổ trưởng dân phố, đọc loa phường đúng giờ từng phút.|Thị trấn được danh hiệu văn hóa
*Bà Mười|Hồ Thị Mười|f|59|noitro|8|h+r+x+|Vợ ông Khôi, sửa bản tin trước khi ông đọc.|Ông Khôi chịu nghỉ ngơi
Thảo|Đặng Phương Thảo|f|26|yta|8|r+s+m+|Y tá ở bệnh viện huyện, về nhà vẫn đo huyết áp cho hàng xóm.|Có thời gian yêu ai đó
*Thầy Trí|Lương Đức Trí|m|47|gv|9|c+x-n-|Dạy toán, chấm bài bằng bút xanh vì bút đỏ làm trò sợ.|Có học trò thi toàn quốc
*Cô Duyên|Ninh Mỹ Duyên|f|43|gv|9|m+x+r+|Dạy văn, đọc thơ cho cả lớp nghe khi trời mưa.|In một tập thơ
Quỳnh|Lương Như Quỳnh|f|16|hs|9|t+n+|Viết báo tường, câu hỏi nào cũng hỏi đến cùng.|Làm nhà báo
Nam|Lương Hải Nam|m|11|hs|9|c-x+|Tháo đồng hồ ra được, lắp lại thì chưa.|Chế tạo máy bay giấy khổng lồ
Long|Đinh Đức Long|m|32|ho|10|s+x-m+|Thợ hồ, xây tường thẳng hơn thước.|Tự xây nhà cho mình
Hùng|Đinh Mạnh Hùng|m|35|ho|10|n+x+s-|Anh của Long, kể chuyện công trình như kể sử thi.|Làm đội trưởng thợ xây
*Bác Mộc|Từ Văn Mộc|m|57|moc|11|s+n-c+|Thợ mộc, bàn ghế bác đóng dùng tới đời cháu.|Đóng một chiếc thuyền
*Bác Xuân|Khổng Thị Xuân|f|55|noitro|11|x+h+c+|Vợ bác Mộc, trồng hoa giấy khắp hẻm.|Hẻm nào cũng có hoa
Sơn|Từ Xuân Sơn|m|25|moc|11|m+t+x-|Con bác Mộc, khắc hình chim lên mọi thứ.|Mở xưởng gỗ của mình
*Ông Cả|Lại Văn Cả|m|78|huu|12|r+n-d+|Người già nhất thị trấn, kể chuyện xưa mỗi lần một khác.|Sống tới một trăm tuổi
*Bà Thơm|Đào Thị Thơm|f|75|huu|12|h-r+s+|Vợ ông Cả, làm bánh in cho cả xóm ngày rằm.|Dạy ai đó làm bánh in
#Dũng|Lại Quốc Dũng|m|40|ruong|12|s+n+c-|Con ông Cả, trồng lúa và nuôi vịt.|Mua thêm một công ruộng
#Nhàn|Vi Thị Nhàn|f|37|ruong|12|s+r+x-|Vợ Dũng, tên Nhàn mà chưa ngày nào nhàn.|Nghỉ trọn một ngày
Bé Thỏ|Lại Bảo Châu|f|7|hs|12|x+c+|Hỏi "tại sao" trung bình tám mươi lần một ngày.|Biết tại sao trời xanh
Tài|Nghiêm Văn Tài|m|33|om|13|x+s-t+|Chạy xe ôm, tuần nào cũng có ý tưởng làm giàu.|Trúng một ý tưởng làm giàu
Huy|Nghiêm Gia Huy|m|9|hs|13|c+x-|Sợ nước nhưng mê tàu ngầm.|Học bơi
Thành|Triệu Công Thành|m|34|canh|14|c+s+x-|Công an khu vực, bắt được nhiều gà lạc hơn trộm.|Một năm không có vụ nào
Linh|Hoàng Mai Linh|f|28|buudien|15|x+s+c-|Giao hàng khắp thị trấn, biết số nhà từng người.|Đi hết đất nước bằng xe máy
Cô Nga|Hoàng Tố Nga|f|50|veso|15|r+x+m-|Mẹ của Linh, bán vé số, chưa từng tự mua tờ nào.|Linh bớt chạy đường xa
Bà Chín|Nông Thị Chín|f|66|veso|16|s+r+d-|Bán vé số, nuôi Kiên từ nhỏ.|Kiên có nghề ổn định
Kiên|Nông Trung Kiên|m|22|ho|16|s+t+x-|Phụ hồ, tối học sửa máy lạnh qua mạng.|Có bằng thợ điện lạnh
Ông Nho|Chử Văn Nho|m|69|huu|17|d+m+c+|Viết thư pháp, cho chữ chứ không bán.|Tìm được học trò nối nghề
Mai|Chử Thanh Mai|f|29|gv|17|t+d+m-|Con ông Nho, dạy tiếng Anh, nói thẳng như kẻ chỉ.|Đi dạy ở nước ngoài một năm
*Bình|Giang Văn Bình|m|44|ruong|18|n-x+r+|Làm ruộng, thổi sáo ngoài đồng.|Ruộng có đủ nước
*Thu|Âu Thị Thu|f|42|ruong|18|c+s+r-|Vợ Bình, tính lãi lỗ vụ lúa bằng que diêm.|Trả hết nợ ngân hàng
Lộc|Giang Phước Lộc|m|21|banhmi|18|x+s-m+|Con của Bình, giao bánh mì bằng ván trượt.|Có người yêu
Phượng|Giang Bích Phượng|f|15|hs|18|h+x+|Nắm mọi tin tức của trường.|Mở kênh kể chuyện
Ngọc|Bạch Bảo Ngọc|f|24|tudo|19|m+x-c-|Vẽ tranh tường, hay ngồi cả ngày bên ao sen.|Vẽ kín bức tường trường học
Yến|Bạch Hải Yến|f|31|yta|19|c+n+s+|Chị của Ngọc, y tá trực đêm, ghét ồn ào.|Ngủ đủ tám tiếng
Khải|Tống Minh Khải|m|29|lai|20|m+x-s+|Lái xe tải, chép lại tên những thị trấn đã đi qua.|Có lý do để về nhà sớm
Việt|Tống Quốc Việt|m|26|tudo|20|t+c-x+|Em của Khải, làm nhạc trong phòng ngủ, hàng xóm nghe hết.|Có một bài hát ai cũng thuộc
*Ông Tơ|Cung Văn Tơ|m|67|huu|21|m+x+r+|Kéo đờn cò, mai mối mát tay.|Se thêm một mối duyên
*Bà Nguyệt|Khúc Thị Nguyệt|f|65|huu|21|h+m+x+|Vợ ông Tơ, nhìn hai người đi cạnh nhau là biết.|Dự một đám cưới nữa
Trang|Khúc Huyền Trang|f|23|that|21|t+d+c+|Vừa học xong, đang tìm việc, chưa biết mình thích gì.|Tìm được việc hợp với mình
*Toàn|Văn Đức Toàn|m|38|ruong|22|s+x-n+|Trồng rau sạch, ghét ai bẻ trộm ngọn bí.|Bán rau lên thành phố
*Liễu|Mạc Thị Liễu|f|36|noitro|22|h+r+n-|Vợ Toàn, nhận trông trẻ cho cả hẻm.|Mở lớp giữ trẻ
Duy|Văn Đức Duy|m|13|hs|22|t+c+|Nuôi dế, có sổ ghi từng trận đấu.|Có con dế vô địch
Bống|Văn Khánh Bống|f|8|hs|22|m+x+|Nói chuyện với cá trong ao.|Gặp nàng tiên cá
Hậu|Ứng Văn Hậu|m|46|ruong|23|x-r+s+|Làm ruộng một mình, nấu ăn cho hai người vì quen tay.|Có người ăn cơm cùng
Thắng|Ứng Chiến Thắng|m|20|that|23|c-n+t+|Cháu của Hậu, mới nghỉ học, đang tính chuyện lớn.|Chứng minh mình làm được
Dung|La Thùy Dung|f|32|phuong|24|c+s+d+|Cán bộ phường, thuộc hết các loại giấy tờ.|Bớt một nửa số giấy tờ
Bà Phước|Ngụy Thị Phước|f|63|huu|24|r+h+x+|Mẹ của Dung, nấu cháo cho người bệnh.|Dung chịu lấy chồng
*Tiến|Kim Văn Tiến|m|37|lai|25|n+s+d+|Lái xe khách, đúng giờ và khó tính.|Được chạy tuyến gần nhà
Nghĩa|Kim Trọng Nghĩa|m|10|hs|25|r+c+|Chia bánh cho bạn trước khi ăn.|Có một đứa em
Chú Lực|Đổng Văn Lực|m|52|om|26|r+x+m+|Chạy xe ba gác, góa vợ, hay hát nhạc xưa.|Lài có chỗ làm tốt hơn
Lài|Đổng Thị Lài|f|24|taphoa|26|s+m+d-|Con chú Lực, bán hàng ở tạp hóa, cười là khách mua thêm.|Đi học kế toán
*Vinh|Thạch Quang Vinh|m|43|that|27|t+r+c-|Bỏ phố về quê với một khoản tiền và nhiều dự định.|Mở một quán đông khách
*Hà|Thạch Ngân Hà|f|39|tudo|27|m+c+x-|Vợ Vinh, viết sách thiếu nhi, viết về thị trấn này.|Viết xong cuốn sách
Tâm|Diệp Thiện Tâm|m|30|dinh|28|r+n-h-c+|Trông coi đình làng, ai buồn cũng tới ngồi cạnh.|Đình làng luôn có người ghé
`;
export const TRAITS = ['n', 's', 'r', 'h', 't', 'd', 'm', 'c', 'x'];
const person = (line, id) => {
  const [short, name, g, age, job, home, tr, bio, goal] = line.split('|'),
    mark = /^[*#]/.test(short) ? short[0] : '';
  const t = {};
  tr.replace(/([a-z])([+-])/g, (_, k, s) => {
    t[k] = s === '+' ? 0.85 : 0.15;
  });
  return { id, short: short.replace(/^[*#]/, ''), name, g, age: +age, job, home, t, bio, goal, mark };
};
export const CAST = RAW.trim().split('\n').map(person);
export const NATIVES = CAST.length; // từ số này trở đi là người ở các vùng chung quanh

/* '5 do Đang tát nước; 21 nha' thành [{ h: 5, cho: 'do', lam: 'Đang tát nước' }, { h: 21, cho: 'nha', lam: '' }] */
const routine = line =>
  line.split(';').map(s => {
    const [, h, cho, lam] = s.trim().match(/^(\d+) (\S+) ?(.*)$/);
    return { h: +h, cho, lam };
  });
for (const vung in VILLAGES) {
  const L = VILLAGES[vung].nguoi.trim().split('\n');
  for (let k = 0; k < L.length; k += 2) {
    const c = person(L[k], CAST.length);
    /* vung: ở vùng nào. nha: mã căn nhà trong vùng. lich: giờ giấc trong ngày */
    CAST.push({ ...c, vung, nha: c.home, home: vung + '.' + c.home, lich: routine(L[k + 1]) });
  }
}
export const byName = Object.fromEntries(CAST.map(c => [c.short, c.id]));

// Quan hệ dựng sẵn: người, người, thiện cảm, thân quen, thương thầm (nếu có)
export const LINKS = [
  ['Lan', 'Hạnh', 74, 80],
  ['Lan', 'Minh', -4, 55],
  ['Minh', 'Tuấn', 58, 75],
  ['Lan', 'Bà Sáu', 4, 60],
  ['Hạnh', 'Bà Sáu', 48, 90],
  ['Bà Sáu', 'Ông Khôi', 40, 70],
  ['Bà Sáu', 'Cô Nở', 46, 85],
  ['Bà Sáu', 'Dì Năm', 35, 85],
  ['Phúc', 'Vy', 18, 50, 46],
  ['Quân', 'Mây', 24, 45, 42],
  ['Khải', 'Thảo', 20, 30, 38],
  ['Long', 'Linh', 10, 25, 40],
  ['Sơn', 'Ngọc', 26, 40, 44],
  ['Đạt', 'Lài', 12, 30, 40],
  ['Hậu', 'Cẩm', 22, 45, 40],
  ['Lộc', 'Nhi', 20, 50, 38],
  ['Chú Lực', 'Hoa', 30, 45, 42],
  ['Thành', 'Dung', 28, 60, 36],
  ['Minh', 'Chú Tám', 14, 80],
  ['Út', 'Lan', 6, 55],
  ['Dượng Hải', 'Ông Khôi', 20, 80],
  ['Cô Ba', 'Tài', -14, 60],
  ['Yến', 'Việt', -22, 50],
  ['Phát', 'Vinh', 8, 30],
  ['Sang', 'Dì Năm', -8, 75],
  ['Toàn', 'Bin', -18, 40],
  ['Mai', 'Thầy Trí', 30, 70],
  ['Hạnh', 'Mai', 50, 70],
  ['Thảo', 'Yến', 48, 80],
  ['Hùng', 'Tuấn', 40, 60],
  ['Kiên', 'Long', 44, 70],
  ['Ngân', 'Mây', 45, 60],
  ['Khánh', 'Việt', 52, 65],
  ['Vy', 'Nhi', 55, 70],
  ['Trang', 'Thư', 50, 65],
  ['Ông Nho', 'Ông Tơ', 46, 75],
  ['Ông Cả', 'Ông Thiện', 52, 80],
  ['Bà Phước', 'Bà Lành', 55, 75],
  ['Tâm', 'Ông Khôi', 40, 60],
  ['Cường', 'Lượm', 50, 65],
  ['Thắm', 'Kiều', 44, 60],
  ['Trúc', 'Liễu', 46, 60],
  ['Vinh', 'Quân', 30, 35],
  ['An', 'Thảo', 44, 65],
  ['Thắng', 'Hậu', 30, 90],
  ['Cô Nga', 'Bà Chín', 54, 80],
  ['Hoa', 'Cô Duyên', 42, 60],
];
