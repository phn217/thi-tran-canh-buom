// Những món dùng lại ở mọi ngôi nhà: chậu cây, cửa sổ lá sách, lan can, mái hiên, dây phơi đồ.
export const CLOTH = ['#c2452d', '#f2c14e', '#2b6f8f', '#e8ecea', '#4c8c5a', '#d98a4a', '#6a88b8'];

export function houseParts(S, G, rnd) {
  const pick = a => a[Math.floor(rnd() * a.length)];
  const chance = p => rnd() < p;

  const pot = (x, z, y = 0, s = 1) => {
    S.cyl(0.07 * s, 0.05 * s, 0.11 * s, pick(['#b4583c', '#8a5a3c', '#5f8580']), x, y + 0.055 * s, z, 8);
    S.ball(0.1 * s, pick(['#4c8c5a', '#5d9c55', '#3f7a55']), x, y + 0.18 * s, z, 1, 1.15, 1, 0);
    if (chance(0.5))
      for (let k = 0; k < 3; k++)
        S.ball(
          0.025 * s,
          pick(['#f2c14e', '#ffffff', '#e8743b']),
          x + (rnd() - 0.5) * 0.14,
          y + (0.2 + rnd() * 0.1) * s,
          z + (rnd() - 0.5) * 0.14,
          1,
          1,
          1,
          0,
        );
  };
  const shutters = (x, y, z, w, h, c, face = 1) => {
    // cửa sổ hai cánh lá sách
    G.box(w, h, 0.03, '#9fc0c0', x, y, z);
    S.box(w + 0.06, 0.035, 0.06, '#f3efe4', x, y - 0.035, z + 0.015 * face);
    S.box(w + 0.06, 0.03, 0.05, '#f3efe4', x, y + h, z + 0.01 * face);
    for (const s of [-1, 1]) {
      S.box(w * 0.46, h, 0.025, c, x + s * w * 0.74, y, z + 0.025 * face);
      for (let k = 0; k < 4; k++)
        S.box(w * 0.36, 0.018, 0.02, '#ffffff', x + s * w * 0.74, y + h * (0.18 + k * 0.2), z + 0.04 * face);
    }
  };
  const railing = (w, y, z, c, solid) => {
    if (solid) {
      S.box(w, 0.26, 0.035, c, 0, y, z);
      for (let k = 0; k < 7; k++) S.box(0.05, 0.05, 0.045, '#f3efe4', -w / 2 + (w * (k + 0.5)) / 7, y + 0.1, z);
    } else {
      S.box(w, 0.025, 0.03, c, 0, y + 0.28, z);
      S.box(w, 0.02, 0.02, c, 0, y + 0.04, z);
      const n = Math.round(w / 0.12);
      for (let k = 0; k <= n; k++) S.box(0.014, 0.28, 0.014, c, -w / 2 + (w * k) / n, y, z);
    }
  };
  const awning = (w, y, depth, [a, b], tilt = 0.3) => {
    const n = 8;
    for (let k = 0; k < n; k++) {
      const x = -w / 2 + (w * (k + 0.5)) / n;
      S.box(w / n, 0.022, depth, k % 2 ? a : b, x, y, depth / 2 - 0.02, tilt);
      S.box(w / n, 0.09, 0.016, k % 2 ? a : b, x, y - (Math.sin(tilt) * depth) / 2 - 0.09, depth * 0.96);
    }
  };
  const laundry = (x0, x1, y, z) => {
    S.box(x1 - x0, 0.008, 0.008, '#f5efe2', (x0 + x1) / 2, y, z);
    for (let x = x0 + 0.1; x < x1 - 0.08; x += 0.15 + rnd() * 0.1) {
      const h = 0.15 + rnd() * 0.14;
      S.box(0.11, h, 0.012, pick(CLOTH), x, y - h, z);
    }
  };

  return { S, G, rnd, pick, chance, pot, shutters, railing, awning, laundry };
}
