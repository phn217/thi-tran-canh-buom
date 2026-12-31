// Những việc bạn có thể đứng vào làm cùng mọi người. Trong lúc làm, giờ trôi nhanh gấp ba.
//   cau    câu trên nút                    gio    khung giờ làm được
//   trong  đứng ở đâu thì làm được         cho    chỗ đứng, hướng nhìn và dáng (sit: 0 là đứng)
//   xong   sau ít nhất nửa tiếng thì được gì. gan là những người ở gần, r là số ngẫu nhiên từ 0 tới 1, gio là số giờ đã làm
import { inOldTown } from '../src/world/area.js';
import { POND, PIER, DINH } from '../src/world/map.js';

const far = (p, o) => Math.hypot(p.x - o.x, p.z - o.z);
export const JOIN = [
  {
    id: 'cau',
    cau: 'Câu cá',
    gio: [5, 19],
    trong: p => p.x > PIER.x0 + 0.3 && p.x < PIER.x1 && p.z > PIER.z0 && p.z < PIER.z1,
    cho: () => ({ x: 3.05, z: 6.78, a: 0, sit: 0, act: 'cau' }),
    xong: ({ r }) =>
      r < 0.6
        ? { txt: 'Bạn câu được một con cá, to hơn bàn tay một chút.', fx: [['do', 'ca', 1]] }
        : { txt: 'Bạn câu được một chiếc dép. Chiếc bên trái.', fx: [] },
  },
  {
    id: 'duc',
    cau: 'Tập dưỡng sinh cùng mọi người',
    gio: [5, 8],
    trong: p => far(p, POND) < POND.r + 2,
    cho: p => ({ x: p.x, z: p.z, a: Math.atan2(POND.x - p.x, POND.z - p.z), sit: 0, act: 'duc' }),
    xong: ({ gan }) => ({
      txt: 'Bạn tập dưỡng sinh bên ao sen, chậm hơn mọi người đúng một nhịp.',
      fx: gan.map(i => ['quy', i, 'bạn', 5]),
    }),
  },
  {
    id: 'quet',
    cau: 'Quét lá sân đình',
    gio: [6, 18],
    trong: p => p.x > 7 && p.x < 8.15 && p.z > DINH.z - 1.4 && p.z < DINH.z + 1.8,
    cho: p => ({ x: p.x, z: p.z, a: p.a, sit: 0, act: 'quet' }),
    xong: ({ gan }) => ({
      txt: 'Bạn quét sân đình. Quét xong thì lá rụng thêm.',
      fx: [['quy', 'Tâm', 'bạn', 8], ...gan.map(i => ['quy', i, 'bạn', 3])],
    }),
  },
  {
    id: 'cay',
    cau: 'Xuống ruộng làm phụ',
    gio: [5, 17],
    trong: p => p.z > 13.7 && inOldTown(p.x, p.z),
    cho: p => ({ x: p.x, z: p.z, a: p.a, sit: 0, act: 'cay' }),
    xong: ({ gan, gio }) => ({
      txt: 'Bạn lội ruộng làm phụ, lưng đau mà được trả công đàng hoàng.',
      fx: [['tien', 'bạn', Math.min(240, Math.round(gio) * 40)], ...gan.map(i => ['quy', i, 'bạn', 7])],
    }),
  },
];
