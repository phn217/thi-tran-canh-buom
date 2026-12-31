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
  rom: () =>
    '<ellipse cx="36" cy="24" rx="34" ry="7.5" fill="#e3c57c" stroke="#c4a259" stroke-width="1.2"/><path d="M20 23C19 3 53 3 52 23c-9 3.6-23 3.6-32 0z" fill="#ecd296"/><path d="M19.8 18.5c9 3.6 23.4 3.6 32.4 0l.2 5c-9.6 3.6-23.2 3.6-32.8 0z" fill="#b4452e"/>',
  taibeo: c =>
    `<path d="M20 22C20 4 52 4 52 22z" fill="${c}"/><path d="M20 19h32l9 12c-15-6-35-6-50 0z" fill="${c}"/><path d="M20 19.5c10 2 22 2 32 0M15 27c13-4.6 29-4.6 42 0" stroke="rgba(0,0,0,.22)" stroke-width="1.3" fill="none"/>`,
  len: c =>
    `<circle cx="36" cy="6" r="5.4" fill="#fbfaf5"/><path d="M18 27C16 1 56 1 54 27z" fill="${c}"/><rect x="15.5" y="22" width="41" height="9" rx="4.5" fill="${c}"/><rect x="15.5" y="22" width="41" height="9" rx="4.5" fill="rgba(255,255,255,.55)"/><path d="M27 11v10M36 9v12M45 11v10" stroke="rgba(0,0,0,.14)" stroke-width="1.5"/>`,
  no: c =>
    `<path d="M50 17l-11-7.5c-2 4-2 10 0 15zM50 17l11-7.5c2 4 2 10 0 15z" fill="${c}" stroke="rgba(0,0,0,.18)"/><circle cx="50" cy="17" r="3.4" fill="${c}" stroke="rgba(0,0,0,.25)"/>`,
  tai: c =>
    `<path d="M19 24L20 4l14 10zM53 24L52 4 38 14z" fill="${c}"/><path d="M22.5 17.5l.6-8.5 6.4 4.8zM49.5 17.5L48.9 9l-6.4 4.8z" fill="#f6b8c6"/>`,
  hoa: () =>
    [-1.35, -1, -0.66, -0.33, 0, 0.33, 0.66, 1, 1.35]
      .map((a, k) => {
        const x = 36 + Math.sin(a) * 19.5,
          y = 31 - Math.cos(a) * 14;
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.3" fill="${['#d8377a', '#e8689c', '#6fae5a'][k % 3]}"/>${k % 3 < 2 ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.2" fill="#fff2c4"/>` : ''}`;
      })
      .join(''),
  sen: () =>
    `<ellipse cx="45" cy="30" rx="6" ry="4" fill="#6fae5a"/>${[0, 60, 120, 180, 240, 300].map((a, k) => `<ellipse cx="52" cy="17.5" rx="3.6" ry="6.5" transform="rotate(${a} 52 24)" fill="${k % 2 ? '#f0a0bc' : '#e8769f'}"/>`).join('')}<circle cx="52" cy="24" r="3.2" fill="#f2c14e"/>`,
  dong: c =>
    `<path d="M16 28C14 4 58 4 56 28c-2 2-4 1-5-1-4-11-26-11-30 0-1 2-3 3-5 1z" fill="${c}" stroke="rgba(0,0,0,.2)"/><path d="M18.5 25c3-15 32-15 35 0M17 20.5c5-15 33-15 38 0" stroke="rgba(255,255,255,.45)" stroke-width="1.3" fill="none"/>`,
};
const line = 'stroke="rgba(0,0,0,.18)" stroke-width="1"';
/* Những món thấy được từ vai trở lên: sau lưng, trên áo, quanh cổ, trên mắt */
const BEHIND = {
  canh: c =>
    `<path d="M31 58C20 28 5 20 2 28c-3 10 8 27 29 34zM41 58c11-30 26-38 29-30 3 10-8 27-29 34z" fill="${c}" stroke="#2b2226" stroke-width="3" stroke-linejoin="round"/><path d="M26 50c-5-9-11-15-16-16M46 50c5-9 11-15 16-16" stroke="#fff3d0" stroke-width="2.5" stroke-linecap="round" fill="none"/>`,
  balo: c => `<rect x="15" y="47" width="42" height="26" rx="8" fill="${c}" ${line}/>`,
  gui: () => '<path d="M15 46h42l-3 26H18z" fill="#cfa66c"/><path d="M15 46h42v4H15.5z" fill="#a87f48"/>',
};
const OVER = {
  soc: c => `<path d="M12.5 63.5c14-5.5 33-5.5 47 0M9 70.5c17-5.5 37-5.5 54 0" stroke="${c}" stroke-width="3.4" fill="none"/>`,
  bong: () =>
    [
      [18, 63, '#fffaf0'],
      [26, 69, '#d8377a'],
      [30, 60, '#fffaf0'],
      [43, 61, '#f2c14e'],
      [47, 69, '#fffaf0'],
      [55, 64, '#d8377a'],
    ]
      .map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="${c}"/>`)
      .join(''),
  sao: () => `<path d="${STAR}" transform="translate(36 65.5) scale(.36)" fill="#ffd93b"/>`,
  baba: (c, L) =>
    `<path d="M30.5 52L36 61l5.5-9z" fill="${L.da}"/><path d="M36 61v11" stroke="rgba(0,0,0,.2)"/><circle cx="36" cy="65" r="1.2" fill="#efece0"/><circle cx="36" cy="70" r="1.2" fill="#efece0"/>`,
  khoac: c =>
    `<path d="M8 72c1-14 11-19 23-19.4L28.5 72zM64 72c-1-14-11-19-23-19.4L43.5 72z" fill="${c}" ${line}/><path d="M31 53l-5 8 3.5 3M41 53l5 8-3.5 3" fill="none" stroke="rgba(0,0,0,.28)" stroke-width="1.3"/>`,
  yem: c => `<path d="M20 55.5L25 72h22l5-16.5-5-1.3L43.5 64h-15L25 54.2z" fill="${c}" ${line}/>`,
  mua: c => `<path d="M4 72c1-16 13-21 32-21s31 5 32 21z" fill="${c}" ${line}/><path d="M36 56v16" stroke="rgba(0,0,0,.2)"/>`,
};
const STAR = 'M0-13L3.4-4.2 12.4-4 5.5 1.8 7.6 10.5 0 5.5-7.6 10.5-5.5 1.8-12.4-4-3.4-4.2z';
const NECK = {
  dai: (c, L) => `<path d="M29.5 50.5c4 2 9 2 13 0v5.5c-4 2.4-9 2.4-13 0z" fill="${L.ao}" ${line}/>`,
  somi: () => `<path d="M30.5 51l5.5 8-6.5 4.5-5-9.5zM41.5 51L36 59l6.5 4.5 5-9.5z" fill="#fff" ${line}/>`,
  cavat: c => `<path d="M34 58h4l2.5 14h-9z" fill="${c}"/><path d="M33.3 57h5.4l-1 3.6h-3.4z" fill="${c}" ${line}/>`,
  trum: (c, L) =>
    `<path d="M22 60c0-13 28-13 28 0-4-5-24-5-28 0z" fill="${L.ao}" ${line}/><path d="M31 59v8M41 59v8" stroke="#fbfaf5" stroke-width="1.6" stroke-linecap="round"/>`,
  khanlen: c =>
    `<path d="M41 56l8-1 1.5 17h-8z" fill="${c}" ${line}/><path d="M24.5 50c5 4.5 18 4.5 23 0l1.5 7c-6 6-20 6-26 0z" fill="${c}" ${line}/>`,
  ran: () =>
    `<path d="M28 56l8-1-2 17h-8zM36 55l8 1 2 16h-8z" fill="#f4f1e6" ${line}/><path d="M24.5 50c5 4.5 18 4.5 23 0l1.5 7c-6 6-20 6-26 0z" fill="#f4f1e6" ${line}/><path d="M28 52.5l1 6M33 53.5v6.5M39 53.5v6.5M44 52.5l-1 6M27 62h8M37 62h8M26.5 67.5h7.5M38.5 67.5H46" stroke="#2a3234" stroke-width="2.2"/>`,
  balo: c =>
    `<path d="M21 55.5V72M51 55.5V72" stroke="${c}" stroke-width="6"/><path d="M21 55.5V72M51 55.5V72" stroke="rgba(0,0,0,.16)" stroke-width="6"/>`,
  gui: () => '<path d="M21 55.5V72M51 55.5V72" stroke="#8a6a48" stroke-width="4"/>',
  tui: () => '<path d="M24 54l25 18" stroke="#b9a77e" stroke-width="3.6"/>',
};
const EYES = {
  kinh: () =>
    '<g stroke="#24302f" stroke-width="1.5" fill="rgba(255,255,255,.25)"><circle cx="30" cy="36" r="5"/><circle cx="42" cy="36" r="5"/><path d="M35 36h2"/></g>',
  ram: () =>
    '<path d="M20 34h32" stroke="#161c1e" stroke-width="1.8"/><path d="M23.5 33.5h11.5c.4 5-1.6 8-5.5 8s-6.4-3-6-8zM37 33.5h11.5c.4 5-2.1 8-6 8s-5.9-3-5.5-8z" fill="#161c1e"/><path d="M26 35.5l3 0M39.5 35.5l3 0" stroke="rgba(255,255,255,.45)" stroke-width="1.4"/>',
  tim: () =>
    ['29.5', '42.5']
      .map(
        x =>
          `<path d="M0 6C-8.5 0-6-6.5 0-3 6-6.5 8.5 0 0 6z" transform="translate(${x} 36)" fill="rgba(224,64,127,.82)" stroke="#b82a62" stroke-width="1.3"/>`,
      )
      .join('') + '<path d="M34.8 35h2.4" stroke="#b82a62" stroke-width="1.5"/>',
};
/* Vẽ những món có mặc, theo đúng thứ tự ghi trong bảng */
const wear = (table, L) =>
  Object.keys(table)
    .filter(k => L[k])
    .map(k => table[k](L[k], L))
    .join('');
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
  return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 72 72" aria-hidden="true">${wear(BEHIND, L)}${(BACK[L.toc] || (() => ''))(hair)}
  <path d="M8 72c1-14 12-19 28-19s27 5 28 19z" fill="${L.ao}"/>${L.khan ? '<path d="M27 55l9 6 9-6-4 12-5-6-5 6z" fill="#da251d"/>' : ''}${L.tap ? `<path d="M24 57h24l3 15H21z" fill="${L.tap}"/>` : ''}${wear(OVER, L)}
  <path d="M31 46h10v9c-3 3-7 3-10 0z" fill="${L.da}"/><path d="M31 50c3 3 7 3 10 0v2c-3 3-7 3-10 0z" fill="rgba(90,50,30,.18)"/>${wear(NECK, L)}
  <circle cx="19.5" cy="37" r="3" fill="${L.da}"/><circle cx="52.5" cy="37" r="3" fill="${L.da}"/><ellipse cx="36" cy="35" rx="16" ry="17" fill="${L.da}"/>
  ${L.toc === 'troc' ? '' : (FRONT[L.toc] || FRONT.ngan)(hair)}
  ${eyes}<path d="M26.5 ${30.5 - b}L33 ${30 + b}M45.5 ${30.5 - b}L39 ${30 + b}" stroke="${hair === '#dcdcd8' ? '#a9a9a4' : hair}" stroke-width="2" stroke-linecap="round"/>${mouth}${old}
  <circle cx="26" cy="42" r="2.6" fill="rgba(216,55,122,.16)"/><circle cx="46" cy="42" r="2.6" fill="rgba(216,55,122,.16)"/>
  ${L.rau ? `<path d="M28 45c3-2 13-2 16 0 1 9-4 13-8 14-4-1-9-5-8-14zm4 1.5c2 2 6 2 8 0-2-1-6-1-8 0z" fill="${hair}"/>` : ''}${wear(EYES, L)}
  ${L.non ? HAT[L.non](L.maunon || '#2b6f8f') : ''}</svg>`;
}
const OTHER = { 'Loa phường': 'loa', 'Điện thoại': 'dt', Mít: 'meo', 'Cả xóm': 'nhom', 'Tụi nhỏ': 'nhom' };
export const badge = (who, size = 40) => `<span class="mat huy">${icon(OTHER[who] || 'nhom', size)}</span>`;
