// Công trường: giàn giáo tre, bạt, gạch và gỗ chất đống. Bày ra trong lúc chờ công trình xây xong.
export function site(K, { u, v, w, d, y = 0.1, nuoc = false }) {
  const { S, rnd, pick } = K,
    a = Math.min(w, 6) / 2,
    b = Math.min(d, 5) / 2,
    high = 2.4;
  K.at(u, v, 0, y);
  if (!nuoc) S.box(w, 0.012, d, '#c9b288', 0, 0, 0);
  const n = Math.max(2, Math.round((a * 2) / 1.2)),
    m = Math.max(2, Math.round((b * 2) / 1.2));
  for (let i = 0; i <= n; i++)
    for (let k = 0; k <= m; k++) {
      if (i && k && i < n && k < m) continue;
      const x = -a + (i / n) * a * 2,
        z = -b + (k / m) * b * 2;
      S.cyl(0.035, 0.04, high, '#b8964c', x, high / 2, z, 6, (rnd() - 0.5) * 0.04, (rnd() - 0.5) * 0.04);
      if (!nuoc) K.post(u + x, v + z, 0.05, 1);
    }
  for (const h of [0.8, 1.6, 2.3]) {
    for (const s of [-1, 1]) {
      S.box(a * 2 + 0.3, 0.05, 0.05, '#c9a95c', 0, h, s * b);
      S.box(0.05, 0.05, b * 2 + 0.3, '#c9a95c', s * a, h, 0);
    }
  }
  S.box(a * 2 + 0.2, 0.05, 0.4, '#a5815c', 0, 1.62, -b);
  /* Bạt xanh che một góc */
  for (let k = 0; k < 6; k++)
    S.box((a * 2) / 6 + 0.01, 1.3, 0.03, k % 2 ? '#2f6fa8' : '#3a7db8', -a + ((k + 0.5) * a) / 3, 0.9, -b - 0.05, 0, 0, 0);
  if (nuoc) return;
  for (let k = 0; k < 24; k++)
    S.box(
      0.24,
      0.1,
      0.12,
      pick(['#b4583c', '#a8503a']),
      a * 0.4 + (k % 4) * 0.26,
      Math.floor(k / 8) * 0.1,
      b * 0.3 + (Math.floor(k / 4) % 2) * 0.15,
    );
  for (let k = 0; k < 6; k++)
    S.box(a * 0.9, 0.07, 0.14, k % 2 ? '#c9a06a' : '#b98a5c', -a * 0.4, Math.floor(k / 3) * 0.08, b * 0.2 + (k % 3) * 0.17);
  K.block(u - a * 0.9, u + a * 0.95, v + b * 0.1, v + b * 0.6, 0.4);
}
