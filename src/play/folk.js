// Ai đang sống ở vùng nào, và bạn biết được những ai: vùng nào chưa đi tới thì chưa biết người ở đó.
import { CAST } from '../../data/residents.js';

export const GOAL = 160; // đủ bấy nhiêu người và đủ chín vùng thì thị trấn lên thị xã

export function createFolk(app) {
  const F = {},
    by = {};
  for (const c of CAST) (by[c.vung || 'pho'] ??= []).push(c.id);
  F.of = k => (k === 'moi' ? by.moi.filter(i => !app.game.S.p[i].xa) : by[k]);
  F.region = i => CAST[i].vung || 'pho';
  /* Người ở Xóm Mới là vì bạn mà tới, nên lúc nào cũng tính */
  F.all = () => Object.keys(by).flatMap(k => (k === 'moi' || app.explore.known.has(k) ? F.of(k) : []));
  F.total = () => F.all().length;
  F.goal = () => (app.game.flags.thixa ? 'Cánh Bướm đã lên thị xã.' : `Đủ 9 vùng và ${GOAL} người thì thị trấn lên thị xã.`);
  F.full = () => app.explore.known.size === 9 && F.total() >= GOAL;
  return F;
}
