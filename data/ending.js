// Chữ trong màn kết: thư bà Sáu gửi sau ba mươi ngày, và tên gọi cả thị trấn đặt cho bạn.
import { mineAs } from '../src/sim/property.js';
import { PROPERTY } from './property.js';
import { REGION } from './regions.js';
import { byName } from './residents.js';

export const DAYS = 30; // sau khi bạn lên xe bao nhiêu ngày thì so hai thị trấn

const of = (S, ten) => S.p[byName[ten]],
  shop = (S, ten) => S.b.some(b => b.open && b.owner === byName[ten]);
const like = (S, ten) => S.me?.rel[byName[ten]]?.a || 0;

/*
 * Thư bà Sáu. Mỗi đoạn là một hàm nhận (S, G, xa) rồi trả về câu, hoặc '' nếu không có gì để kể.
 *   S: thị trấn có bạn vào ngày thứ ba mươi. G: ván chơi. xa: { cuoiTruoc } đám cưới đã xong trước khi bạn về chưa
 * Giữa đoạn "cưới, quán phở" và đoạn "người ta nói về con" là những câu thu: '…' trong data/situations.
 */
export const LETTER = {
  mo: [
    S =>
      like(S, 'Bà Sáu') >= 40
        ? 'Con về được ba mươi bữa rồi mà sáng nào bà cũng lỡ tay xới dư một chén cơm. Con Hạnh nói bà lẩm cẩm. Kệ nó.'
        : like(S, 'Bà Sáu') >= 12
          ? 'Con về được ba mươi bữa rồi. Bà đọc cho con Yến viết, mắt bà dạo này nhìn chữ nào cũng ra con kiến.'
          : 'Con về được ba mươi bữa rồi. Con đi lẹ quá, bà chưa kịp hỏi con ăn cay được không.',
    (S, G, xa) => {
      const { lt, love } = of(S, 'Hạnh');
      if (love !== byName['Tuấn'])
        return 'Con Hạnh với thằng Tuấn thôi rồi. Không ai làm gì sai hết, vậy mới buồn. Tối nó ngồi ngoài hiên, bà ra ngồi chung, hai bà cháu không nói gì.';
      if (lt === 'vc' && xa.cuoiTruoc)
        return 'Con Hạnh với thằng Tuấn êm lắm. Sáng nó chạy xe, tối nó về rửa chén. Bà ngó qua vách hoài mà hết chuyện để rình.';
      if (lt === 'vc')
        return 'Con Hạnh với thằng Tuấn cưới rồi. Rạp dựng ngay giữa đường. Con không về kịp, bà để phần con một hộp bánh, mà để lâu quá bà ăn rồi.';
      if (lt === 'dh')
        return 'Đám cưới con Hạnh còn lùi hoài. Tiền thiếu thì góp, mà hai đứa nó cứ mắc cỡ. Bà đợi được. Bà đợi quen rồi.';
      return 'Con Hạnh với thằng Tuấn còn quen nhau, mà không đứa nào nhắc tới cưới nữa. Bà cũng không hỏi. Con biết bà nhịn cỡ nào không.';
    },
    S =>
      shop(S, 'Lan')
        ? 'Quán con Lan còn mở. Nó nói ai đi rồi cũng phải về ăn phở của nó hết.'
        : 'Quán con Lan đóng cửa rồi. Sáng ra không nghe mùi hồi, bà thấy cái ngã tư nó lạ lạ.',
  ],
  ket: [
    (S, G) =>
      ({
        nghi: 'Cả chợ vẫn nói con về đây trốn nợ. Bà có đính chính rồi. Bà nói con trốn việc.',
        viet: 'Cả chợ còn chờ bài báo của con. Dì Năm dặn tả dì ốm lại một chút.',
        ngoai: 'Ông Cả nhắc ngoại con hoài. Có bữa ổng kêu bà bằng tên ngoại con, bà cũng dạ.',
        im: 'Tới giờ bà vẫn chưa biết con về đây làm chi. Con là đứa duy nhất mà bà chịu thua đó.',
      })[G.flags.ly_do] || '',
    S => {
      const id = mineAs(S, 'nha');
      return id
        ? `Nhà của con ở ${REGION[PROPERTY[id].vung].ten} bà có ghé quét lá. Quét xong bà ngồi ngoài hiên một chút, coi thử con ngồi chỗ đó thì thấy cái gì.`
        : '';
    },
    S =>
      mineAs(S, 'quan') || mineAs(S, 'tro')
        ? 'Tiền lời của con sáng nào người ta cũng đem tới. Bà bỏ hết vô ống heo, giờ con heo đó bà nhấc không nổi.'
        : '',
    S =>
      like(S, 'Bà Sáu') >= 12
        ? 'Phòng trên gác bà để trống. Chìa khóa dưới chậu sứ, chỗ cũ. Bữa nào mệt thì về, khỏi báo trước.'
        : 'Phòng trên gác bà cho người khác mướn rồi. Mà con về thì bà đuổi nó đi.',
  ],
};
/* Câu có tên người này chỉ dùng khi chuyện đó còn đúng vào ngày thứ ba mươi */
export const STILL = [['con Lan', S => shop(S, 'Lan')]];

/* Tên gọi, theo việc bạn làm nhiều nhất. Khóa là nhan: '…' trong data/situations */
export const NAMES = {
  hoa: { ten: 'Người gỡ rối', ta: 'Hai người giận nhau mà có bạn đứng giữa thì thường hết giận.' },
  tin: { ten: 'Người nói thật', ta: 'Bạn hay nói ra điều người khác còn ngập ngừng.' },
  im: { ten: 'Người ít nói', ta: 'Bạn nghe nhiều hơn nói. Có lúc như vậy là tốt nhất, có lúc người ta chờ bạn lên tiếng.' },
  lam: { ten: 'Người xắn tay áo', ta: 'Có việc thì bạn làm trước, hỏi sau.' },
  lieu: { ten: 'Người dám nói', ta: 'Bạn nói thành tiếng cái câu mà cả chợ chỉ dám nghĩ trong bụng.' },
  tien: { ten: 'Người tính kỹ', ta: 'Chuyện gì bạn cũng hỏi giá trước. Chú Phát nói bạn có tướng làm ăn.' },
  tinh: { ten: 'Người se duyên', ta: 'Ông Tơ nói bạn giành nghề của ông.' },
  tre: { ten: 'Đại ca xóm nhỏ', ta: 'Đám con nít còn hỏi chừng nào bạn về chia đội đá banh.' },
};
export const NOBODY = { ten: 'Khách qua đường', ta: 'Bạn ghé qua, nhìn một vòng rồi về. Ai cũng tiếc là chưa kịp hỏi thăm.' };
