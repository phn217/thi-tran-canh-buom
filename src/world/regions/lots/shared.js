// Công trình dựng được ở nhiều nơi.

/* Trạm xá: tường trắng, chữ thập đỏ, xe cứu thương đậu bên hông. ry là hướng cửa nhìn ra */
export function clinic(K, u, v, ry) {
  const { S, G, L } = K,
    c = Math.cos(ry),
    s = Math.sin(ry),
    at = (x, z) => [u + x * c + z * s, v - x * s + z * c];
  K.at(u, v, ry);
  K.glass(u, v, ry);
  S.box(4.6, 0.12, 3.2, '#cfc8b6', 0, 0, 0.2);
  S.box(3.6, 1.35, 1.9, '#fbfdfc', -0.4, 0.1, -0.2);
  S.box(3.62, 0.18, 1.92, '#7fc4bc', -0.4, 0.1, -0.2);
  S.gable(2.6, 0.7, 4, '#2f8a7f', -0.4, 1.45, -0.2, Math.PI / 2);
  S.box(0.8, 1, 0.05, '#0f5a55', -0.4, 0.1, 0.76);
  S.box(0.03, 0.96, 0.07, '#fbfdfc', -0.4, 0.12, 0.77);
  for (const x of [-1.6, 0.8]) {
    G.box(0.8, 0.5, 0.04, '#9fc0c0', x, 0.55, 0.755);
    S.box(0.9, 0.05, 0.08, '#cfe0da', x, 0.5, 0.77);
    S.box(0.03, 0.5, 0.06, '#cfe0da', x, 0.55, 0.77);
  }
  S.box(1.5, 0.08, 0.9, '#cfe0da', -0.4, 1.22, 1.1);
  for (const x of [-1.05, 0.25]) S.cyl(0.04, 0.04, 1.15, '#aab6b8', x, 0.65, 1.45, 7);
  S.cyl(0.32, 0.32, 0.05, '#fbfdfc', -0.4, 1.75, 0.95, 18, Math.PI / 2);
  S.box(0.12, 0.42, 0.04, '#c2452d', -0.4, 1.54, 0.98);
  S.box(0.42, 0.12, 0.04, '#c2452d', -0.4, 1.69, 0.98);
  /* Xe cứu thương */
  S.box(0.6, 0.55, 1.2, '#fbfdfc', 1.95, 0.22, 0.2);
  S.box(0.58, 0.32, 0.36, '#fbfdfc', 1.95, 0.22, 0.95);
  S.box(0.54, 0.2, 0.05, '#8fb0b0', 1.95, 0.5, 0.82, -0.3);
  S.box(0.62, 0.08, 1.21, '#c2452d', 1.95, 0.42, 0.2);
  S.box(0.2, 0.08, 0.1, '#2f6fa8', 1.95, 0.77, 0.6);
  for (const x of [-0.27, 0.27])
    for (const z of [-0.2, 0.9]) S.cyl(0.13, 0.13, 0.08, '#24302f', 1.95 + x, 0.23, z, 12, 0, Math.PI / 2);
  K.light(u, v, ry);
  for (const x of [-1.05, 0.25]) L.ball(0.06, '#fff0c8', x, 1.12, 1.45);
  const box = (x0, x1, z0, z1, h) => {
    const [a, b] = at(x0, z0),
      [d, e] = at(x1, z1);
    K.block(a, d, b, e, h);
  };
  const [a0, b0] = at(-2.3, -1.4),
    [a1, b1] = at(2.3, 1.8);
  K.floor(Math.min(a0, a1), Math.max(a0, a1), Math.min(b0, b1), Math.max(b0, b1), 0.22);
  box(-2.2, 1.4, -1.15, 0.75, 1.9);
  box(1.6, 2.3, -0.45, 1.2, 0.8);
}
