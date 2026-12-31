// Vài hàm nhỏ để dựng giao diện, và bộ biểu tượng vẽ bằng nét.
export const $ = (q, root = document) => root.querySelector(q);
export const $$ = (q, root = document) => [...root.querySelectorAll(q)];

/* h('button', { class: 'btn', onclick }, 'Chữ', nútCon) */
export function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e[k] = v;
    else if (k in e && k !== 'list' && k !== 'form') e[k === 'class' ? 'className' : k] = v;
    else e.setAttribute(k === 'class' ? 'class' : k, v === true ? '' : v);
  }
  e.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false));
  return e;
}
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const show = (e, on = true) => {
  if (e.hidden === on) e.hidden = !on;
};
export const calm = matchMedia('(prefers-reduced-motion: reduce)');

const PATHS = {
  so: '<path d="M6 3h11a2 2 0 0 1 2 2v16H8a2 2 0 0 1-2-2z"/><path d="M3.5 7H7M3.5 12H7M3.5 17H7M10 8h5M10 12h5"/>',
  ban: '<path d="M3 6l6-2.5 6 2.5 6-2.5V18l-6 2.5L9 18l-6 2.5z"/><path d="M9 3.5V18M15 6v14.5"/>',
  mat: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  tren: '<path d="M4 20l8-3.5L20 20 12 3z"/><path d="M12 3v13.5"/>',
  chinh:
    '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>',
  dong: '<path d="M5 5l14 14M19 5L5 19"/>',
  trai: '<path d="M4 11a8 8 0 1 1 2.4 6.6"/><path d="M4 5v6h6"/>',
  phai: '<path d="M20 11a8 8 0 1 0-2.4 6.6"/><path d="M20 5v6h-6"/>',
  cong: '<path d="M12 5v14M5 12h14"/>',
  tru: '<path d="M5 12h14"/>',
  xoay: '<ellipse cx="12" cy="12" rx="9.5" ry="4"/><path d="M16.5 17.5l2.8-2.9-3.7-1.2"/><path d="M12 4v5"/>',
  xuong: '<path d="M12 3v13"/><path d="M6.5 11l5.5 5.5 5.5-5.5"/><path d="M5 21h14"/>',
  gio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.5l3.5 2"/>',
  nha: '<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/><path d="M10 20v-5h4v5"/>',
  loa: '<path d="M4 10v4h3l7 4V6l-7 4z"/><path d="M17.5 9a4 4 0 0 1 0 6M20 6.5a8 8 0 0 1 0 11"/>',
  dt: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M10.5 18.5h3"/>',
  nhom: '<circle cx="8" cy="9" r="3"/><circle cx="16.5" cy="10" r="2.5"/><path d="M2.5 20c0-4 2.5-6 5.5-6s5.5 2 5.5 6M14.5 15c3.5-.8 6.5 1 6.5 5"/>',
  meo: '<path d="M5 9V4l4 3h6l4-3v5c1 6-2.5 10-7 10S4 15 5 9z"/><path d="M9 12h.01M15 12h.01M10.5 15.5c1 .8 2 .8 3 0"/>',
  tay: '<path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V11M11 10.5v-6a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v8c0 4-2 7-6 7-3 0-4.5-1.5-6-4l-2-3.5a1.4 1.4 0 0 1 2.3-1.5L8 14.5"/>',
  ngu: '<path d="M19 14.5A8 8 0 1 1 10 4.5a6.5 6.5 0 0 0 9 10z"/>',
  anh: '<rect x="3" y="6" width="18" height="14" rx="2"/><circle cx="12" cy="13" r="3.7"/><path d="M8 6l1.5-2.5h5L16 6"/>',
  tien: '<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H17v3"/><path d="M4 7.5V17a2 2 0 0 0 2 2h13a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1H4.5"/><path d="M16 13.5h.01"/>',
  cho: '<path d="M12 3l8 4.2v9.2L12 21l-8-4.6V7.2z"/><path d="M4 7.2l8 4.4 8-4.4M12 11.6V21M8 5.2l8 4.4"/>',
  ao: '<path d="M8.5 3.5L3 6.5l2 5 2.5-1V20.5h9V10.5l2.5 1 2-5-5.5-3c-1 2.6-6 2.6-7 0z"/>',
  tieng: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
};
export const icon = (name, size = 22) =>
  `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name] || ''}</svg>`;
const SKY = {
  nang: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3L7 7M17 17l1.7 1.7M18.7 5.3L17 7M7 17l-1.7 1.7"/>',
  oi: '<path d="M7.5 13a4.5 4.5 0 1 1 9 0"/><path d="M12 3v2.5M4 13H2.5M21.5 13H20M5.6 6.6L7.3 8.3M18.4 6.6l-1.7 1.7M4 17h16M7 20.5h10"/>',
  am: '<path d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 11a3.6 3.6 0 0 0 1 7z"/>',
  mua: '<path d="M7 14h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 7a3.6 3.6 0 0 0 1 7z"/><path d="M8 17l-1 3M12.5 17l-1 3M17 17l-1 3"/>',
  bao: '<path d="M7 13h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 6a3.6 3.6 0 0 0 1 7z"/><path d="M13 13l-3 4.5h4L11 22"/>',
};
export const skyIcon = (k, size = 20) =>
  `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SKY[k] || SKY.nang}</svg>`;
export const SKY_NAME = { nang: 'nắng', am: 'âm u', oi: 'oi bức', mua: 'mưa', bao: 'bão' };

const DAYS = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
export const weekday = d => DAYS[d % 7];
export const clock = hour => {
  const h = Math.floor(hour) % 24,
    m = Math.floor((hour % 1) * 6) * 10;
  return `${h}:${String(m).padStart(2, '0')}`;
};
