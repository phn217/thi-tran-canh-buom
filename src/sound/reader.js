// Đọc một câu thành tiếng theo đúng nhịp chữ hiện ra. Khung nói chuyện, loa phường và người đứng nói chuyện ngoài đường đều dùng chỗ này.
import { script, shownAt } from './voice.js';

const AHEAD = 7; // nhờ vẽ trước bấy nhiêu chữ

export function createReader(M, store) {
  /*
   * who: { voices, thin } lấy từ src/play/voices.js, để trống là câu dẫn chuyện. speed: mấy ký tự một giây. wait: chờ mấy giây rồi mới đọc.
   * Mỗi khung hình gọi tick(dt), nó trả về số ký tự đã hiện
   */
  return (line, who, { speed = 48, gain = 1, pan = 0, mood = 0, wait = 0 } = {}) => {
    const plan = script(line, speed),
      { words } = plan,
      last = words.length,
      sounds = [];
    let t = -wait,
      k = 0;
    const draw = n => {
      const { text, sec, lift, ask } = words[n];
      if (!sec || !M.on) return null;
      return who
        ? store.make('chu', text, who.voices, { sec, lift, ask, mood, thin: !!who.thin, seed: n + line.length })
        : store.get('but', (n * 5 + line.length) % 7);
    };
    return {
      tick(dt) {
        t += dt;
        while (sounds.length < Math.min(last, k + AHEAD)) sounds.push(draw(sounds.length));
        for (; k < last && words[k].t <= t; k++) if (sounds[k]) M.soon(sounds[k], 'noi', { gain, pan });
        return t >= plan.long ? line.length : shownAt(plan, t, speed);
      },
      stop() {
        k = last;
        t = plan.long;
      },
      get done() {
        return t >= plan.long;
      },
    };
  };
}
