// Ai nói giọng gì: theo tuổi và giới, rồi mỗi người lệch đi một chút cho khỏi giống nhau.
import { CAST } from '../../data/residents.js';
import { voiceOf } from '../sound/voice.js';

const luck = i => ((i * 37) % 11) / 10,
  of = i => voiceOf({ g: CAST[i].g, age: CAST[i].age, luck: luck(i) });
/* Những giọng không phải của một người dân nào. thin: nghe qua loa, qua điện thoại */
const OTHER = {
  'Loa phường': { voices: [voiceOf({ g: 'f', age: 42, luck: 0.3 })], thin: true },
  'Điện thoại': { voices: [voiceOf({ g: 'f', age: 52, luck: 0.4 })], thin: true },
  'Cả xóm': {
    voices: [
      ['f', 45],
      ['m', 50],
      ['f', 30],
    ].map(([g, age], k) => voiceOf({ g, age, luck: k / 2 })),
  },
  'Tụi nhỏ': {
    voices: [
      ['f', 9],
      ['m', 10],
      ['f', 11],
    ].map(([g, age], k) => voiceOf({ g, age, luck: k / 2 })),
  },
};

export function createVoices(app) {
  /* who: tên hiện trên khung. i: số của người đó, 'ban' là bạn. Câu dẫn chuyện thì trả về rỗng */
  return ({ who, i }) => {
    if (i === 'ban') return { voices: [voiceOf({ g: app.game.me?.g || 'f', age: 26 })] };
    if (i >= 0) return { voices: [of(i)] };
    return OTHER[who] || null;
  };
}
