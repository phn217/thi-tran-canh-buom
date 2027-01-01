// Kho tiếng: tiếng nào cần thì nhờ luồng riêng vẽ ra, tiếng nào dùng nhiều lần thì cất lại.
import { draw } from './draw.js';
import { RATE } from './wave.js';

function pack(a) {
  const b = new AudioBuffer({ length: a.length, sampleRate: RATE, numberOfChannels: 1 });
  b.copyToChannel(a, 0);
  return b;
}

export function createStore() {
  const jobs = new Map(), // việc đang chờ vẽ
    kept = new Map();
  let worker = null,
    count = 0;
  const finish = (id, a) => {
    jobs.get(id)?.done(pack(a));
    jobs.delete(id);
  };
  const here = id => setTimeout(() => jobs.has(id) && finish(id, draw(jobs.get(id).what, jobs.get(id).args)));
  /* Trình duyệt không cho mở luồng riêng thì vẽ ngay tại chỗ */
  const alone = () => {
    worker = null;
    for (const id of jobs.keys()) here(id);
  };
  function open() {
    try {
      worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
      worker.onmessage = ({ data }) => finish(data.id, data.a);
      worker.onerror = alone;
    } catch {
      alone();
    }
  }
  /* Vẽ một tiếng chỉ dùng một lần, ví dụ một chữ trong câu nói. Trả về lời hứa */
  const make = (what, ...args) =>
    new Promise(done => {
      if (!count) open();
      const id = ++count;
      jobs.set(id, { what, args, done });
      if (worker) worker.postMessage({ id, what, args });
      else here(id);
    });
  /* Tiếng dùng nhiều lần thì vẽ một lần thôi */
  const get = (what, ...args) => {
    const key = [what, ...args].join();
    if (!kept.has(key)) kept.set(key, make(what, ...args));
    return kept.get(key);
  };
  return { make, get };
}
