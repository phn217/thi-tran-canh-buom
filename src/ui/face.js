// Chân dung nhỏ, vẽ theo đúng màu áo, kiểu tóc, nón, kính của từng người trong thị trấn.
import { icon } from './dom.js';

const BACK = {
  // phần tóc nằm sau đầu
  dai: c => `<path d="M19 34c0-22 34-22 34 0 0 10 2 16 3 22H16c1-6 3-12 3-22z" fill="${c}"/>`,
  bob: c => `<path d="M19 33c-1-21 35-21 34 0 0 7 0 10-1 13H20c-1-3-1-6-1-13z" fill="${c}"/>`,
  duoi: c => `<path d="M49 24c9 2 9 16 5 26-3-3-6-10-6-16z" fill="${c}"/>`,
  bui: c => `<circle cx="36" cy="13" r="7" fill="${c}"/>`,
  bim: c =>
    `<circle cx="17" cy="36" r="5" fill="${c}"/><circle cx="55" cy="36" r="5" fill="${c}"/><ellipse cx="15.5" cy="45" rx="3.5" ry="7" fill="${c}"/><ellipse cx="56.5" cy="45" rx="3.5" ry="7" fill="${c}"/>`,
  xoan: c => `<path d="M17 34c-3-10 4-22 19-22s22 12 19 22c0 6-3 9-4 9H21c-1 0-4-3-4-9z" fill="${c}"/>`,
};
const FRONT = {
  // phần tóc trước trán
  ngan: c => `<path d="M21 31c-2-19 32-19 30 0-2-5-4-8-7-9-6 2-13 2-17 1-3 2-5 4-6 8z" fill="${c}"/>`,
  dinh: c =>
    `<path d="M21 30c-1-7 1-11 4-13l1-5 4 3 3-5 3 4 4-4 2 5 4-2 1 5c3 3 5 6 4 12-2-4-4-6-7-7-6 1-12 1-16 0-3 1-5 3-7 7z" fill="${c}"/>`,
  dai: c => `<path d="M20 34c-2-22 34-22 32 0-3-6-6-10-13-13-5 5-14 5-19 13z" fill="${c}"/>`,
  bob: c => `<path d="M20 36c-3-24 35-24 32 0-1-5-2-8-4-10-8 1-16 1-24 0-2 2-3 5-4 10z" fill="${c}"/>`,
  duoi: c => `<path d="M20 32c-1-21 33-21 32 0-3-6-7-9-13-11-7 1-15 4-19 11z" fill="${c}"/>`,
  bui: c => `<path d="M20 32c-1-20 33-20 32 0-3-7-8-10-16-10s-13 3-16 10z" fill="${c}"/>`,
  bim: c => `<path d="M20 33c-2-22 34-22 32 0-2-6-7-9-16-11-9 2-14 5-16 11z" fill="${c}"/>`,
  xoan: c => `<path d="M21 31c-1-6 3-8 6-9 3 2 6 0 9-1 3 2 7 1 9 1 3 1 7 4 6 9 2-14-6-17-15-17s-17 3-15 17z" fill="${c}"/>`,
  hoi: c => `<path d="M19 38c-2-5-1-10 2-13 0 5 0 9 1 13zM53 38c2-5 1-10-2-13 0 5 0 9-1 13z" fill="${c}"/>`,
};
const HAT = {
  la: () =>
    '<path d="M6 27L36 5l30 22c-18 5-42 5-60 0z" fill="#ecd9a4" stroke="#c9ae6c" stroke-width="1.5"/><path d="M17 21c12 3 26 3 38 0M26 14c7 2 13 2 20 0" stroke="#c9ae6c" stroke-width="1.2" fill="none"/>',
  luoi: c =>
    `<path d="M19 26c0-19 34-19 34 0z" fill="${c}"/><path d="M17 26c10-4 28-4 38 0 3 1 4 4 2 5-12-4-30-4-42 0-2-1-1-4 2-5z" fill="${c}" stroke="rgba(0,0,0,.25)"/>`,
  bh: c => `<path d="M16 30c-2-26 42-26 40 0z" fill="${c}"/><path d="M18 28h36l1 4H17z" fill="#e8ecea"/>`,
};
/* L là vẻ ngoài lấy từ data/looks.js, vui từ -1 tới 1, may (chân mày) từ -1 tới 1 */
export function portrait(L, { vui = 0.2, may = 0, size = 72, cls = 'mat' } = {}) {
  const hair = L.mautoc || '#231a18',
    y = 47 + (vui < 0 ? 1.5 : 0),
    c = vui * 6,
    b = may * 2.4;
  const old =
    L.gia > 0.2
      ? '<path d="M27 43c2 1 3 2 4 4M45 43c-2 1-3 2-4 4" stroke="rgba(120,70,40,.35)" stroke-width="1.2" fill="none"/>'
      : '';
  const eyes =
    vui > 0.75
      ? '<path d="M27 36c1.5-2.5 4.5-2.5 6 0M39 36c1.5-2.5 4.5-2.5 6 0" stroke="#1d1716" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
      : '<ellipse cx="30" cy="36" rx="2" ry="2.6" fill="#1d1716"/><ellipse cx="42" cy="36" rx="2" ry="2.6" fill="#1d1716"/>';
  const mouth =
    vui > 0.75
      ? `<path d="M30 45c2 5.5 10 5.5 12 0z" fill="#8c3b32"/>`
      : `<path d="M30.5 ${y - c / 3}c3 ${c} 8 ${c} 11 0" stroke="#8c3b32" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 72 72" aria-hidden="true">${(BACK[L.toc] || (() => ''))(hair)}
  <path d="M8 72c1-14 12-19 28-19s27 5 28 19z" fill="${L.ao}"/>${L.khan ? '<path d="M27 55l9 6 9-6-4 12-5-6-5 6z" fill="#da251d"/>' : ''}${L.tap ? `<path d="M24 57h24l3 15H21z" fill="${L.tap}"/>` : ''}
  <path d="M31 46h10v9c-3 3-7 3-10 0z" fill="${L.da}"/><path d="M31 50c3 3 7 3 10 0v2c-3 3-7 3-10 0z" fill="rgba(90,50,30,.18)"/>
  <circle cx="19.5" cy="37" r="3" fill="${L.da}"/><circle cx="52.5" cy="37" r="3" fill="${L.da}"/><ellipse cx="36" cy="35" rx="16" ry="17" fill="${L.da}"/>
  ${L.toc === 'troc' ? '' : (FRONT[L.toc] || FRONT.ngan)(hair)}
  ${eyes}<path d="M26.5 ${30.5 - b}L33 ${30 + b}M45.5 ${30.5 - b}L39 ${30 + b}" stroke="${hair === '#dcdcd8' ? '#a9a9a4' : hair}" stroke-width="2" stroke-linecap="round"/>${mouth}${old}
  <circle cx="26" cy="42" r="2.6" fill="rgba(216,55,122,.16)"/><circle cx="46" cy="42" r="2.6" fill="rgba(216,55,122,.16)"/>
  ${L.rau ? `<path d="M28 45c3-2 13-2 16 0 1 9-4 13-8 14-4-1-9-5-8-14zm4 1.5c2 2 6 2 8 0-2-1-6-1-8 0z" fill="${hair}"/>` : ''}${L.kinh ? '<g stroke="#24302f" stroke-width="1.5" fill="rgba(255,255,255,.25)"><circle cx="30" cy="36" r="5"/><circle cx="42" cy="36" r="5"/><path d="M35 36h2"/></g>' : ''}
  ${L.non ? HAT[L.non](L.maunon || '#2b6f8f') : ''}</svg>`;
}
const OTHER = { 'Loa phường': 'loa', 'Điện thoại': 'dt', Mít: 'meo', 'Cả xóm': 'nhom', 'Tụi nhỏ': 'nhom' };
export const badge = (who, size = 40) => `<span class="mat huy">${icon(OTHER[who] || 'nhom', size)}</span>`;
