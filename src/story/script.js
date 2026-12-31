// Đọc một câu trong kịch bản: "Lan (buồn): Câu nói" thành người nói, dáng, nét mặt và lời.
import { byName } from '../../data/residents.js';

// dáng, độ vui từ -1 tới 1, độ căng của chân mày
const MOOD = {
  giận: ['cai', -0.9, 1],
  gắt: ['cai', -0.7, 0.8],
  buồn: ['buon', -1, -1],
  khóc: ['khoc', -1, -1],
  vui: ['noi', 1, 0],
  cười: ['noi', 1, 0],
  mừng: ['vui', 1, 0],
  lo: ['nghi', -0.6, -1],
  sợ: ['so', -0.8, -1],
  nghĩ: ['nghi', 0, -0.2],
  chỉ: ['chi', 0.3, 0],
  đưa: ['dua', 0.4, 0],
  'xin lỗi': ['xin', -0.4, -0.8],
  vẫy: ['vay', 1, 0],
  nhỏ: ['nghe', 0.1, -0.2],
  ngượng: ['tay', 0.5, -0.5],
  lạnh: ['khoanh', -0.5, 0.5],
  nghiêm: ['khoanh', -0.1, 0.4],
  hát: ['dan', 0.7, 0],
  ôm: ['om', 0.9, 0],
  đọc: ['doc', 0.2, 0],
  im: ['dung', -0.2, 0],
  'thở dài': ['tay', -0.5, -0.7],
};
const LINE = /^([^:()\n]{1,20}?)(?:\s*\(([^)]+)\))?:\s+([\s\S]+)$/,
  OTHER = ['Bạn', 'Loa phường', 'Mít', 'Điện thoại', 'Cả xóm', 'Tụi nhỏ'];
export function parse(s) {
  const m = LINE.exec(s);
  if (!m || (byName[m[1]] === undefined && !OTHER.includes(m[1]))) return { text: s };
  const k = MOOD[m[2]?.split(',')[0].trim()];
  return {
    who: m[1],
    i: byName[m[1]] ?? (m[1] === 'Bạn' ? 'ban' : -1),
    mood: m[2],
    act: k?.[0],
    smile: k?.[1] ?? 0.25,
    brow: k?.[2] ?? 0,
    text: m[3],
  };
}
export const known = m => MOOD[m] !== undefined;
/* {ten} tên bạn, {ac} anh hoặc chị */
export const words = (s, me) =>
  s
    .replace(/\{ten\}/g, me?.ten || 'bạn')
    .replace(/\{ac\}/g, me?.g === 'm' ? 'anh' : 'chị')
    .replace(/\{AC\}/g, me?.g === 'm' ? 'Anh' : 'Chị');
