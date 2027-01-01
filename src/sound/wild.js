// Chim, dế, ếch: lâu lâu mới kêu, mỗi lần ở một phía, xa gần khác nhau.
const any = (a, b) => a + Math.random() * (b - a),
  some = n => Math.floor(Math.random() * n);

export function createWild(M, store) {
  const CRICKETS = [-0.7, 0.1, 0.65].map((pan, n) => ({ pan, n, left: 0, wait: any(0, 3), beat: 0.5, gain: 1 }));
  let bird = 1.5,
    frog = 1;
  /* birds: những loài chim ở chỗ này, loài nào ghi nhiều lần thì hay kêu hơn. crickets, frogs: to cỡ nào, 0 là không có */
  return (dt, { birds = [], crickets = 0, frogs = 0 }) => {
    if (birds.length && (bird -= dt) < 0) {
      bird = any(1.4, 7);
      M.soon(store.get('chim', birds[some(birds.length)], some(6)), 'canh', {
        gain: any(0.3, 1),
        pan: any(-0.85, 0.85),
        rate: any(0.94, 1.06),
      });
    }
    for (const c of crickets ? CRICKETS : []) {
      if ((c.wait -= dt) > 0) continue;
      if (c.left-- > 0) {
        c.wait = c.beat;
        M.soon(store.get('de', c.n), 'canh', { gain: crickets * c.gain, pan: c.pan });
      } else Object.assign(c, { left: 5 + some(10), wait: any(1, 5), beat: any(0.4, 0.62), gain: any(0.35, 1) });
    }
    if (frogs && (frog -= dt) < 0) {
      frog = any(0.4, 3);
      M.soon(store.get('ech', some(5)), 'canh', { gain: frogs * any(0.3, 1), pan: any(-0.8, 0.8), rate: any(0.9, 1.1) });
    }
  };
}
