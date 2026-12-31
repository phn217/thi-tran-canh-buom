// Nhãn nổi trên cảnh ba chiều: dấu chỉ đường tới các tình huống, bong bóng lời nói, tên người.
import * as THREE from 'three';
import { $, h } from './dom.js';

const v = new THREE.Vector3();
const FIXED = ['.lich', '.hai-the', '.thiep', '.ban-nho', '#nut', '#tin']; // những khung luôn hiện, dấu và lời nói không nằm đè lên

export function createLabels(app, canvas) {
  const root = $('#noi'),
    pool = new Map();
  let W = 1,
    H = 1,
    used = new Set(),
    taken = [], // khung của các dấu đã đặt trong khung hình này
    walls = [], // khung của tờ lịch, thiệp, bản đồ nhỏ, các nút và mẩu tin
    age = 0;
  const L = {
    size(w, k) {
      W = w;
      H = k;
    },
  };

  /* Đổi điểm trong thị trấn ra điểm trên màn hình */
  L.at = (x, y, z) => {
    v.set(x, y, z).project(app.cam.cam);
    return { x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H, back: v.z > 1 };
  };
  function node(id, make) {
    let e = pool.get(id);
    if (!e) {
      e = make();
      e.style.position = 'absolute';
      root.append(e);
      pool.set(id, e);
    }
    used.add(id);
    return e;
  }
  const put = (e, x, y, s = 1) => {
    e.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)${s === 1 ? '' : ` scale(${s.toFixed(2)})`}`;
  };

  L.begin = () => {
    used = new Set();
    taken = [];
    if (--age < 0) {
      // nửa giây đo lại một lần là đủ
      age = 30;
      walls = FIXED.map(q => $(q).getBoundingClientRect())
        .filter(r => r.width)
        .map(r => ({ x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width + 8, h: r.height + 8 }));
    }
  };
  /* Khung của những thứ luôn hiện, y tính ở cạnh dưới giống như khung mà L.mark trả về */
  L.fixed = () => walls.map(o => ({ ...o, y: o.y + o.h / 2 }));
  L.end = () => {
    for (const [id, e] of pool)
      if (!used.has(id)) {
        e.remove();
        pool.delete(id);
      }
  };

  /* Khoảng ở giữa màn hình mà dấu được nằm, chừa chỗ cho các nút ở quanh mép. slim: màn hình điện thoại */
  function inner() {
    const low = H <= 480,
      slim = low || W < 760;
    return { slim, pad: slim ? 38 : 100, top: slim && !low ? 190 : 84, bot: !app.touch ? 96 : low ? 110 : 170 };
  }
  /* Khung là { x, y, w, h } với x, y ở chính giữa */
  const over = (a, b) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2;
  /* Đẩy khung lên (dir -1) hoặc xuống (dir 1) tới khi không còn đè lên khung nào trong list */
  function dodge(box, list, dir) {
    for (let n = 0, o; n < 9 && (o = list.find(o => over(box, o))); n++) box.y = o.y + dir * ((o.h + box.h) / 2 + 3);
  }
  /* Điểm này không có chỗ để đặt dấu: ở sau lưng, ra khỏi màn hình, hoặc nằm dưới tờ lịch và các nút */
  L.out = p => {
    const { pad, top, bot } = inner();
    if (p.back || p.x < pad * 0.6 || p.x > W - pad * 0.6 || p.y < top || p.y > H - bot) return true;
    return walls.some(o => over({ x: p.x, y: p.y - 29, w: 130, h: 58 }, o));
  };
  /* Dấu chỉ đường: ở ngoài màn hình thì bám mép và chỉ hướng. Dấu đặt sau tránh các dấu đặt trước. Trả về khung chữ */
  L.mark = (id, { x, y, z, title, dist, main, kind = '', edge = true, onclick }) => {
    const p = L.at(x, y, z),
      off = L.out(p),
      { slim, pad, top, bot } = inner(),
      e = node('m' + id, () => h('button', { class: 'dau', type: 'button', tabIndex: -1 }, h('i'), h('b'), h('small')));
    if (off && !edge) {
      e.style.display = 'none';
      return null;
    }
    e.style.display = '';
    e.classList.toggle('mep', off);
    e.classList.toggle('chinh', !!main);
    if (e.dataset.loai !== kind) e.dataset.loai = kind;
    if (e.dataset.t !== title) {
      e.dataset.t = title;
      e.children[1].textContent = title;
      e.wide = 0;
    }
    const m = dist === undefined ? '' : `${Math.max(1, Math.round(dist * 2))} m`;
    if (e.children[2].textContent !== m) e.children[2].textContent = m;
    e.onclick = onclick;

    const box = { x: p.x, y: p.y, w: slim ? 90 : 180, h: slim ? 40 : 54 }; // trên điện thoại, dấu ở mép chỉ còn mũi tên và số mét
    let slip = 0,
      spin = '';
    if (off) {
      /* ở sau lưng thì chỉ sang trái hoặc phải, để khỏi đè lên nút bấm ở giữa đáy */
      let dx = p.x - W / 2,
        dy = p.y - H / 2;
      if (p.back) {
        dx = -Math.sign(dx || 1) * W;
        dy = W * 0.12;
      }
      const k = Math.min(
        1,
        (W / 2 - pad) / Math.max(1, Math.abs(dx)),
        (dy < 0 ? H / 2 - top : H / 2 - bot) / Math.max(1, Math.abs(dy)),
      );
      box.x = W / 2 + dx * k;
      box.y = H / 2 + dy * k;
      spin = `rotate(${Math.atan2(dy, dx) - Math.PI / 2}rad)`;
      dodge(box, [...walls, ...taken], box.y < H / 2 ? 1 : -1);
    } else {
      /* bảng tên dài ở sát mép thì nhích vào trong cho đọc được hết, mũi nhọn vẫn chỉ đúng chỗ */
      const half = (e.wide ||= e.children[1].offsetWidth) / 2 + 6;
      slip = Math.round(Math.max(half - p.x, Math.min(0, W - half - p.x)));
      Object.assign(box, { x: p.x + slip, y: p.y - 29, w: half * 2, h: 58 });
      dodge(box, taken, -1);
      if (walls.some(o => over(box, o))) {
        // đẩy lên thì đụng tờ lịch hay tấm thiệp, vậy đẩy xuống
        box.y = p.y - 29;
        dodge(box, [...walls, ...taken], 1);
      }
    }
    taken.push(box);
    e.firstChild.style.transform = spin;
    if (e.slip !== slip) {
      e.slip = slip;
      e.children[1].style.translate = e.children[2].style.translate = slip ? slip + 'px 0' : '';
    }
    const foot = box.y + box.h / 2;
    put(e, box.x - slip, off ? box.y : foot);
    return { ...box, y: foot };
  };
  /* Dấu nằm dưới điểm (x, y). Dấu không tự nhận chuột và ngón tay, nhờ vậy kéo ngang qua dấu thì cảnh vẫn xoay */
  L.hit = (x, y) =>
    [...pool.values()].findLast(e => {
      if (!e.onclick || e.style.display === 'none') return false;
      const r = e.getBoundingClientRect();
      return x > r.left - 4 && x < r.right + 4 && y > r.top - 4 && y < r.bottom + 4;
    });
  let lit = null;
  L.hover = (x, y) => {
    const e = L.hit(x, y);
    if (e === lit) return;
    lit?.classList.remove('sang');
    e?.classList.add('sang');
    lit = e;
    canvas.style.cursor = e ? 'pointer' : '';
  };
  /* Bong bóng lời nói trên đầu một người */
  L.bubble = (id, { x, y, z, text, who }) => {
    const p = L.at(x, y, z),
      e = node('b' + id, () => h('p', { class: 'bong' }));
    const seen = !p.back && p.x > -40 && p.x < W + 40 && p.y > 40 && p.y < H;
    e.style.display = seen ? '' : 'none';
    if (e.dataset.t !== text) {
      e.dataset.t = text;
      e.replaceChildren(who ? h('b', {}, who + ': ') : '', text);
    }
    if (seen) put(e, Math.max(110, Math.min(W - 110, p.x)), p.y);
  };
  L.name = (id, { x, y, z, text, sub, near }) => {
    const p = L.at(x, y, z),
      e = node('n' + id, () => h('p', { class: 'ten-nguoi' }, h('b'), h('small')));
    e.style.display = p.back ? 'none' : '';
    e.classList.toggle('gan', !!near);
    if (e.firstChild.textContent !== text) e.firstChild.textContent = text;
    if (e.lastChild.textContent !== (sub || '')) e.lastChild.textContent = sub || '';
    if (!p.back) put(e, p.x, p.y);
  };
  L.clear = () => {
    L.begin();
    L.end();
  };
  return L;
}
