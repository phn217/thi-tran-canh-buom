// Nối mọi phần của trò chơi lại với nhau. Muốn sửa phần nào thì xem mục "Muốn sửa gì thì mở tệp nào" trong README.md.
import { Game, DEFAULT_SEED } from './game.js';
import { createTown } from './world/town.js';
import { People } from './world/people.js';
import { Crowd } from './world/crowd.js';
import { houseOf } from './world/map.js';
import { NATIVES } from '../data/residents.js';
import { ME } from './world/util.js';
import { createInput, isTouch } from './player/input.js';
import { createWalker } from './player/walk.js';
import { createCamera } from './player/camera.js';
import { Story } from './story/story.js';
import { Talk } from './story/talk.js';
import { createSound } from './sound/index.js';
import { $, calm, show, icon } from './ui/dom.js';
import { createLabels } from './ui/labels.js';
import { createHud } from './ui/hud.js';
import { createNav } from './ui/nav.js';
import { createDialog } from './ui/dialog.js';
import { createGames } from './ui/games.js';
import { createPanel } from './ui/panel.js';
import { createSettings, createRest } from './ui/settings.js';
import { createMap } from './ui/map.js';
import { createPictures } from './ui/map/pictures.js';
import { createPerson, createEveryone } from './ui/person.js';
import { createWhy } from './ui/why.js';
import { createNotebook } from './ui/notebook.js';
import { createPurse } from './ui/purse.js';
import { createBoard } from './ui/board.js';
import { createBuild } from './ui/build.js';
import { createWardrobe } from './ui/wardrobe.js';
import { createShop } from './ui/shop.js';
import { createEstate } from './ui/property.js';
import { createDay } from './ui/day.js';
import { createForm } from './ui/form.js';
import { createTitle } from './ui/title.js';
import { createEnding } from './ui/ending.js';
import { lookOf } from './play/shops.js';
import { createClock } from './play/clock.js';
import { createJoin } from './play/join.js';
import { createJobs } from './play/jobs.js';
import { createErrands } from './play/errands.js';
import { createView } from './play/view.js';
import { createAround } from './play/around.js';
import { createExplore } from './play/explore.js';
import { createFolk } from './play/folk.js';
import { createFrame } from './play/frame.js';
import { createHear } from './play/hear.js';
import { createLots } from './play/lots.js';
import { createProperty } from './play/property.js';
import { outfit } from './play/outfit.js';
import { createShops } from './play/shopping.js';
import { createTravel } from './play/travel.js';
import { createNews } from './play/news.js';
import { createFlow } from './play/flow.js';
import { createFinale } from './play/finale.js';
import { createVoices } from './play/voices.js';
import { createLoop } from './play/loop.js';

const canvas = $('#c'),
  body = document.body,
  veil = $('#man');
const app = { touch: isTouch, fast: false, random: Math.random, posing: false, busOut: false };
document.documentElement.classList.toggle('cham', isTouch);

/* ---------- Đang ở đâu: 'mo-dau', 'choi', 'ngam' (chỉ ngắm), 'ket' ---------- */
Object.defineProperty(app, 'mode', {
  get: () => body.dataset.mode,
  set: v => {
    body.dataset.mode = v;
  },
});

/* ---------- Thị trấn và người ---------- */
await Promise.all([
  document.fonts.load('40px Bungee', 'Cánh Bướm'),
  document.fonts.load('800 34px "Be Vietnam Pro"', 'Cánh Bướm'),
]).catch(() => {});
app.town = createTown();
app.people = new People(app.town.scene, outfit());
app.crowd = new Crowd(app.people);
app.crowd.shown = app.town.regions.shown;
app.walker = createWalker(app.people);
app.cam = createCamera(canvas);

/* ---------- Giao diện ---------- */
app.labels = createLabels(app, canvas);
app.sound = createSound();
app.voices = createVoices(app);
app.hud = createHud(app);
app.input = createInput(canvas, app.hud.stick);
app.dialog = createDialog(app);
app.games = createGames(app);
app.panel = createPanel(app);
app.settings = createSettings(app);
app.map = createMap(app);
app.rest = createRest(app);
app.person = createPerson(app);
app.everyone = createEveryone(app);
app.why = createWhy(app);
app.notebook = createNotebook(app);
app.purse = createPurse(app);
app.board = createBoard(app);
app.build = createBuild(app);
app.wardrobe = createWardrobe(app);
app.shop = createShop(app);
app.estate = createEstate(app);
app.day = createDay(app);
app.form = createForm(app);
app.title = createTitle(app);
app.nav = createNav(app);

/* ---------- Người dựng cảnh ---------- */
const ui = {
  dialog: app.dialog,
  play: tro => app.games.play(tro),
  result: o => app.hud.result(o),
  after: c => {
    if (!c.play) app.clock.pass(20);
  }, // một cảnh tốn hai mươi phút, trò chuyện thì tự tính giờ
  pass: min => app.clock.pass(min),
  known: k => app.explore.known.has(k),
  prop: (c, on) => {
    if (c.vat) app.around.prop(c, on);
  },
  sellers: i => app.shops.keys(i),
  shop: i => app.shop(i),
  wearing: () => app.shops.wearing(),
  bike: () => {
    app.walker.bike = true;
  },
  ending: () => app.flow.ending(),
};
app.game = new Game(DEFAULT_SEED);
app.story = new Story({ game: app.game, crowd: app.crowd, walker: app.walker, cam: app.cam, ui });
app.talk = new Talk({ story: app.story, game: app.game, ui });

/* ---------- Những việc nhiều phần cùng dùng ---------- */
let fading = false;
app.use = game => {
  app.game = app.story.game = app.talk.game = game;
};
app.looks = i => (i === 'ban' ? app.shops.look() : app.people.looks[i]);
app.dress = () => app.people.dress(ME, app.looks('ban'));
app.save = () => {
  if (app.mode === 'choi' && app.game.me && !app.trial) {
    const { x, z, a } = app.walker.p;
    app.game.save({ x, z, a, mo: app.explore.save() });
  }
};
/* Đang bận thì đồng hồ đứng lại và phím đi không có tác dụng */
app.busy = () => fading || app.story.busy || app.panel.active || app.board.active || app.games.active || app.day.active;
app.fade = (on, text = '') =>
  new Promise(done => {
    fading = true;
    if (on) $('p', veil).textContent = text;
    show(veil);
    void veil.offsetWidth;
    veil.classList.toggle('toi', on);
    setTimeout(
      () => {
        if (!on) {
          fading = false;
          show(veil, false);
        }
        done();
      },
      calm.matches ? 60 : on && text ? 900 : 420,
    );
  });
/* Bày lại quán xá, công trình trên các lô đất, nhà đất của bạn, và hoa giấy trước nhà những người quý bạn */
app.refresh = () => {
  const { S, B, day, h } = app.game,
    { life } = app.town,
    best = {};
  app.town.apply(lookOf(S, B, day, h));
  app.lots.show();
  app.property.show();
  app.errands.sync();
  for (const [i, m] of Object.entries(S.me?.rel || {})) {
    if (i >= NATIVES) continue;
    const { id } = houseOf(S.p[i].home);
    best[id] = Math.max(best[id] || 0, m.a);
  }
  life.clearBloom();
  for (const id in best) if (best[id] > 8) life.bloom(+id, Math.min(1, best[id] / 60));
};

/* ---------- Luật chơi từng khung hình ---------- */
app.clock = createClock(app);
app.view = createView(app);
app.frame = createFrame(app);
app.explore = createExplore(app);
app.folk = createFolk(app);
app.lots = createLots(app);
app.property = createProperty(app);
app.shops = createShops(app);
app.travel = createTravel(app);
app.jobs = createJobs(app);
app.errands = createErrands(app);
app.pictures = createPictures(app);
createNews(app);
app.around = createAround(app);
app.join = createJoin(app);
app.flow = createFlow(app);
app.finale = createFinale(app);
app.ending = createEnding(app);
app.hear = createHear(app);
app.loop = createLoop(app, canvas);

/* ---------- Phím và chạm: phần nào đang mở thì phần đó nhận. Trả về false thì trình duyệt tự xử lý ---------- */
app.input.busy = app.busy;
app.input.on('key', k => {
  if (k === 'mute') {
    app.sound.set(!app.sound.on);
    app.hud.toast({ icon: 'loa', text: app.sound.on ? 'Đã bật tiếng' : 'Đã tắt tiếng', sec: 1.6 });
    return true;
  }
  if (app.games.active) return app.games.key(k);
  if (app.dialog.key(k)) return true;
  if (app.day.active || app.panel.key(k) || app.board.key(k)) return k !== 'act';
  if (fading || app.mode === 'mo-dau' || app.mode === 'ket') return false;
  return app.nav.key(k);
});
app.input.on('tap', app.around.tap).on('hover', app.labels.hover);
/* Nút nào bấm cũng có tiếng. Trong các trò nhỏ thì bấm trúng, bấm hụt đã có tiếng riêng */
addEventListener(
  'click',
  e => {
    const b = e.target.closest?.('button, a, summary');
    if (b && !b.closest('#tro')) app.sound.play(b.closest('.chon') ? 'chon' : 'nut');
  },
  true,
);
$('.ban-nho').onclick = () => app.map();
$('#loa').insertAdjacentHTML('afterbegin', icon('loa', 26));

addEventListener('resize', () => {
  app.loop.size();
  app.frame.size();
  if (app.mode === 'ket') app.ending.size();
});
addEventListener('pagehide', app.save);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) app.save();
});

/* Mở bảng điều khiển của trình duyệt, gõ thiTran để nghịch: thiTran.game.S là cả thị trấn lúc này */
window.thiTran = Object.assign(app, {
  tick(dt = 0.033, n = 1) {
    for (let k = 0; k < n; k++) app.loop.step(dt);
    app.loop.draw();
  },
});
app.loop.size();
const id = new URLSearchParams(location.search).get('xem'); // ?xem=na_meo thì vào thẳng tình huống đó
if (!id || !app.flow.preview(id)) app.flow.title();
app.loop.start();
const wait = $('#cho');
wait.classList.add('di');
setTimeout(() => wait.remove(), 600);
