// Những chỗ có tên trên bản đồ: quán xá theo số, nhà bà Sáu, nhà đất của bạn và nhà đất đang bán.
import { PROPERTY } from '../../../data/property.js';
import { HOUSES, houseOf, local } from '../../world/map.js';

const title = t => t.toLocaleLowerCase('vi').replace(/(^|\s)\S/g, c => c.toLocaleUpperCase('vi'));

export const homeSpot = () => local(houseOf('h1'), 0, 0.7);
/* Nhà đất ở vùng k: { id, x, z, ten: chữ trên bản đồ, cua: của bạn rồi } */
export const homeSpots = (app, k) => {
  const { property: E } = app,
    spot = (id, ten, cua) => ({ id, ...E.at(id, 0, 0), ten, cua });
  return [
    ...E.mine(k).map(id => spot(id, PROPERTY[id].nha ? 'Nhà bạn' : E.title(id), true)),
    ...E.sale(k).map(id => spot(id, PROPERTY[id].nha ? 'Bán nhà' : 'Bán đất', false)),
  ];
};
export const shopSpots = app =>
  app.town.look.lots
    .map((l, i) => ({ ...local(HOUSES[i], 0, 0.7), l }))
    .filter(o => o.l.sign)
    .map((o, i) => ({ x: o.x, z: o.z, so: i + 1, ten: title(o.l.sign), mo: o.l.st === 'open' }));
