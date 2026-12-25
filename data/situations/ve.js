// Chuyến xe về. Muốn đi lúc nào cũng được từ chiều ngày thứ hai, muốn ở thêm cũng được.
export default [
  {
    id: 've',
    ten: 'Chuyến xe về thành phố',
    ngay: [2, 99],
    gio: [15, 20],
    noi: 'ben',
    ai: ['Chú Lực'],
    uu: 9,
    ep: 1,
    lap: 1,
    canh: (S, G) => [
      'Xe đò đậu sẵn, máy nổ lạch bạch. Tài xế đang ăn dở dĩa bánh cuốn.',
      G.stay < 4
        ? 'Chú Lực: Về sớm vậy con? Mới có {ngay} ngày.'
        : 'Chú Lực: Bữa nay về hả con? Chuyến này còn đúng một ghế cạnh cửa sổ.',
    ],
    hoi: 'Lên xe là kết thúc chuyến đi. Bạn sẽ thấy thị trấn ra sao ba mươi ngày sau.',
    chon: [
      {
        cau: 'Dạ, con về.',
        ket: 1,
        thoai: ['Xe lăn bánh. Trong gương chiếu hậu, thị trấn nhỏ dần, rồi chỉ còn cái cột cờ đình.'],
      },
      { cau: 'Con ra coi thôi, con còn ở.', thoai: ['Chú Lực (cười): Ừ. Mai lại có xe.'], lam: [], boqua: 1 },
    ],
  },
];
