// Những nơi chung của thị trấn. Mỗi nơi một tệp trong thư mục places/.
import { mulberry } from '../sim/rng.js';
import { trees } from './street.js';
import { buildMarket } from './places/market.js';
import { buildPond } from './places/pond.js';
import { buildTemple } from './places/temple.js';
import { buildBusStop } from './places/busstop.js';
import { buildBoard } from './places/noticeboard.js';
import { buildSchool } from './places/school.js';
import { buildPitch } from './places/pitch.js';
import { buildFields } from './places/fields.js';

/* S khối đặc, G khối kính, L khối phát sáng. Thứ tự dưới đây không đổi được, vì mọi nơi dùng chung một dãy số ngẫu nhiên */
export function buildPlaces(S, G, L, scene) {
  const rnd = mulberry(5);
  const pick = a => a[Math.floor(rnd() * a.length)];
  const kit = { S, G, L, scene, rnd, pick, T: trees(S, rnd) };
  const stalls = buildMarket(kit);
  const water = buildPond(kit);
  buildTemple(kit);
  buildBusStop(kit);
  buildBoard(kit);
  const flag = buildSchool(kit);
  buildPitch(kit, water);
  const garden = buildFields(kit);
  return { stalls, flag, water, garden };
}
