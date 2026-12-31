// Đồ mặc dựng bằng hình khối: nón, kính, khăn, áo khoác, váy, ba lô, cánh bướm. Ai mặc món nào thì xem data/looks.js, còn đồ của bạn ở data/clothes.js.
// Gốc tọa độ: nón và kính tính từ giữa đầu, váy tính từ hông, những món còn lại tính từ đáy thân người. Phía trước mặt là chiều dương của z.
import * as THREE from 'three';
import { W, cap, lathe } from './bodies.js';

const TAU = Math.PI * 2;
/* Bề ngang thân người và bề ngang váy ở từng độ cao: mỗi điểm là [bán kính, độ cao] */
const SKIRT = [
  [0.15, -0.17],
  [0.135, -0.1],
  [0.1, 0.0],
  [0.078, 0.05],
];
const TORSO = [
  [0.074, 0],
  [0.082, 0.07],
  [0.09, 0.15],
  [0.086, 0.2],
  [0.05, 0.232],
  [0.028, 0.25],
];
function widthAt(P, y) {
  const k = Math.max(
      1,
      P.findIndex(p => p[1] >= y),
    ),
    [r0, y0] = P[k - 1],
    [r1, y1] = P[k];
  return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
}
const girth = y => widthAt(TORSO, y);
/* Quấn một lớp quanh thân: mỗi điểm là [bán kính, độ cao]. gap: chừa một khe trước ngực rộng bấy nhiêu mỗi bên */
const wrap = (s, c, pts, gap = 0) => s.add(lathe(pts, 18, gap, TAU - gap * 2), c, 0, 0, 0, 0, 0, 0, 1.08, 1, 0.76);
/* Một điểm trên mặt áo: cao y, lệch khỏi phía trước một góc a, nhô ra off */
const onShirt = (y, a, off = 0) => [Math.sin(a) * (girth(y) + off) * 1.08, y, Math.cos(a) * (girth(y) + off) * 0.76];
/* Miếng phẳng cắt theo đường cong */
const cut = (draw, thick = 0) => {
  const q = new THREE.Shape();
  draw(q);
  return thick
    ? new THREE.ExtrudeGeometry(q, { depth: thick, bevelEnabled: false, curveSegments: 6 })
    : new THREE.ShapeGeometry(q, 8);
};
const star = r =>
  cut(q => {
    for (let k = 0; k < 10; k++) {
      const a = (k * Math.PI) / 5,
        d = k % 2 ? r * 0.4 : r;
      q[k ? 'lineTo' : 'moveTo'](Math.sin(a) * d, Math.cos(a) * d);
    }
  }, 0.004);
const heart = r =>
  cut(q => {
    q.moveTo(0, -r);
    q.bezierCurveTo(-r * 1.5, -r * 0.05, -r * 0.9, r * 1.15, 0, r * 0.45);
    q.bezierCurveTo(r * 0.9, r * 1.15, r * 1.5, -r * 0.05, 0, -r);
  }, 0.006);

/* Đôi cánh bướm: mỗi bên một cánh trên, một cánh dưới, xòe ra sau lưng một góc */
const SPREAD = 0.32;
const UPPER = q => {
  q.moveTo(0.008, 0.02);
  q.bezierCurveTo(0.05, 0.22, 0.2, 0.36, 0.33, 0.33);
  q.bezierCurveTo(0.4, 0.31, 0.38, 0.16, 0.31, 0.08);
  q.bezierCurveTo(0.22, 0.0, 0.1, -0.02, 0.008, -0.01);
};
const LOWER = q => {
  q.moveTo(0.008, 0.0);
  q.bezierCurveTo(0.1, 0.02, 0.24, 0.02, 0.28, -0.06);
  q.bezierCurveTo(0.31, -0.15, 0.24, -0.25, 0.17, -0.26);
  q.bezierCurveTo(0.09, -0.26, 0.04, -0.12, 0.008, -0.04);
};
const TIPS = [
  [0.33, 0.295],
  [0.35, 0.225],
  [0.325, 0.145],
  [0.268, -0.09],
  [0.258, -0.17],
  [0.195, -0.23],
];
/* draw(lay, cánh, dx, dy, dots): lay đặt một miếng thu nhỏ k lần, lệch dx dy trên mặt cánh, nhô ra z so với mặt cánh */
function wings(s, draw) {
  const [c, d] = [Math.cos(SPREAD), Math.sin(SPREAD)];
  for (const x of [1, -1]) {
    const at = (u, v, z) => [x * (u * c + z * d), v, z * c - u * d],
      lay = (g, color, k, z, dx, dy) => s.add(g, color, ...at(dx, dy, z), 0, x * SPREAD, 0, x * k, k, 1),
      dots = color => TIPS.forEach(([u, v]) => s.ball(0.0095, color, ...at(u, v, 0), 1, 1, 0.9, 0));
    draw(lay, cut(UPPER), 0.026, 0.02, dots);
    draw(lay, cut(LOWER), 0.022, -0.014, () => {});
  }
}

/* ---------- Đội đầu, cài tóc ---------- */
export const HAT = {
  la: s => {
    s.cone(0.175, 0.115, '#ecd9a4', 0, 0.118, -0.004, 18);
    s.cone(0.17, 0.02, '#c9ae6c', 0, 0.056, -0.004, 18, Math.PI);
    for (const x of [-0.088, 0.088]) s.box(0.006, 0.13, 0.006, '#c2574f', x, -0.07, 0.02, 0.2);
  },
  luoi: s => {
    s.add(cap(0.119, 1.5), W, 0, 0.012, -0.004, -0.1);
    s.cyl(0.07, 0.07, 0.012, W, 0, 0.03, 0.098, 12, 0.12);
  },
  bh: s => {
    s.add(cap(0.122, 1.62), W, 0, 0.012, -0.008, -0.16);
    s.box(0.15, 0.018, 0.04, '#e8ecea', 0, 0.03, 0.1, 0.3);
    for (const x of [-0.09, 0.09]) s.box(0.008, 0.1, 0.008, '#24302f', x, -0.05, 0.02, 0.3);
  },
  rom: s => {
    s.cyl(0.196, 0.205, 0.012, '#e3c57c', 0, 0.052, -0.004, 22, -0.06);
    s.cyl(0.088, 0.108, 0.085, '#ecd296', 0, 0.098, -0.008, 16, -0.06);
    s.cyl(0.108, 0.11, 0.024, '#b4452e', 0, 0.07, -0.006, 16, -0.06);
  },
  taibeo: s => {
    s.cyl(0.092, 0.11, 0.075, W, 0, 0.092, -0.006, 16);
    s.cyl(0.111, 0.162, 0.05, W, 0, 0.034, -0.004, 18);
    s.cyl(0.1125, 0.1125, 0.012, '#d8d8d2', 0, 0.062, -0.005, 16);
  },
  len: s => {
    s.add(cap(0.12, 1.42), W, 0, 0.012, -0.006, -0.14);
    s.add(new THREE.TorusGeometry(0.106, 0.019, 7, 20), '#e6e6e2', 0, 0.036, -0.004, Math.PI / 2 - 0.14);
    s.ball(0.032, '#fbfaf5', 0, 0.146, -0.022, 1, 1, 1, 1);
  },
  no: s => {
    for (const x of [-1, 1]) s.ball(0.036, W, 0.052 + x * 0.034, 0.1, 0.03, 1, 0.82, 0.45, 1);
    s.ball(0.016, '#dcdcd6', 0.052, 0.1, 0.042, 1, 1, 0.9, 1);
  },
  tai: s => {
    s.add(new THREE.TorusGeometry(0.112, 0.006, 5, 20, Math.PI), '#2a3234', 0, 0, 0.004);
    for (const x of [-1, 1]) {
      s.cone(0.036, 0.07, W, x * 0.062, 0.122, 0.004, 4, 0, 0, x * -0.24);
      s.cone(0.02, 0.044, '#f6b8c6', x * 0.0615, 0.116, 0.02, 4, 0.1, 0, x * -0.24);
    }
  },
  hoa: s => {
    for (let k = 0; k < 15; k++) {
      const a = (k / 15) * TAU,
        up = 0.056 + Math.sin(k * 2.3) * 0.006;
      s.ball(0.019, ['#d8377a', '#e8689c', '#6fae5a'][k % 3], Math.sin(a) * 0.106, up, Math.cos(a) * 0.106 - 0.004, 1, 0.9, 1, 1);
      if (k % 3 < 2) s.ball(0.0065, '#fff2c4', Math.sin(a) * 0.122, up + 0.004, Math.cos(a) * 0.122 - 0.004, 1, 1, 1, 0);
    }
  },
  sen: s => {
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * TAU;
      s.ball(
        0.021,
        k % 2 ? '#f0a0bc' : '#e8769f',
        0.1 + 0.012,
        0.05 + Math.cos(a) * 0.026,
        0.032 + Math.sin(a) * 0.026,
        0.62,
        1.05,
        1.05,
        1,
      );
    }
    s.ball(0.014, '#f2c14e', 0.124, 0.05, 0.032, 0.8, 1, 1, 1);
    s.ball(0.024, '#6fae5a', 0.1, 0.018, 0.012, 0.4, 1, 0.9, 1);
  },
  dong: s => {
    for (const [y, r, c] of [
      [0.052, 0.108, W],
      [0.076, 0.113, '#e9e9e4'],
      [0.1, 0.113, W],
    ])
      s.add(new THREE.TorusGeometry(r, 0.0165, 7, 22), c, 0, y, -0.014, Math.PI / 2 - 0.2);
  },
};

/* ---------- Mặc trên người. Tên món là tên trong vẻ ngoài của người mặc: vay: '#d8377a' là mặc váy hồng ---------- */
export const WEAR = {
  /* váy và chấm bi trên váy, hai vạt áo dài */
  vay: s => s.add(lathe(SKIRT, 14), W, 0, 0, 0, 0, 0, 0, 1.02, 1, 0.86),
  bi: s => {
    for (let row = 0; row < 4; row++)
      for (let k = 0; k < 9; k++) {
        const a = ((k + (row % 2) / 2) / 9) * TAU,
          y = -0.012 - row * 0.044,
          r = widthAt(SKIRT, y);
        s.ball(0.0115, '#fff8e8', Math.sin(a) * r * 1.02, y, Math.cos(a) * r * 0.86, 1, 1, 1, 0);
      }
  },
  dai: s => {
    for (const z of [1, -1]) s.add(new THREE.BoxGeometry(0.15, 0.3, 0.008), W, 0, -0.13, z * 0.062, z * -0.05);
  },
  tap: s => {
    s.box(0.13, 0.2, 0.01, W, 0, -0.08, 0.072, -0.06);
    s.box(0.1, 0.1, 0.01, W, 0, 0.09, 0.068);
  },
  /* những thứ có trên áo */
  soc: s => {
    for (const y of [0.03, 0.076, 0.122, 0.168])
      wrap(s, W, [
        [girth(y - 0.01) + 0.0025, y - 0.01],
        [girth(y + 0.01) + 0.0025, y + 0.01],
      ]);
  },
  sao: s => s.add(star(0.04), '#ffd93b', 0, 0.126, girth(0.126) * 0.76 - 0.001, -0.06),
  bong: s => {
    for (let k = 0; k < 20; k++) {
      const [x, y, z] = onShirt(0.02 + (k % 5) * 0.042, k * 2.4, 0.001);
      s.ball(0.0115, ['#fffaf0', '#f2c14e', '#fffaf0', '#d8377a'][k % 4], x, y, z, 1, 1, 0.8, 0);
    }
  },
  somi: s => {
    for (const x of [-1, 1]) s.box(0.034, 0.02, 0.012, '#e4e4de', x * 0.021, 0.216, 0.05, -0.55, x * 0.35, x * 0.42);
    for (const y of [0.04, 0.085, 0.13, 0.172]) s.ball(0.0052, '#cfcfc6', 0, y, girth(y) * 0.76 + 0.001, 1, 1, 0.6, 0);
  },
  baba: s => {
    for (const a of [0, Math.PI])
      s.add(
        lathe(
          [
            [0.094, -0.075],
            [0.087, -0.03],
            [0.08, 0.02],
          ],
          9,
          a - 1.28,
          2.56,
        ),
        W,
        0,
        0,
        0,
        0,
        0,
        0,
        1.08,
        1,
        0.8,
      );
    for (const y of [-0.02, 0.03, 0.08, 0.13, 0.176])
      s.ball(0.0058, '#efece0', 0, y, (y < 0.02 ? 0.088 : girth(y)) * 0.78 + 0.001, 1, 1, 0.6, 0);
  },
  trum: s => {
    s.ball(0.066, '#e4e4de', 0, 0.224, -0.05, 1.12, 0.62, 0.66, 1);
    s.add(new THREE.TorusGeometry(0.052, 0.014, 6, 16), W, 0, 0.234, -0.004, Math.PI / 2 - 0.24);
    s.box(0.1, 0.055, 0.012, '#dededa', 0, 0.022, 0.058, -0.06);
    for (const x of [-0.018, 0.018]) s.box(0.005, 0.06, 0.005, '#fbfaf5', x, 0.15, 0.068, -0.08);
  },
  cavat: s => {
    s.box(0.019, 0.016, 0.012, '#dcdcd6', 0, 0.2, 0.063, -0.3);
    s.box(0.022, 0.115, 0.007, W, 0, 0.082, 0.069, -0.05);
  },
  yem: s => {
    s.box(0.108, 0.1, 0.012, W, 0, 0.058, 0.064, 0.02);
    s.box(0.05, 0.036, 0.014, '#dcdcd6', 0, 0.086, 0.066, 0.02);
    for (const x of [-1, 1]) {
      s.box(0.02, 0.085, 0.011, W, x * 0.046, 0.138, 0.064, -0.16);
      s.box(0.02, 0.012, 0.13, W, x * 0.046, 0.215, 0.002);
      s.box(0.02, 0.17, 0.011, W, x * 0.042, 0.044, -0.068, 0.06, 0, x * -0.1);
      s.ball(0.008, '#f2e6b0', x * 0.046, 0.146, 0.072, 1, 1, 0.6, 0);
    }
    wrap(s, W, [
      [0.081, -0.012],
      [0.083, 0.046],
    ]);
  },
  /* khoác ngoài */
  khoac: s => {
    wrap(
      s,
      W,
      [
        [0.09, -0.045],
        [0.09, 0.0],
        [0.096, 0.07],
        [0.102, 0.15],
        [0.097, 0.202],
        [0.064, 0.236],
        [0.046, 0.25],
      ],
      0.42,
    );
    for (const x of [-1, 1]) s.box(0.03, 0.1, 0.01, '#d8d8d2', x * 0.036, 0.13, 0.071, -0.06, x * 0.3, x * 0.2);
  },
  mua: s => {
    s.add(
      lathe(
        [
          [0.222, -0.15],
          [0.214, -0.02],
          [0.204, 0.1],
          [0.186, 0.17],
          [0.14, 0.218],
          [0.082, 0.244],
          [0.045, 0.26],
        ],
        18,
      ),
      W,
      0,
      0,
      0,
      0,
      0,
      0,
      1.02,
      1,
      0.86,
    );
    s.ball(0.07, '#e6e6e0', 0, 0.236, -0.056, 1.1, 0.6, 0.62, 1);
    for (const y of [0.0, 0.07, 0.14]) s.ball(0.0085, '#fffdf2', 0, y, 0.183 - y * 0.085, 1, 1, 0.6, 0);
  },
  /* trên mặt */
  kinh: s => {
    for (const x of [-0.036, 0.036]) s.add(new THREE.TorusGeometry(0.021, 0.0034, 5, 14), '#24302f', x, 0.012, 0.1);
    s.box(0.028, 0.005, 0.005, '#24302f', 0, 0.012, 0.1);
  },
  ram: s => {
    for (const x of [-1, 1]) {
      s.cyl(0.025, 0.025, 0.007, '#161c1e', x * 0.036, 0.01, 0.099, 14, Math.PI / 2);
      s.box(0.006, 0.006, 0.1, '#161c1e', x * 0.092, 0.012, 0.05);
      s.box(0.036, 0.006, 0.006, '#161c1e', x * 0.076, 0.012, 0.096, 0, x * 0.3);
    }
    s.box(0.026, 0.007, 0.006, '#161c1e', 0, 0.013, 0.1);
  },
  tim: s => {
    for (const x of [-1, 1]) {
      s.add(heart(0.027), '#e0407f', x * 0.037, 0.011, 0.096);
      s.box(0.006, 0.006, 0.1, '#b82a62', x * 0.092, 0.014, 0.05);
      s.box(0.032, 0.006, 0.006, '#b82a62', x * 0.078, 0.014, 0.096, 0, x * 0.3);
    }
    s.box(0.022, 0.006, 0.006, '#b82a62', 0, 0.014, 0.1);
  },
  rau: s => {
    s.ball(0.042, '#ececea', 0, -0.092, 0.06, 0.85, 1.2, 0.6, 1);
    s.box(0.05, 0.01, 0.01, '#ececea', 0, -0.03, 0.096);
  },
  /* quanh cổ */
  khan: s => {
    s.add(new THREE.TorusGeometry(0.044, 0.014, 6, 12), '#da251d', 0, 0.235, 0.004, Math.PI / 2);
    s.cone(0.03, 0.09, '#da251d', 0, 0.19, 0.07, 4, Math.PI + 0.1);
  },
  khanlen: s => {
    s.add(new THREE.TorusGeometry(0.05, 0.022, 8, 18), W, 0, 0.243, 0.004, Math.PI / 2 + 0.1);
    s.box(0.04, 0.125, 0.016, W, 0.032, 0.1, 0.074, -0.06, 0, 0.08);
    s.box(0.042, 0.014, 0.018, '#d8d8d2', 0.028, 0.118, 0.075, -0.06, 0, 0.08);
    for (const x of [-0.013, 0, 0.013]) s.box(0.007, 0.022, 0.008, '#e6e6e2', 0.027 + x, 0.08, 0.072);
  },
  ran: s => {
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * TAU;
      s.box(0.022, 0.026, 0.022, k % 2 ? '#2a3234' : '#f4f1e6', Math.sin(a) * 0.05, 0.226, Math.cos(a) * 0.046 + 0.004, 0.1, a);
    }
    for (const [x, tilt] of [
      [-0.026, -0.16],
      [0.024, 0.12],
    ])
      for (let k = 0; k < 5; k++)
        s.box(
          0.034,
          0.0225,
          0.012,
          k % 2 ? '#2a3234' : '#f4f1e6',
          x + tilt * (0.02 + k * 0.021) * -1,
          0.2 - k * 0.0225,
          0.071,
          -0.06,
          0,
          tilt,
        );
  },
  /* đeo lưng, đeo vai */
  balo: s => {
    s.box(0.14, 0.16, 0.06, W, 0, 0.03, -0.1);
    s.ball(0.07, W, 0, 0.186, -0.1, 1, 0.36, 0.43, 1);
    s.box(0.1, 0.075, 0.026, '#dcdcd6', 0, 0.04, -0.138);
    s.box(0.1, 0.008, 0.028, '#5b6664', 0, 0.118, -0.138);
    for (const x of [-1, 1]) {
      s.box(0.02, 0.13, 0.01, '#c9c9c2', x * 0.056, 0.076, 0.069, -0.05);
      s.box(0.02, 0.012, 0.15, '#c9c9c2', x * 0.056, 0.213, -0.008);
    }
  },
  tui: s => {
    s.box(0.012, 0.27, 0.008, '#c9c0a8', 0.005, -0.004, 0.073, 0, 0, 0.62);
    s.box(0.012, 0.27, 0.008, '#c9c0a8', 0.005, -0.004, -0.073, 0, 0, 0.62);
    s.box(0.1, 0.086, 0.034, W, 0.086, -0.075, 0.066, 0, 0.35);
    s.box(0.102, 0.036, 0.037, '#d6d6cf', 0.086, -0.024, 0.066, 0, 0.35);
    s.ball(0.007, '#c2452d', 0.093, -0.016, 0.085, 1, 1, 0.6, 0);
  },
  gui: s => {
    s.cyl(0.084, 0.062, 0.19, '#cfa66c', 0, 0.12, -0.146, 12);
    s.cyl(0.078, 0.078, 0.006, '#7a5a36', 0, 0.214, -0.146, 12);
    for (const y of [0.04, 0.1, 0.16, 0.21])
      s.cyl(0.066 + (y - 0.03) * 0.117, 0.064 + (y - 0.03) * 0.117, 0.012, '#a87f48', 0, y, -0.146, 12);
    for (const x of [-1, 1]) {
      s.box(0.014, 0.12, 0.009, '#8a6a48', x * 0.056, 0.084, 0.068, -0.05);
      s.box(0.014, 0.01, 0.15, '#8a6a48', x * 0.056, 0.212, -0.008);
    }
  },
  /* cánh bướm, đứng yên thì cánh vẫn khẽ vẫy, xem people.js. canh là phần có màu, vien là viền đen và chấm trắng */
  canh: s => wings(s, (lay, g, dx, dy) => [-0.004, 0.004].forEach(z => lay(g, W, 0.8, z, dx, dy))),
  vien: s =>
    wings(s, (lay, g, dx, dy, dots) => {
      lay(g, '#2b2226', 1, 0, 0, 0);
      for (const z of [-0.007, 0.007]) lay(g, '#fff3d0', 0.32, z, dx * 3.2, dy * 3.8);
      dots('#fffdf2');
    }),
};
