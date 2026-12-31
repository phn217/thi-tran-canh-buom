// Dấu chỉ đường tới những chỗ làm được việc gì đó mà không phải chuyện đang xảy ra: đất trống, chỗ cần người, đồ cần chở, nhà đất.
// Mỗi dấu: { id, x, z, cao: cách mặt đất bao nhiêu, title, kind: màu dấu, cau: câu trên nút khi đứng ngay đó,
//            to: chỗ đứng, run: làm gì khi tới nơi, edge: ở ngoài màn hình thì vẫn bám mép mà chỉ hướng }
import { REGION } from '../../data/regions.js';
import { place } from '../world/area.js';

const SEE = 20; // tới gần cỡ này mới thấy đất trống

export function createSigns(app) {
  const plots = () =>
    [...app.explore.known]
      .filter(k => app.lots.free(k))
      .map(k => {
        const { u, v, xem } = REGION[k].dat;
        return {
          ...place(k, u, v),
          id: 'dat.' + k,
          cao: 1.5,
          title: 'Đất trống',
          kind: 'dat',
          cau: app.lots.act(k),
          to: place(k, ...xem),
          run: () => app.lots.visit(k),
        };
      })
      .filter(o => app.far(o) < SEE);
  return () => [...app.errands.signs(), ...app.jobs.signs(), ...app.property.signs(), ...plots()];
}
