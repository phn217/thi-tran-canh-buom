// Cả thung lũng: chín vùng xếp ba hàng ba cột, mỗi vùng một ô vuông 43 đơn vị. Phố Cũ nằm chính giữa.
export const SIZE = 43;
export const HALF = SIZE / 2; // từ giữa vùng ra tới mép
export const WORLD = SIZE * 1.5; // từ giữa Phố Cũ ra tới mép thung lũng

/* Từ tây bắc tới đông nam. x tăng về phía đông, z tăng về phía nam */
export const REGIONS = ['tre', 'che', 'moi', 'ga', 'pho', 'song', 'gom', 'sen', 'bien'];
export const centre = k => {
  const i = REGIONS.indexOf(k);
  return { x: ((i % 3) - 1) * SIZE, z: (Math.floor(i / 3) - 1) * SIZE };
};
/* Tọa độ riêng trong một vùng (u, v) đổi ra tọa độ chung */
export const place = (k, u, v) => {
  const c = centre(k);
  return { x: c.x + u, z: c.z + v };
};
const col = v => Math.max(0, Math.min(2, Math.floor((v + WORLD) / SIZE)));
export const regionAt = (x, z) => REGIONS[col(z) * 3 + col(x)];
export const inOldTown = (x, z, m = 0) => Math.abs(x) < HALF + m && Math.abs(z) < HALF + m;

/* Vùng b nằm sát vùng a về phía nào. Không nằm sát nhau thì trả về chuỗi rỗng */
export const side = (a, b) => {
  const p = centre(a),
    q = centre(b),
    x = (q.x - p.x) / SIZE,
    z = (q.z - p.z) / SIZE;
  if (Math.abs(x) + Math.abs(z) !== 1) return '';
  return x ? (x > 0 ? 'đông' : 'tây') : z > 0 ? 'nam' : 'bắc';
};

/* Gạch trên bản đồ: cả thung lũng 12 x 12 viên, mỗi vùng 4 x 4 viên */
export const TILES = 12;
export const TILE = (WORLD * 2) / TILES;
export const toTile = v => (v + WORLD) / TILE;
export const tileKey = (c, r) => c * 100 + r;
export const tilesOf = k => {
  const i = REGIONS.indexOf(k),
    c = (i % 3) * 4,
    r = Math.floor(i / 3) * 4;
  return Array.from({ length: 16 }, (_, n) => tileKey(c + (n % 4), r + (n >> 2)));
};
