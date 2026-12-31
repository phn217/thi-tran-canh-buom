// Tư thế. Mỗi tư thế là một hàm ghi vào dãy góc T: T là 21 con số, K cho biết số nào ở đâu.
//   y cao thấp, lean cúi, roll nghiêng, tw vặn mình        hp hy hr đầu gật, quay, nghiêng
//   lx lz le tay trái: đưa tới, dang ra, gập khuỷu         rx rz re tay phải, cũng vậy
//   hl kl chân trái: đưa tới, gập gối                      hr2 kr chân phải
//   smile cười, brow nhíu mày, talk nói, open há miệng
// Muốn thêm một tư thế: thêm một hàm vào UP, rồi dùng tên đó ở mục "dang" trong data/situations.

export const K = Object.fromEntries(
  'y lean roll tw hp hy hr lx lz le rx rz re hl kl hr2 kr smile brow talk open'.split(' ').map((k, i) => [k, i]),
);

export const NK = 21;

const s = Math.sin;
const c = Math.cos;
const ab = Math.abs;

export const UP = {
  dung(T, t, p) {
    T[K.lx] = 0.04;
    T[K.rx] = 0.02;
    T[K.lz] = 0.1;
    T[K.rz] = -0.1;
    T[K.le] = T[K.re] = -0.18;
    T[K.lean] += s(t * 1.3) * 0.012;
    T[K.roll] += s(t * 0.5) * 0.018;
    T[K.hy] = s(t * 0.37) * 0.4 * (s(t * 0.11) > 0 ? 1 : 0.2);
    T[K.hp] = s(t * 0.29) * 0.06;
  },
  tay(T, t) {
    T[K.lx] = 0.3;
    T[K.lz] = 0.3;
    T[K.le] = -1.1;
    T[K.rx] = 0.3;
    T[K.rz] = -0.3;
    T[K.re] = -1.1;
    T[K.hy] = s(t * 0.4) * 0.4;
  },
  khoanh(T, t) {
    T[K.lx] = -0.62;
    T[K.lz] = -0.2;
    T[K.le] = -1.7;
    T[K.rx] = -0.55;
    T[K.rz] = 0.2;
    T[K.re] = -1.75;
    T[K.roll] += s(t * 0.6) * 0.015;
  },
  noi(T, t) {
    UP.dung(T, t);
    const g = s(t * 1.1) > -0.3;
    T[K.rx] = g ? -0.62 + s(t * 3.1) * 0.22 : -0.1;
    T[K.re] = g ? -1.35 + s(t * 4.3) * 0.3 : -0.3;
    T[K.rz] = -0.2 + s(t * 2.3) * 0.12;
    T[K.lx] = s(t * 0.7) > 0.3 ? -0.4 : 0.02;
    T[K.le] = s(t * 0.7) > 0.3 ? -1.2 : -0.2;
    T[K.hp] = s(t * 2.7) * 0.09;
    T[K.hy] = s(t * 0.9) * 0.12;
  },
  nghe(T, t) {
    UP.dung(T, t);
    T[K.hy] = s(t * 0.5) * 0.08;
    T[K.hp] = Math.max(0, s(t * 1.9)) * 0.14 * (s(t * 0.6) > 0 ? 1 : 0);
    T[K.lx] = -0.3;
    T[K.le] = -0.9;
    T[K.lz] = -0.05;
    T[K.rx] = -0.3;
    T[K.re] = -0.95;
    T[K.rz] = 0.05;
  },
  cai(T, t) {
    T[K.lean] += 0.1 + s(t * 5) * 0.03;
    T[K.rx] = -1.35 + s(t * 8.5) * 0.4;
    T[K.re] = -0.5 + s(t * 8.5 + 1) * 0.3;
    T[K.rz] = -0.15;
    T[K.lx] = 0.25;
    T[K.lz] = 0.62;
    T[K.le] = -1.7;
    T[K.hp] = s(t * 7) * 0.08;
    T[K.hy] = s(t * 3) * 0.12;
    T[K.brow] = 1;
    T[K.smile] = -0.9;
  },
  vay(T, t) {
    UP.dung(T, t);
    T[K.rx] = -0.15;
    T[K.rz] = -2.55 + s(t * 9) * 0.3;
    T[K.re] = -0.25;
    T[K.hy] = 0;
    T[K.smile] = 1;
    T[K.roll] += 0.04;
  },
  ban(T, t) {
    T[K.rx] = -0.75 + s(t * 3.2) * 0.28;
    T[K.re] = -0.85 + s(t * 3.2 + 1) * 0.3;
    T[K.rz] = -0.05;
    T[K.lx] = -0.7 + s(t * 2.3) * 0.16;
    T[K.le] = -0.95;
    T[K.lz] = 0.02;
    T[K.hp] = 0.16 + s(t * 0.8) * 0.16;
    T[K.hy] = s(t * 0.43) * 0.5;
    T[K.tw] = s(t * 0.8) * 0.12;
  },
  an(T, t) {
    const g = s(t * 0.9) > 0.1;
    T[K.rx] = g ? -0.95 : -0.62;
    T[K.re] = g ? -2.05 : -1.1;
    T[K.rz] = 0.12;
    T[K.lx] = -0.68;
    T[K.le] = -1.05;
    T[K.lz] = -0.05;
    T[K.hp] = g ? 0.12 : 0.02;
    T[K.hy] = g ? 0 : s(t * 0.5) * 0.35;
    T[K.lean] += 0.1;
  },
  go(T, t) {
    T[K.rx] = T[K.lx] = -0.78;
    T[K.re] = -0.95 + s(t * 17) * 0.05;
    T[K.le] = -0.95 + s(t * 14) * 0.05;
    T[K.rz] = -0.02;
    T[K.lz] = 0.02;
    T[K.hp] = -0.02;
    T[K.lean] += 0.06;
  },
  quet(T, t) {
    const g = s(t * 2.6);
    T[K.tw] = g * 0.45;
    T[K.lean] += 0.14;
    T[K.rx] = -0.75;
    T[K.re] = -0.62;
    T[K.rz] = 0.12;
    T[K.lx] = -0.98;
    T[K.le] = -0.4;
    T[K.lz] = -0.2;
    T[K.hp] = 0.22;
  },
  cay(T, t) {
    T[K.lean] += 1.02;
    T[K.rx] = -1.0 + s(t * 2.2) * 0.3;
    T[K.lx] = -0.85;
    T[K.re] = -0.25;
    T[K.le] = -0.4;
    T[K.hp] = -0.45;
    T[K.hl] = -0.12;
    T[K.hr2] = 0.2;
    T[K.kl] = 0.22;
    T[K.kr] = 0.1;
  },
  vui(T, t) {
    const j = ab(s(t * 6.5));
    T[K.y] += j * 0.045;
    T[K.rx] = T[K.lx] = -0.3;
    T[K.rz] = -2.5 - s(t * 13) * 0.15;
    T[K.lz] = 2.5 + s(t * 13) * 0.15;
    T[K.re] = T[K.le] = -0.3;
    T[K.smile] = 1;
    T[K.kl] = T[K.kr] = (1 - j) * 0.3;
    T[K.hl] = T[K.hr2] = (1 - j) * -0.15;
    T[K.open] = 0.7;
  },
  buon(T, t) {
    T[K.lean] += 0.1;
    T[K.hp] = 0.42 + s(t * 0.7) * 0.04;
    T[K.lx] = -0.06;
    T[K.rx] = -0.06;
    T[K.lz] = 0.06;
    T[K.rz] = -0.06;
    T[K.le] = T[K.re] = -0.14;
    T[K.smile] = -1;
    T[K.brow] = -1;
  },
  khoc(T, t) {
    UP.buon(T, t);
    T[K.rx] = -0.85;
    T[K.re] = -2.35;
    T[K.rz] = 0.3;
    T[K.hp] = 0.5 + s(t * 9) * 0.03;
  },
  cau(T, t) {
    T[K.rx] = -0.85 + s(t * 0.8) * 0.03;
    T[K.re] = -0.5;
    T[K.rz] = 0.12;
    T[K.lx] = -0.95;
    T[K.le] = -0.35;
    T[K.lz] = -0.12;
    T[K.hp] = 0.1;
    T[K.hy] = s(t * 0.3) * 0.3;
  },
  duc(T, t) {
    const g = (s(t * 2.2) + 1) / 2;
    T[K.rz] = -0.15 - g * 2.7;
    T[K.lz] = 0.15 + g * 2.7;
    T[K.rx] = T[K.lx] = -0.1;
    T[K.re] = T[K.le] = -0.12;
    T[K.y] -= (1 - g) * 0.02;
    T[K.kl] = T[K.kr] = (1 - g) * 0.5;
    T[K.hl] = T[K.hr2] = -(1 - g) * 0.26;
    T[K.smile] = 0.5;
  },
  mang(T) {
    T[K.rx] = T[K.lx] = -0.72;
    T[K.re] = T[K.le] = -0.95;
    T[K.rz] = 0.1;
    T[K.lz] = -0.1;
  },
  gio(T, t) {
    UP.dung(T, t);
    T[K.rx] = -0.12;
    T[K.re] = -0.35;
  },
  dt(T, t) {
    UP.dung(T, t);
    T[K.rx] = -0.72;
    T[K.re] = -1.5;
    T[K.rz] = 0.22;
    T[K.hp] = 0.34;
    T[K.hy] = -0.12;
  },
  doc(T, t) {
    T[K.rx] = T[K.lx] = -0.62;
    T[K.re] = T[K.le] = -1.2;
    T[K.rz] = 0.15;
    T[K.lz] = -0.15;
    T[K.hp] = 0.36;
    T[K.hy] = s(t * 0.8) * 0.1;
  },
  om(T) {
    T[K.rx] = T[K.lx] = -1.25;
    T[K.re] = T[K.le] = -0.85;
    T[K.rz] = 0.15;
    T[K.lz] = -0.15;
    T[K.lean] += 0.1;
    T[K.hp] = 0.15;
    T[K.hr] = 0.2;
    T[K.smile] = 0.9;
  },
  dua(T, t) {
    UP.dung(T, t);
    T[K.rx] = -1.25;
    T[K.re] = -0.3;
    T[K.rz] = 0.1;
    T[K.hy] = 0;
    T[K.smile] = Math.max(T[K.smile], 0.4);
  },
  xin(T, t) {
    T[K.lean] += 0.2 + s(t * 0.9) * 0.03;
    T[K.hp] = 0.3;
    T[K.rx] = T[K.lx] = -0.5;
    T[K.re] = T[K.le] = -1.15;
    T[K.rz] = 0.3;
    T[K.lz] = -0.3;
    T[K.brow] = -0.8;
    T[K.smile] = -0.4;
  },
  nghi(T, t) {
    UP.dung(T, t);
    T[K.rx] = -0.75;
    T[K.re] = -2.25;
    T[K.rz] = 0.25;
    T[K.lx] = -0.6;
    T[K.le] = -1.4;
    T[K.lz] = -0.35;
    T[K.hr] = 0.12;
    T[K.hp] = 0.06;
  },
  chi(T, t) {
    UP.dung(T, t);
    T[K.rx] = -1.45;
    T[K.re] = -0.08;
    T[K.rz] = -0.05;
    T[K.hy] = 0;
  },
  dan(T, t) {
    T[K.rx] = -0.55 + s(t * 7) * 0.06;
    T[K.re] = -1.3 + s(t * 7) * 0.14;
    T[K.rz] = 0.35;
    T[K.lx] = -0.7;
    T[K.le] = -1.15;
    T[K.lz] = 0.32;
    T[K.hp] = 0.16;
    T[K.roll] += s(t * 1.8) * 0.035;
    T[K.smile] = 0.4;
  },
  /* đứng chèo: cả người ngả tới ngả lui theo mái chèo */
  cheo(T, t) {
    const g = s(t * 2.1);
    T[K.lean] += 0.12 + g * 0.17;
    T[K.rx] = -1.0 + g * 0.34;
    T[K.lx] = -0.86 + g * 0.3;
    T[K.re] = T[K.le] = -0.55 - g * 0.3;
    T[K.rz] = 0.12;
    T[K.lz] = -0.05;
    T[K.hl] = -0.26;
    T[K.hr2] = 0.26;
    T[K.kl] = 0.24 + g * 0.1;
    T[K.kr] = 0.16;
    T[K.y] = -0.012;
    T[K.hp] = -0.06;
  },
  bua(T, t) {
    const g = ab(s(t * 4));
    T[K.lean] += 0.2;
    T[K.rx] = -0.7 - g * 0.9;
    T[K.re] = -0.7;
    T[K.lx] = -0.8;
    T[K.le] = -0.6;
    T[K.hp] = 0.25;
  },
  xe(T) {
    T[K.lean] += 0.1;
    T[K.rx] = T[K.lx] = -0.98;
    T[K.re] = T[K.le] = -0.42;
    T[K.rz] = -0.08;
    T[K.lz] = 0.08;
  },
  so(T, t) {
    T[K.lean] -= 0.06;
    T[K.rx] = T[K.lx] = -0.9;
    T[K.re] = T[K.le] = -1.9;
    T[K.brow] = -1;
    T[K.smile] = -0.7;
    T[K.roll] += s(t * 24) * 0.008;
  },
};

export const HOLD = {
  quet: 'choi',
  dt: 'dt',
  doc: 'sach',
  cau: 'can',
  dan: 'dan',
  bua: 'bua',
  cheo: 'cheo',
  mang: 'khay',
  gio: 'gio',
};
