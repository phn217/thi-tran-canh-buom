// Nền nhà ở Xóm Mới và thứ tự nhà mọc lên. Để riêng ở đây vì phần giờ giấc của người dân cũng cần biết cửa nhà nằm đâu.

/* Các nền nhà: [u, v] giữa nền, trục của dãy, mép trước nhà, hướng nhìn */
export const PLOTS = [];
for (const [v, ry] of [
  [-1.9, 0],
  [1.9, Math.PI],
])
  for (let k = 0; k < 9; k++) PLOTS.push({ u: -19.6 + k * 1.95, v: v + (ry ? 1.35 : -1.35), axis: 'x', front: v, ry });
for (const s of [-1, 1])
  for (let k = 0; k < 8; k++) {
    PLOTS.push({ u: -3.25, v: s * (5.6 + k * 1.95), axis: 'z', front: -1.9, ry: Math.PI / 2 });
    if (k < 7) PLOTS.push({ u: 3.25, v: s * (3.1 + k * 1.95), axis: 'z', front: 1.9, ry: -Math.PI / 2 });
  }

/* Nhà mới mọc từ ngã tư ra: gần giữa xóm trước, cách nhau cho đều hai bên */
export const HOMES = PLOTS.map((p, i) => [i, Math.hypot(p.u, p.v) + ((i * 7) % 5) * 2.2])
  .sort((a, b) => a[1] - b[1])
  .map(p => p[0]);

/* Trước cửa căn nhà thứ n, đếm từ 1. Dãy dọc đường ngang thì lệch qua một chút cho khỏi đụng cột đèn */
export function doorOf(n) {
  const { u, v, axis, front, ry } = PLOTS[HOMES[n - 1]],
    out = front - Math.sign(front) * 0.4;
  return axis === 'x' ? [u + 0.3, out, ry] : [out, v, ry];
}
