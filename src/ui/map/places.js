// Những chỗ có tên ở Phố Cũ: quán xá theo số, và nhà bà Sáu.
import { HOUSES, houseOf, local } from '../../world/map.js';

const title = t => t.toLocaleLowerCase('vi').replace(/(^|\s)\S/g, c => c.toLocaleUpperCase('vi'));

export const homeSpot = () => local(houseOf('h1'), 0, 0.7);
export const shopSpots = app =>
  app.town.look.lots
    .map((l, i) => ({ ...local(HOUSES[i], 0, 0.7), l }))
    .filter(o => o.l.sign)
    .map((o, i) => ({ x: o.x, z: o.z, so: i + 1, ten: title(o.l.sign), mo: o.l.st === 'open' }));
