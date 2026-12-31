// Danh sách tất cả tình huống. Mỗi tệp là một mạch chuyện, thêm tệp mới thì nối vào đây.
//
// Một tình huống gồm:
//   id     mã riêng, không trùng           ten   tên hiện trên dấu chỉ đường và trong sổ tay
//   ta     một câu giới thiệu, hiện trên bản đồ
//   ngay   ngày ở thị trấn, 1 hoặc [1, 3]  gio   khung giờ, [7, 11] là từ 7 giờ tới trước 11 giờ
//   vung   chuyện ở vùng nào quanh Phố Cũ (mã vùng trong data/regions.js), chỉ có khi bạn đã tới vùng đó
//   ai     những người có mặt              vang  người phải khuất mặt trong lúc đó, ví dụ ghe còn ngoài khơi
//   noi    chỗ diễn: tên điểm trong src/story/stage.js, 'quan:Lan', 'nha:Yến', [x, z, hướng],
//          ['song', u, v, hướng] là một điểm trong vùng đó, 'ban:nha' là trước nhà của bạn (ban:quan, ban:tro, ban:vuon cũng vậy)
//   dang   dáng của từng người, cam: đồ cầm tay, ngoi: ngồi cao bao nhiêu, vat: đồ vật bày ở đó (src/play/props.js, src/world/regions/props.js)
//   uu     độ ưu tiên, từ 8 trở lên thì được xếp chỗ trước, thấp hơn thì có hôm gặp có hôm không
//   can    cần có dấu nào trước đó         tru   không được có dấu nào
//   khi    điều kiện riêng (S là thị trấn lúc này, G là ván chơi)
//   canh   các câu thoại: 'Tên (tâm trạng): lời' hoặc câu dẫn chuyện không có tên
//   chon   các lựa chọn: cau (câu trên nút), thoai (nói gì sau đó), lam (đổi gì trong thị trấn), ke (ghi vào sổ tay),
//          nhan (kiểu người: hoa, tin, tien, tinh, lam, im, lieu, tre), thu (câu bà Sáu nhắc trong thư cuối), tiep (hỏi tiếp)
// Trong câu: {ten} tên bạn, {ac} anh hoặc chị, {con} số ngày tới đám cưới, {thieu} số tiền cưới còn thiếu.
// Các lệnh trong lam nằm ở src/sim/acts.js. Tâm trạng dùng được nằm ở src/story/script.js.
import den from './den.js';
import hoXe from './ho-xe.js';
import cuoi from './cuoi.js';
import ngayCuoi from './ngay-cuoi.js';
import thuong from './thuong.js';
import tien from './tien.js';
import viecLam from './viec-lam.js';
import meoMit from './meo-mit.js';
import treCon from './tre-con.js';
import nguoiGia from './nguoi-gia.js';
import cho from './cho.js';
import dem from './dem.js';
import ve from './ve.js';
import benSong from './ben-song.js';
import gaCu from './ga-cu.js';
import doiChe from './doi-che.js';
import damSen from './dam-sen.js';
import rungTre from './rung-tre.js';
import xomMoi from './xom-moi.js';
import langGom from './lang-gom.js';
import xomChai from './xom-chai.js';
import nhaDat from './nha-dat.js';

export const SITUATIONS = [
  ...den,
  ...hoXe,
  ...cuoi,
  ...ngayCuoi,
  ...thuong,
  ...tien,
  ...viecLam,
  ...meoMit,
  ...treCon,
  ...nguoiGia,
  ...cho,
  ...dem,
  ...ve,
  ...benSong,
  ...gaCu,
  ...doiChe,
  ...damSen,
  ...rungTre,
  ...xomMoi,
  ...langGom,
  ...xomChai,
  ...nhaDat,
];
