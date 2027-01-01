// Danh mục các tiếng: đưa tên và số liệu vào thì ra một dãy số, 44100 số cho mỗi giây. Chạy được cả ngoài trình duyệt nên dễ đo và dễ thử.
import { chime, note } from './chimes.js';
import { bird, bubbles, cicada, cricket, drops, frog, thunder } from './nature.js';
import { footstep } from './steps.js';
import { bicycle, engine, murmur } from './street.js';
import { pencil, word } from './voice.js';

const DRAW = {
  buoc: footstep,
  chu: word,
  but: pencil,
  hieu: chime,
  not: note,
  chim: bird,
  de: cricket,
  ech: frog,
  sam: thunder,
  ve: cicada,
  giot: drops,
  bot: bubbles,
  may: engine,
  dap: bicycle,
  dong: murmur,
};
export const draw = (what, args) => DRAW[what](...args);
