// Đường đi của một ván chơi: màn mở đầu, điền phiếu, xuống xe, chơi tiếp, quay lại lựa chọn cũ, màn kết. Và xem thử một tình huống.
import { Game } from '../game.js';
import { SIZE, WORLD } from '../world/area.js';
import { ME, turn } from '../world/util.js';
import { START, outfit } from './outfit.js';
import { SITUATIONS } from '../../data/situations/index.js';
import { TOWNS } from '../../data/towns.js';

const STAND = { x: 1.05, z: 1.5, a: Math.PI * 0.96 },
  PARK = { x: 2.1, z: 0.55 }; // chỗ bạn vừa bước xuống, chỗ xe đậu

export function createFlow(app) {
  const F = {},
    { bus } = app.town.life;
  let hints = [],
    drive = null,
    wait = 0,
    seen = false;
  const park = () => {
    drive = null;
    app.busOut = false;
    bus.position.set(PARK.x, 0.1, PARK.z);
    bus.rotation.y = Math.PI / 2;
  };
  park();

  /* Đặt mọi người và quán xá vào đúng ngày giờ của ván đang chơi */
  F.place = () => {
    app.story.clear();
    app.crowd.snap(app.game.S);
    app.refresh();
  };
  function play() {
    app.mode = 'choi';
    app.posing = false;
    F.place();
  }
  function begin() {
    // sau khi đã đặt bạn vào chỗ đứng
    park();
    app.story.hour();
    app.clock.mark();
    app.hud.show(true);
    app.view.high = true;
    app.view.down(0);
    app.save();
  }

  /* Đứng ngay trước mặt một cảnh */
  function meet(c) {
    const a = c.a || 0;
    app.walker.place(c.x + Math.sin(a) * 1.4, c.z + Math.cos(a) * 1.4, a + Math.PI);
    app.cam.yaw = app.walker.p.a;
  }

  /* ---------- Mở đầu ---------- */
  F.title = async () => {
    const raw = Game.saved();
    app.mode = 'mo-dau';
    app.posing = false;
    app.hud.show(false);
    app.day.hush();
    app.input.enabled = true;
    app.use(new Game(raw?.seed ?? app.game.seed));
    app.explore.load(raw?.mo);
    app.game.jump(app.game.day0, 7);
    F.place();
    app.view.up(0, true);
    app.view.auto = true;
    const k = await app.title(raw && { ten: raw.me.ten, stay: raw.stay });
    if (k === 'tiep') F.resume(raw);
    else if (k === 'ngam') F.watch();
    else F.form();
  };
  /* Chỉ ngắm: nhìn từ trên, bấm vào ai xem người đó */
  F.watch = () => {
    app.mode = 'ngam';
    app.view.up(1.2, true);
    app.view.auto = false;
  };

  /* ---------- Phiếu tạm trú ---------- */
  F.form = async () => {
    const { walker, cam } = app,
      p = walker.p;
    app.mode = 'mo-dau';
    app.view.auto = false;
    app.view.up(0, true); // giấu thanh nút, rồi bay xuống bến xe
    walker.place(STAND.x, STAND.z, STAND.a);
    app.posing = true;
    cam.go('canh', 1.9, {
      at: to => {
        to.p.set(p.x + 0.3, 0.92, p.z - 2.35);
        to.t.set(p.x - (cam.tall ? -0.05 : 0.62), cam.tall ? 0.12 : 0.56, p.z);
        to.f = cam.tall ? 46 : 36;
      },
    });
    const me = await app.form(look => {
      app.people.dress(ME, outfit(look));
      p.act = 'vui';
      clearTimeout(wait);
      wait = setTimeout(() => {
        p.act = 'dung';
      }, 900);
    });
    if (!me) {
      F.title();
      return;
    }
    await F.arrive(me);
  };
  F.arrive = async me => {
    app.use(new Game(app.game.seed));
    app.explore.load();
    app.game.arrive(me);
    app.dress();
    await app.fade(true, 'Sáu giờ sáng');
    play();
    app.walker.place(STAND.x, STAND.z, Math.PI / 2);
    app.walker.moved = 0;
    begin();
    app.cam.yaw = Math.PI * 0.47;
    app.busOut = true;
    drive = { v: 0, k: 0 };
    hints = guide();
    seen = false;
    await app.fade(false);
  };
  F.resume = async raw => {
    app.use(Game.load(raw));
    app.explore.load(raw.mo);
    app.dress();
    app.walker.bike = !!app.game.flags.xe;
    await app.fade(true);
    play();
    const h = app.clock.home();
    app.walker.place(raw.x ?? h.x, raw.z ?? h.z, raw.a ?? h.a);
    begin();
    await app.fade(false);
    app.hud.toast({
      icon: 'so',
      text: `Ngày ${app.game.stay}, ${app.game.h} giờ. Mở sổ tay để nhớ lại mình đang làm gì.`,
      onclick: () => app.notebook('viec'),
    });
  };

  /* ---------- Quay lại một lựa chọn cũ ---------- */
  F.rewind = async k => {
    app.panel.close();
    await app.fade(true, 'Quay lại lúc đó');
    const l = app.game.rewind(k),
      h = app.clock.home();
    play();
    app.dress(); // món mua sau lúc đó thì chưa có
    app.walker.bike = !!app.game.flags.xe;
    app.walker.place(h.x, h.z, h.a);
    begin();
    const c = app.story.on.find(c => (c.s ? c.s.id === l.s : c.live.key === l.key));
    if (c) meet(c);
    await app.fade(false);
  };

  /* ---------- Xem thử một tình huống lúc đang viết: thêm ?xem=mã vào cuối địa chỉ ---------- */
  F.preview = id => {
    const s = SITUATIONS.find(s => s.id === id);
    if (!s) {
      app.hud.toast({ icon: 'so', text: `Không có tình huống nào mã là ${id}`, sec: 12 });
      return false;
    }
    const G = new Game(app.game.seed);
    app.trial = true; // không lưu gì, để ván đang chơi còn nguyên
    app.use(G);
    G.arrive({ ...START, ten: 'Mai' });
    app.dress();
    G.jump(G.day0 + [s.ngay ?? 2].flat()[0] - 1, s.gio?.[0] ?? 9);
    play();
    begin();
    F.place(); // cất các cảnh khác đi, chỉ dựng cảnh muốn xem
    meet(app.story.stage(s) || app.story.stage({ ...s, noi: 'ngaba' })); // quán đó chưa mở thì diễn ở ngã ba
    return true;
  };
  /* Đang xem thử mà rời đi thì mở lại trang như bình thường */
  const leave = () => location.assign(location.pathname);

  /* ---------- Kết ---------- */
  F.ending = () => app.ending.run();
  /* Còn ở thêm: trở lại bến xe đúng ngày giờ đã lên xe */
  F.stay = async ({ day, hour }) => {
    await app.fade(true);
    app.ending.close();
    app.game.jump(day, hour);
    play();
    app.walker.place(STAND.x, STAND.z + 0.5, Math.PI / 2);
    begin();
    app.cam.yaw = Math.PI * 0.47;
    await app.fade(false);
  };
  /* Bỏ ván này, bắt đầu lại ở thị trấn số seed */
  async function fresh(seed) {
    if (app.trial) return leave();
    await app.fade(true);
    app.ending.close();
    Game.clear();
    app.mode = 'mo-dau';
    app.use(new Game(seed));
    app.game.jump(app.game.day0, 7);
    F.place();
    F.form();
    await app.fade(false);
  }
  F.again = () => fresh(app.game.seed);
  F.other = () => fresh(TOWNS[(TOWNS.indexOf(app.game.seed) + 1) % TOWNS.length]);
  F.quit = () => {
    if (app.trial) return leave();
    app.save();
    app.panel.close();
    F.title();
  };

  /* ---------- Vài câu chỉ dẫn lúc đầu, làm xong thì câu đó tự mất ---------- */
  function guide() {
    const T = app.touch,
      moved = () => app.walker.moved;
    return [
      {
        cau: T
          ? 'Kéo ngón tay ở nửa trái màn hình để đi, nửa phải để nhìn quanh'
          : 'Đi bằng W A S D hoặc phím mũi tên, kéo chuột để nhìn quanh',
        xong: () => moved() > 1.2,
      },
      {
        cau: T ? 'Đi tới dấu hồng, rồi bấm nút vàng để nói chuyện' : 'Đi tới dấu hồng, rồi bấm E để nói chuyện',
        xong: () => app.game.done('den_ben'),
      },
      {
        cau: T ? 'Theo dấu hồng về nhà bà Sáu. Chạm vào dấu thì bạn tự đi tới' : 'Theo dấu hồng về nhà bà Sáu. Giữ Shift để chạy',
        xong: () => app.game.done('den_nha'),
      },
      {
        cau: T ? 'Bấm Từ trên cao để xoay nhìn cả thị trấn' : 'Bấm V để lên cao, xoay nhìn cả thị trấn',
        xong: () => seen,
        giay: 14,
      },
      { cau: 'Gặp ai cũng bắt chuyện được. Mọi lựa chọn đều được ghi trong sổ tay', giay: 9 },
      {
        cau: T
          ? 'Cần tiền thì chạm vào số tiền ở góc trái, coi ai cần người làm, ai nhờ chở đồ'
          : 'Cần tiền thì bấm B, coi ai cần người làm, ai nhờ chở đồ',
        xong: () => app.panel.id === 'vi-tien',
        giay: 16,
      },
      {
        cau: 'Cứ đi hết một con đường là ra khỏi Phố Cũ. Quanh đây còn tám vùng nữa',
        xong: () => app.explore.known.size > 1,
        giay: 16,
      },
      {
        cau: T ? 'Muốn thay đồ thì chạm hình cái áo ở góc phải, coi chỗ nào bán' : 'Muốn thay đồ thì bấm T, coi chỗ nào bán',
        xong: () => ['tu-do', 'cua-hang'].includes(app.panel.id),
        giay: 14,
      },
      {
        cau: 'Mấy vùng quanh đây có nhà và đất đang bán. Đủ tiền thì mua về ở, trồng rau hay mở quán',
        xong: () => app.panel.id === 'nha-dat' || app.property.mine().length,
        giay: 14,
      },
    ];
  }
  F.step = dt => {
    if (drive) {
      drive.v = Math.min(drive.k ? 6.5 : 4.2, drive.v + dt * 1.1);
      if (roll(drive.v * dt)) {
        park();
        if (app.mode === 'ket') vanish(); // ở màn kết thì xe đi luôn
      }
    }
    seen ||= app.mode === 'choi' && app.view.high;
    const now = app.mode === 'choi' && !app.busy() && !app.view.high ? hints[0] : null;
    if (now) {
      now.t = (now.t || 0) + dt;
      if (now.xong?.() || (now.giay && now.t > now.giay)) hints.shift();
    }
    app.hud.hint(now ? now.cau : '');
  };
  /* Đường xe chạy: ra Bến Sông, rẽ trái, đi thẳng lên phía bắc tới khi khuất. Trả về true khi hết đường */
  const WAY = [
    { x: SIZE - 1.6, z: PARK.z },
    { x: SIZE + 0.55, z: -1.7 },
    { x: SIZE + 0.55, z: -WORLD - 46 },
  ];
  function roll(d) {
    const to = WAY[drive.k],
      dx = to.x - bus.position.x,
      dz = to.z - bus.position.z,
      l = Math.hypot(dx, dz);
    bus.position.x += (dx / l) * Math.min(d, l);
    bus.position.z += (dz / l) * Math.min(d, l);
    bus.rotation.y = turn(bus.rotation.y, Math.atan2(dx, dz), Math.min(1, d * 1.6));
    if (l <= d) drive.k++;
    return drive.k >= WAY.length;
  }
  function vanish() {
    app.busOut = false;
    bus.position.set(PARK.x, -9, PARK.z);
  }
  /* Xe rời bến. gone: đi mất luôn, khỏi xem nó chạy */
  F.driveOff = gone => {
    park();
    if (gone) {
      vanish();
      return bus;
    }
    app.busOut = true;
    drive = { v: 0, k: 0 };
    return bus;
  };
  F.hintless = () => {
    hints = [];
  };
  return F;
}
