// Đồ vật chỉ có mặt trong lúc diễn một tình huống ở các vùng. Khóa là vat: '…' trong data/situations.
import { buffalo } from './sen.js';

/* Mỗi món: vùng nào, và hàm bày nó ra */
export const PROPS = {
  /* chiếc ghe mũi đỏ trôi về Bến Sông */
  ghe: ['song', K => K.boat(8, 16.1, 0.75, { s: 1.15, son: '#b4452e' })],
  /* chiếc đò lúc bạn chèo mướn, src/play/labour.js đẩy nó qua sông */
  do: ['song', K => K.boat(0, 0, Math.PI / 2, { s: 1.35, son: '#b4452e' })],
  /* nong chè cháy ở xưởng */
  nong: [
    'che',
    K => {
      const { S, rnd } = K;
      K.at(-2.3, 3, 0);
      S.cyl(0.4, 0.34, 0.07, '#c9a95c', 0, 0.3, 0, 18);
      S.cyl(0.36, 0.36, 0.03, '#2a2320', 0, 0.34, 0, 18);
      for (let k = 0; k < 14; k++)
        S.ball(0.05, k % 4 ? '#1d1817' : '#4a3a2c', (rnd() - 0.5) * 0.5, 0.37, (rnd() - 0.5) * 0.5, 1.5, 0.5, 1, 0);
      for (const q of [-1, 1]) S.box(0.06, 0.3, 0.5, '#8a6242', q * 0.22, 0, 0);
      K.post(-2.3, 3, 0.42, 0.4);
    },
  ],
  /* con trâu Mun giữa ruộng lúa */
  trau: ['sen', K => buffalo(K, 16.6, -12.7, -0.9)],
  /* ba cái rương với cây quạt máy ngoài lề đường */
  ruong: [
    'moi',
    K => {
      const { S } = K;
      for (const [u, v, a, c, w] of [
        [-1.62, 4.5, 0.1, '#8a5f3c', 0.62],
        [-1.6, 5.15, -0.2, '#2f6f68', 0.54],
      ]) {
        K.at(u, v, a + Math.PI / 2, 0.15);
        S.box(w, 0.34, 0.4, c, 0, 0, 0);
        S.box(w + 0.04, 0.05, 0.44, '#d9b184', 0, 0.33, 0);
        S.box(0.08, 0.09, 0.02, '#f2c14e', 0, 0.24, 0.21);
        K.post(u, v, 0.34, 0.5);
      }
      K.at(-1.62, 4.5, 0.3, 0.53);
      S.box(0.44, 0.26, 0.32, '#b4452e', 0, 0, 0);
      S.box(0.48, 0.04, 0.36, '#d9b184', 0, 0.26, 0);
      K.at(-1.55, 5.85, 1.3, 0.15);
      S.cyl(0.13, 0.15, 0.04, '#4b6662', 0, 0.02, 0, 12);
      S.cyl(0.02, 0.02, 0.5, '#4b6662', 0, 0.28, 0, 6);
      S.cyl(0.2, 0.2, 0.07, '#e3efec', 0, 0.6, 0.03, 14, Math.PI / 2);
      S.cyl(0.05, 0.05, 0.09, '#d8377a', 0, 0.6, 0.04, 10, Math.PI / 2);
    },
  ],
};
