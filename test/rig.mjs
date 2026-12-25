// Máy tự chơi, không cần trình duyệt: dựng đủ người, đi qua từng giờ, gặp chuyện thì chọn theo kiểu cho trước.
import assert from 'node:assert/strict';
import { Game, WAKE } from '../src/game.js';
import { Story } from '../src/story/story.js';
import { Crowd } from '../src/world/crowd.js';
import { ME } from '../src/world/util.js';

export function rig(seed, choose, score = 0.8) {
  const game = new Game(seed);
  game.arrive({ ten: 'Mai', g: 'f' });
  const p = Array.from({ length: ME + 1 }, (_, i) => ({
    i,
    x: 0,
    y: 0,
    z: 0,
    a: 0,
    hide: false,
    act: 'dung',
    v: 0,
    sit: 0,
    mood: 0,
    brow: 0,
    say: 0,
    look: null,
  }));
  const crowd = new Crowd({ p, looks: p.map(() => ({ cao: 1 })) });
  crowd.snap(game.S);
  const seen = [],
    text = [];
  const ui = {
    dialog: {
      open() {},
      close() {},
      async say(l) {
        text.push(l.text);
        if (/\{|undefined|NaN|\[object/.test(l.text)) throw Error('câu lỗi: ' + l.text);
      },
      async choose(q, opts) {
        for (const o of opts) {
          text.push(o.text);
          if (/\{|undefined|NaN/.test(o.text)) throw Error('nút lỗi: ' + o.text);
        }
        const free = opts.map((o, i) => i).filter(i => !opts[i].off);
        return choose(free, opts, story.now);
      },
    },
    async play() {
      return score;
    },
    ending() {
      ui.over = true;
    },
  };
  const story = new Story({ game, crowd, walker: { p: p[ME], halt() {}, locked: false }, cam: { go() {} }, ui });
  story.quick = true;
  return { game, crowd, story, ui, seen, text };
}
/* moi: mỗi giờ kịp gặp mấy chuyện. Người thật chừng một, máy thì ba cho đủ hết nội dung */
export async function tour(seed, choose, score, moi = 3) {
  const g = rig(seed, choose, score),
    { game, crowd, story, ui, seen } = g,
    errors = [],
    old = console.error;
  console.error = e => errors.push(e);
  while (game.stay <= 5 && !ui.over) {
    story.hour();
    for (let n = 0; n < moi; n++) {
      const c = story.on.filter(c => !(c.s?.id === 've'))[0];
      if (!c) break;
      const at = story.spot(c);
      Object.assign(crowd.p[ME], at);
      seen.push(`${game.stay}.${game.h} ${c.s?.id || 'song:' + c.live.t}`);
      await story.run(c);
      if (game.flags.tim_meo && !game.flags.thay_meo) {
        game.act({ s: 'thay_meo', fx: [['nho', 'thay_meo']], quiet: true });
        story.refill();
      }
    }
    if (game.h >= 22) {
      game.jump(game.day + 1, WAKE);
      story.clear();
      crowd.snap(game.S);
    } else {
      game.next();
      crowd.go(game.S);
      for (let k = 0; k < 60; k++) crowd.step(0.4, crowd.p[ME]);
    }
  }
  console.error = old;
  assert.deepEqual(errors.map(String), [], 'có lỗi khi chơi thử thị trấn ' + seed);
  return g;
}
