// Sổ tra "ở gần đây có gì": chia mặt đất thành ô, mỗi ô nhớ những vật chạm vào nó. Nhờ vậy thung lũng rộng mà máy vẫn nhẹ.
const NONE = [];

export class Near {
  constructor(size) {
    this.size = size;
    this.cells = new Map();
    this.met = new Set();
  }
  key(i, j) {
    return (i + 500) * 1000 + j + 500;
  }
  /* Vật o chiếm khoảng x0..x1, z0..z1 */
  add(o, x0, x1, z0, z1) {
    const s = this.size;
    for (let i = Math.floor(x0 / s); i <= Math.floor(x1 / s); i++)
      for (let j = Math.floor(z0 / s); j <= Math.floor(z1 / s); j++) {
        const k = this.key(i, j),
          L = this.cells.get(k);
        if (L) L.push(o);
        else this.cells.set(k, [o]);
      }
    return o;
  }
  at(x, z) {
    return this.cells.get(this.key(Math.floor(x / this.size), Math.floor(z / this.size))) || NONE;
  }
  /* Mọi vật nằm trong những ô mà đoạn thẳng từ a tới b đi qua, mỗi vật một lần */
  along(ax, az, bx, bz) {
    const s = this.size,
      ei = Math.floor(bx / s),
      ej = Math.floor(bz / s),
      dx = bx - ax,
      dz = bz - az,
      si = dx > 0 ? 1 : -1,
      sj = dz > 0 ? 1 : -1;
    let i = Math.floor(ax / s),
      j = Math.floor(az / s),
      tx = dx ? ((i + (si > 0)) * s - ax) / dx : Infinity,
      tz = dz ? ((j + (sj > 0)) * s - az) / dz : Infinity;
    if (i === ei && j === ej) return this.cells.get(this.key(i, j)) || NONE;
    const out = [],
      { met } = this,
      wx = dx ? s / Math.abs(dx) : Infinity,
      wz = dz ? s / Math.abs(dz) : Infinity;
    met.clear();
    for (let n = 0; n < 200; n++) {
      for (const o of this.cells.get(this.key(i, j)) || NONE)
        if (!met.has(o)) {
          met.add(o);
          out.push(o);
        }
      if (i === ei && j === ej) break;
      if (tx < tz) {
        i += si;
        tx += wx;
      } else {
        j += sj;
        tz += wz;
      }
      if (tx > 1 + wx && tz > 1 + wz) break;
    }
    return out;
  }
}
