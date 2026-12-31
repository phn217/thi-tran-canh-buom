// Bản đồ lớn: cả thung lũng trên một tấm, bấm vào vùng nào thì phóng to đúng chỗ ấy. Các mảnh nằm trong thư mục map/.
import { h, icon } from './dom.js';
import { REGION } from '../../data/regions.js';
import { place } from '../world/area.js';
import { collide } from '../world/solid.js';
import { createSheet } from './map/sheet.js';
import { createSide } from './map/side.js';

/* app.map() mở cả tấm, app.map('song') mở thẳng Bến Sông */
export function createMap(app) {
  return function open(first = null) {
    const { explore: X, panel, walker, folk } = app,
      watch = app.mode === 'ngam',
      marks = watch ? [] : app.around.marks(),
      back = h('button', { type: 'button', class: 'nut mo', onclick: () => zoom(null) }, 'Bản đồ lớn');

    const walk = (x, z) => {
      app.view.down();
      walker.goTo(collide({ x, z }, 0.16));
    };
    const on = {
      /* Tới một chỗ: đang ngắm thì chỉ đưa ống kính tới, đang chơi thì đi bộ tới. c là cảnh nằm ở đó, nếu có */
      go(x, z, c) {
        panel.close();
        if (watch) app.cam.focus(x, 0.4, z, 18);
        else if (c) app.goScene(c);
        else walk(x, z);
      },
      /* Đi tìm một vùng chưa tới */
      find(k) {
        if (watch) {
          sheet.say(REGION[k].goi + '. Ván này chưa ai tới đó');
          return;
        }
        panel.close();
        const { x, z } = place(k, ...REGION[k].toi);
        walk(x, z);
        app.hud.toast({ icon: 'ban', text: `${REGION[k].goi}. Bạn đi theo hướng đó xem sao.` });
      },
      ride(k) {
        app.travel.go(k);
      },
      lot(k) {
        if (!watch) app.lots.visit(k);
      },
      home: id => app.estate(id),
      pick: c => sheet.pick(c),
      everyone: () => app.everyone(),
      zoom,
    };
    const sheet = createSheet(app, on),
      side = createSide(app, on);
    function zoom(k) {
      back.hidden = !k;
      sheet.zoom(k, marks, watch ? null : walker.p);
      side.show(k, marks);
      if (k) panel.head(REGION[k].ten, `${folk.of(k).length} người, đã mở ${X.count(k)}/16 ô`);
      else panel.head('Bản đồ', `Đã mở ${X.open.size}/144 ô, ${X.known.size}/9 vùng, ${folk.total()} người`);
    }
    panel.open('ban-do', 'Bản đồ', h('div', { class: 'ban-do-lon' }, sheet.el, side.el), {
      rong: true,
      hinh: icon('ban', 26),
      them: back,
    });
    zoom(first && X.known.has(first) ? first : null);
  };
}
