// Đôi tai của bạn: mỗi khung hình xem quanh chỗ bạn đứng có gì kêu, kêu to cỡ nào, ở bên nào, rồi nhờ src/sound phát ra.
import { regionAt } from '../world/area.js';
import { landed, running, walking } from '../world/gait.js';
import { nearWater, surface } from '../world/ground.js';
import { clamp } from '../world/util.js';

/* Mỗi vùng: lá cây dày cỡ nào, gió mạnh cỡ nào, hay nghe chim gì */
const PLACE = {
  pho: { la: 0.5, gio: 0.7, chim: ['se', 'se', 'se', 'cu'] },
  moi: { la: 0.3, gio: 0.9, chim: ['se', 'se', 'cu'] },
  ga: { la: 0.4, gio: 0.9, chim: ['se', 'se', 'sau'] },
  song: { la: 0.5, gio: 1, chim: ['se', 'sau', 'cu'] },
  gom: { la: 0.6, gio: 0.8, chim: ['sau', 'cu', 'choe'] },
  tre: { la: 1.5, gio: 0.8, chim: ['choe', 'choe', 'sau', 'cu'] },
  che: { la: 0.9, gio: 1.5, chim: ['choe', 'sau', 'cu'] },
  sen: { la: 0.6, gio: 0.9, chim: ['cu', 'sau', 'choe', 'se'] },
  bien: { la: 0.5, gio: 1.5, chim: ['se'] },
};
const WIND = { nang: 0.7, am: 1, oi: 0.3, mua: 0.9, bao: 2.4 },
  RAIN = { mua: 0.8, bao: 1.5 };
const any = (a, b) => a + Math.random() * (b - a);
/* Đứng cách d thì còn nghe được mấy phần, xa quá far là hết */
const fade = (d, far) => Math.max(0, 1 - d / far) ** 2;

export function createHear(app) {
  const { sound } = app,
    H = {};

  /* ---------- Bước chân ---------- */
  const mine = { step: 0, rest: 9, walked: false };
  let theirs = 0; // bao lâu rồi chưa nghe bước chân của người khác
  function feet(dt) {
    const p = app.walker.p,
      foot = landed(mine.step, p.step),
      go = walking(p);
    mine.step = p.step;
    mine.rest += dt;
    if (foot && mine.rest > 0.16) {
      /* Nhân vật bước mau hơn người thật nhiều. Đi chậm thì nghe cả hai chân, đi nhanh thì chỉ nghe chân trái cho khỏi rối */
      const gain = foot === 'trai' ? 1 : clamp((1.5 - p.v) / 0.8, 0, 1) * 0.8;
      if (gain > 0.05) {
        mine.rest = 0;
        sound.step(surface(p.x, p.z), { run: running(p.v) > 0.5, gain: gain * (0.7 + Math.min(0.3, p.v * 0.16)) });
      }
    } else if (!go && mine.walked && !p.ride && mine.rest > 0.13) sound.step(surface(p.x, p.z), { gain: 0.45 }); // đứng lại thì khép chân
    mine.walked = go;
    /* Xe đạp: líp kêu theo tốc độ */
    sound.air('dap', p.ride ? clamp(p.v / 5, 0.5, 1) : 0, { rate: clamp(p.v / 4.6, 0.55, 1.5) });
  }
  /* Người đi ngang qua sát bên bạn */
  const was = [];
  function passers(dt) {
    const { p } = app.walker;
    theirs += dt;
    for (const [i, d] of app.crowd.near(p.x, p.z, 3.4)) {
      const q = app.crowd.p[i],
        foot = landed(was[i] || 0, q.step || 0);
      was[i] = q.step || 0;
      if (foot !== 'trai' || theirs < 0.11) continue;
      theirs = 0;
      sound.step(surface(q.x, q.z), { run: running(q.v) > 0.5, gain: 0.42 * fade(d, 4.4), pan: side(q) });
    }
  }

  /* ---------- Quanh đây ---------- */
  /* Vật q nằm bên trái hay bên phải màn hình */
  function side(q) {
    const { p } = app.walker,
      { yaw } = app.cam,
      dx = q.x - p.x,
      dz = q.z - p.z;
    return clamp(((dz * Math.sin(yaw) - dx * Math.cos(yaw)) / Math.max(1.5, Math.hypot(dx, dz))) * 0.8, -0.8, 0.8);
  }
  const now = { gust: 0.6, next: 0, aim: 0.6, wave: 0, span: 8, flash: 0, ve: 0 };
  function weather(dt, here, w, hour, high, night) {
    if ((now.next -= dt) < 0) {
      now.next = any(1.5, 6);
      now.aim = any(0.25, 1.3);
    }
    now.gust += (now.aim - now.gust) * Math.min(1, dt * 0.7);
    const wind = WIND[w] * here.gio * now.gust * (high ? 1.5 : 1) * (night ? 0.6 : 1), // đêm lặng gió cho nghe rõ tiếng dế
      rain = (RAIN[w] || 0) * (high ? 0.6 : 1);
    sound.air('gio', wind, { tone: 260 + wind * 230 });
    sound.air('la', high ? 0 : here.la * WIND[w] * now.gust ** 2);
    sound.air('mua', rain);
    sound.air('giot', high ? 0 : rain * 0.9);
    /* Ve kêu từng hồi lúc trời nắng gắt */
    now.ve += dt * 0.35;
    const hot = (w === 'oi' ? 1 : w === 'nang' ? 0.55 : 0) * (hour > 9 && hour < 17.5 ? 1 : 0);
    sound.air('ve', hot * Math.min(1, here.la * 1.2) * (high ? 0.4 : 1) * clamp(0.45 + Math.sin(now.ve) * 0.7, 0, 1));
  }
  /* Tia chớp loé lên, lát sau mới nghe sấm */
  function storm() {
    const { flash } = app.town.sky;
    if (flash > 0.9 && now.flash < 0.5) setTimeout(() => sound.thunder(any(0.5, 1)), any(500, 2400));
    now.flash = flash;
  }
  function water(dt, p) {
    const b = nearWater(p.x, p.z, 24),
      of = kind => (b?.kind === kind ? b.d : 99),
      pan = b ? side(b) * Math.min(1, b.d / 2) : 0;
    /* Sóng biển: dâng lên nhanh, rút ra chậm */
    now.wave += dt / now.span;
    if (now.wave > 1) {
      now.wave = 0;
      now.span = any(6, 9.5);
    }
    const t = now.wave,
      swell = t < 0.3 ? (t / 0.3) ** 1.5 : ((1 - t) / 0.7) ** 1.4,
      sea = fade(of('bien'), 24);
    sound.air('song', sea * (0.45 + swell * 0.75), { tone: 320 + swell * 900, pan });
    sound.air('suoi', Math.max(fade(of('suoi'), 9), fade(of('song'), 8) * 0.55), { pan });
    sound.air('bot', Math.max(fade(of('suoi'), 7), fade(of('song'), 5) * 0.5, fade(of('ao'), 3.5) * 0.3), { pan });
  }
  /* Hai chiếc xe máy gần nhất, và xe khách đang nổ máy ở bến */
  const cars = [null, null];
  function traffic(p) {
    const { bikes, bus } = app.town.life,
      far = b => Math.hypot(b.x - p.x, b.z - p.z),
      L = bikes.filter(b => b.on > 0.5 && far(b) < 11 && app.town.regions.shown(b.x, b.z)).sort((a, b) => far(a) - far(b));
    cars.forEach((b, k) => {
      if (!b || !L.includes(b)) cars[k] = L.find(c => !cars.includes(c)) || null;
      const c = cars[k];
      if (!c) {
        sound.air('xe' + k, 0);
        return;
      }
      const d = far(c),
        come = ((c.d ?? d) - d) * 10; // chạy lại gần thì tiếng cao lên, chạy ra xa thì trầm xuống
      c.d = d;
      sound.air('xe' + k, fade(d, 11) * (0.45 + 0.55 * c.k), {
        pan: side(c),
        rate: 0.7 + 0.1 * c.v * c.k + clamp(come, -4, 4) * 0.025,
      });
    });
    const at = bus.position;
    sound.air('xe2', bus.visible ? fade(far(at), 10) * 0.9 : 0, { pan: side(at), rate: 0.42 });
  }

  /* ---------- Người đứng nói chuyện gần đây ---------- */
  const heard = []; // những câu vừa nghe, không đọc lại
  let hushed = 0; // im được bao lâu rồi
  function gossip(dt, p) {
    hushed = sound.talking ? 0 : hushed + dt;
    const o = app.around.saying;
    if (!o || hushed < 1.6 || heard.includes(o.text)) return;
    const q = app.crowd.p[o.i],
      d = Math.hypot(q.x - p.x, q.z - p.z);
    if (d > 6.5) return;
    heard.push(o.text);
    if (heard.length > 12) heard.shift();
    sound.speak(o.text, app.voices({ i: o.i }), { speed: 30, gain: 0.45 * fade(d, 10), pan: side(q) });
  }

  /* ---------- Mỗi khung hình ---------- */
  let rest = 0;
  H.step = dt => {
    if (app.dialog.active) sound.hush(); // có người nói chuyện với bạn thì loa phường và người ngoài đường im
    sound.tick(dt);
    if (!sound.ready) return;
    const { view, mode, walker, cam } = app,
      street = mode === 'choi' && !view.high,
      world = mode === 'ket' ? app.finale : app.game;
    if (street) {
      feet(dt);
      passers(dt);
    }
    storm();
    const { w } = world.S,
      { hour } = world,
      p = street ? walker.p : cam.orbit.target,
      here = PLACE[regionAt(p.x, p.z)],
      night = hour > 18.3 || hour < 5,
      wet = w in RAIN;
    sound.wild(dt, {
      birds: night || wet || hour < 5.2 ? [] : here.chim,
      crickets: night && w !== 'bao' ? (street ? 1.5 : 0.7) * (wet ? 0.5 : 1) : 0,
      frogs: street && (night || wet) && nearWater(p.x, p.z, 9)?.kind === 'ao' ? 1 : 0,
    });
    /* Những tiếng nền thì mười lần một giây là đủ */
    if ((rest -= dt) > 0) return;
    rest = 0.1;
    sound.duck(app.dialog.active || app.games.active ? 0.5 : 1);
    weather(0.1, here, w, hour, !street, night);
    if (street) {
      water(0.1, p);
      traffic(p);
      if (!app.busy()) gossip(0.1, p);
      sound.air('dong', clamp((app.crowd.near(p.x, p.z, 8).length - 3) / 14, 0, 1) * 0.9);
    } else for (const k of ['song', 'suoi', 'bot', 'xe0', 'xe1', 'xe2', 'dong', 'dap']) sound.air(k, 0);
  };
  return H;
}
