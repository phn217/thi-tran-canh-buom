// Hình vẽ nhỏ trong các trò: đọt chè, búp sen, con cá, cái lu, con vịt…
const svg = body => `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">${body}</svg>`;
const eye = (x, y, r = 2.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1d1716"/>`;

export const DRAW = Object.fromEntries(
  Object.entries({
    /* hái chè */
    dot: '<path d="M32 60V34" stroke="#5d8f3c" stroke-width="4"/><path d="M32 44C14 44 7 30 7 21c15 0 25 8 25 23z" fill="#8fc650"/><path d="M32 44c18 0 25-14 25-23-15 0-25 8-25 23z" fill="#a9d867"/><path d="M32 38c-8-9-6-22 0-31 6 9 8 22 0 31z" fill="#d6f08f"/>',
    gia: `<path d="M32 61V46" stroke="#3b5a2c" stroke-width="4"/><path d="M32 50C11 46 9 23 32 4c23 19 21 42 0 46z" fill="#3f6b35"/><path d="M32 48V14M32 38l-11-9M32 38l11-9M32 27l-8-7M32 27l8-7" stroke="#2c4d27" stroke-width="2" fill="none"/>${eye(22, 36, 3.2)}${eye(43, 25, 2.6)}`,
    sau: `<g fill="#7cae3f"><circle cx="12" cy="42" r="9"/><circle cx="24" cy="34" r="10"/><circle cx="37" cy="37" r="10"/><circle cx="50" cy="29" r="11"/></g>${eye(47, 27)}${eye(54, 27)}<path d="M46 18l-4-8M54 18l4-8" stroke="#4c7a24" stroke-width="2.6" stroke-linecap="round"/><path d="M46 34c2 3 6 3 8 0" stroke="#4c7a24" stroke-width="2.2" fill="none"/>`,
    /* hái sen */
    sen: '<path d="M32 62V42" stroke="#4c8c5a" stroke-width="4"/><path d="M32 48C12 44 12 20 32 4c20 16 20 40 0 44z" fill="#f0a0bc"/><path d="M32 48c-10-6-11-26 0-44 11 18 10 38 0 44z" fill="#e36a9c"/><path d="M32 48C15 47 8 34 11 23c9 2 17 11 21 25zM32 48c17-1 24-14 21-25-9 2-17 11-21 25z" fill="#f7c2d4"/>',
    guong:
      '<path d="M32 62V36" stroke="#8a7358" stroke-width="4"/><path d="M11 22h42L42 42H22z" fill="#7f6040"/><ellipse cx="32" cy="22" rx="21" ry="9" fill="#a98a60"/><g fill="#5a432c"><circle cx="22" cy="21" r="2.6"/><circle cx="32" cy="18" r="2.6"/><circle cx="42" cy="21" r="2.6"/><circle cx="32" cy="26" r="2.6"/></g>',
    ech: `<path d="M13 52l-8 6M51 52l8 6" stroke="#4c8c3f" stroke-width="6" stroke-linecap="round"/><ellipse cx="32" cy="42" rx="21" ry="15" fill="#5fa650"/><circle cx="19" cy="24" r="9" fill="#5fa650"/><circle cx="45" cy="24" r="9" fill="#5fa650"/><circle cx="19" cy="23" r="5" fill="#fff"/><circle cx="45" cy="23" r="5" fill="#fff"/>${eye(19, 23, 2.6)}${eye(45, 23, 2.6)}<path d="M20 43c6 6 18 6 24 0" stroke="#2c5a2a" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    /* hái rau */
    cai: '<path d="M32 60C14 56 4 42 8 25c8-1 12 3 14 8-3-13 2-23 10-28 8 5 13 15 10 28 2-5 6-9 14-8 4 17-6 31-24 35z" fill="#6fb04f"/><path d="M32 60C22 50 20 34 24 22c5 2 7 7 8 12 1-5 3-10 8-12 4 12 2 28-8 38z" fill="#a9d867"/><path d="M32 60V30" stroke="#f4f8df" stroke-width="5" stroke-linecap="round"/>',
    cachua:
      '<ellipse cx="32" cy="38" rx="24" ry="21" fill="#e2492f"/><path d="M15 32c2-7 7-10 12-11" stroke="#f79a80" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M32 20c-6-6-13-5-17-2 5 1 8 4 10 8 2-3 4-4 7-4s5 1 7 4c2-4 5-7 10-8-4-3-11-4-17 2z" fill="#4c8c3f"/><path d="M32 20c0-6 2-10 5-13" stroke="#4c8c3f" stroke-width="4" fill="none" stroke-linecap="round"/>',
    co: '<g fill="none" stroke-width="5.5" stroke-linecap="round"><path d="M30 60C28 40 20 26 8 20" stroke="#8a9a4a"/><path d="M32 60C31 38 32 20 30 5" stroke="#a3a85a"/><path d="M34 60c2-20 9-33 22-38" stroke="#8a9a4a"/><path d="M28 60c-3-10-9-16-18-18M37 60c3-9 9-14 17-15" stroke="#a3a85a"/></g>',
    oc: `<path d="M6 54c0-5 5-7 10-7h30c4-6 3-13 4-19 1-5 8-5 9 0 2 14-3 26-14 26z" fill="#d9b98a"/><circle cx="26" cy="33" r="18" fill="#a5683a"/><path d="M26 33c0-4 6-4 6 1 0 7-12 7-12-2 0-11 18-11 18 2" stroke="#6b3f20" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M51 26l-3-11M57 26l3-11" stroke="#d9b98a" stroke-width="3" stroke-linecap="round"/>${eye(48, 14, 2.4)}${eye(60, 14, 2.4)}`,
    /* gỡ lưới */
    ca: `<path d="M4 32l14-13v26z" fill="#4f7fa0"/><path d="M28 20c6-9 16-9 20 0z" fill="#4f7fa0"/><ellipse cx="37" cy="32" rx="23" ry="14" fill="#7fb8d8"/><path d="M29 25c4 4 4 10 0 14M37 24c4 5 4 11 0 16" stroke="#5a93b5" stroke-width="2.2" fill="none"/>${eye(50, 29, 3)}`,
    rong: '<g fill="none" stroke-width="7" stroke-linecap="round"><path d="M18 60c-9-14 8-21 0-38" stroke="#3f7a4c"/><path d="M33 60c9-16-8-26 2-50" stroke="#4f9a5c"/><path d="M48 60c-7-12 7-19 0-32" stroke="#2f6a44"/></g>',
    chai: '<rect x="26" y="4" width="12" height="9" rx="2" fill="#c2452d"/><path d="M24 15h16c1 9 7 10 7 19v21c0 3-2 5-5 5H22c-3 0-5-2-5-5V34c0-9 6-10 7-19z" fill="#cfe6ea"/><rect x="17" y="36" width="30" height="13" fill="#2b6f8f"/>',
    /* khiêng vác */
    lu: '<path d="M18 8h28l-3 8c12 4 17 14 17 24 0 12-8 21-15 21H19C12 61 4 52 4 40c0-10 5-20 17-24z" fill="#a5583a"/><ellipse cx="32" cy="8" rx="14" ry="4" fill="#4f2a1b"/><path d="M6 33c16 6 36 6 52 0" stroke="#7a3f26" stroke-width="3" fill="none"/><path d="M14 30c1-5 4-9 8-11" stroke="#cf8a66" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
    gach: '<g fill="#b4583c" stroke="#7a3520" stroke-width="2"><path d="M5 46h27v14H5zM32 46h27v14H32zM11 32h21v14H11zM32 32h21v14H32zM17 18h30v14H17z"/></g>',
    thung:
      '<g fill="#7fb8d8"><path d="M12 32c0-13 10-16 14-4zM26 32c1-15 12-16 15-3zM40 32c1-11 11-12 13-2z"/></g><path d="M4 30h56l-4 30H8z" fill="#c98a5a"/><path d="M5 40h54M7 50h50" stroke="#8a5a36" stroke-width="2.6"/>',
    /* bầy vịt */
    vit: `<path d="M22 54v7M34 54v7" stroke="#f2a03a" stroke-width="3.4" stroke-linecap="round"/><path d="M5 34c3 15 14 21 27 21s22-9 22-21c-6 5-13 5-17 0-8-8-23-6-32 0z" fill="#fdfdf6"/><circle cx="46" cy="21" r="11" fill="#fdfdf6"/><path d="M55 18l9 4-9 5z" fill="#f2a03a"/>${eye(48, 18, 2.4)}<path d="M15 40c6 7 17 7 23 0" stroke="#c4d1cc" stroke-width="2.8" fill="none" stroke-linecap="round"/>`,
    ga: `<path d="M25 54v7M36 54v7" stroke="#f2a03a" stroke-width="3" stroke-linecap="round"/><path d="M4 22c3 7 6 9 12 9-1 15 5 24 17 24s19-9 19-22c-8 6-14 2-18-2C26 23 14 28 4 22z" fill="#b4583c"/><circle cx="45" cy="22" r="10" fill="#b4583c"/><path d="M38 13c0-7 5-7 6-2 2-5 7-4 6 2z" fill="#da251d"/><path d="M54 20l8 4-8 3z" fill="#f2c14e"/>${eye(47, 20, 2.2)}`,
  }).map(([k, body]) => [k, svg(body)]),
);
