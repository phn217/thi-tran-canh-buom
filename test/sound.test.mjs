// Kiểm tra âm thanh: tiếng nào cũng nghe được mà không bể, bước chân khớp đôi chân và mặt đất, ai nói cũng có giọng, chữ hiện tới đâu đọc tới đó.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { CAST } from '../data/residents.js';
import { SITUATIONS } from '../data/situations/index.js';
import { createVoices } from '../src/play/voices.js';
import { NAMES, chime } from '../src/sound/chimes.js';
import { draw } from '../src/sound/draw.js';
import { BIRDS } from '../src/sound/nature.js';
import { GROUND, KINDS, footstep } from '../src/sound/steps.js';
import { read, script, shownAt, syllable, voiceOf } from '../src/sound/voice.js';
import { RATE, loudness } from '../src/sound/wave.js';
import { parse } from '../src/story/script.js';
import { landed, running, stride } from '../src/world/gait.js';
import { surface } from '../src/world/ground.js';
import { PIER, PITCH } from '../src/world/map.js';

const peak = a => a.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
/* to: nhỏ nhất và to nhất cho phép, tính theo đề xi ben như tai người nghe */
function sane(a, name, lo, hi) {
  assert.ok(a.length > RATE * 0.01 && a.length < RATE * 20, name + ' dài ' + a.length / RATE + ' giây');
  assert.ok(a.every(Number.isFinite), name + ' có chỗ không phải số');
  assert.ok(peak(a) < 0.72, name + ' to quá, dễ bể tiếng: ' + peak(a));
  const db = loudness(a);
  assert.ok(db > lo && db < hi, `${name} to ${db.toFixed(1)}`);
}

test('bước chân: mặt đường nào cũng nghe được, chạy thì to hơn đi, không bước nào giống bước nào', () => {
  for (const kind in GROUND) {
    const walk = [],
      run = [];
    for (let n = 0; n < KINDS; n++) {
      const a = footstep(kind, false, n),
        b = footstep(kind, true, n);
      sane(a, `đi trên ${kind} ${n}`, -36, -27);
      sane(b, `chạy trên ${kind} ${n}`, -32, -23);
      assert.ok(a.length < RATE * 0.5, 'bước này kêu lâu quá, lấn qua bước sau');
      walk.push(a);
      run.push(b);
    }
    const mean = L => L.reduce((s, a) => s + loudness(a), 0) / L.length;
    assert.ok(mean(run) > mean(walk) + 2, kind);
    for (let n = 1; n < KINDS; n++) assert.notDeepEqual(walk[n].slice(0, 400), walk[0].slice(0, 400));
  }
});

test('chân vừa chạm đất là có tiếng: trái rồi phải, đi chậm thì thưa, chạy thì mau', () => {
  const count = v => {
    const p = { v, step: 0 },
      feet = [];
    for (let t = 0; t < 6; t += 1 / 60) {
      const was = p.step;
      p.step = stride(p, 1 / 60, 1);
      const foot = landed(was, p.step);
      if (foot) feet.push(foot);
    }
    feet.forEach((f, k) => assert.equal(f, k % 2 ? 'phai' : 'trai', `tốc độ ${v}, bước thứ ${k}`));
    return feet.length / 6;
  };
  const [slow, walk, run] = [0.6, 1.9, 3.7].map(count);
  assert.ok(slow < walk && walk < run, [slow, walk, run].join());
  assert.equal(running(1.9), 0);
  assert.equal(running(3.7), 1);
  assert.equal(stride({ v: 0, step: 9 }, 0.1, 1), 0, 'đứng lại thì nhịp chân về đầu');
  assert.equal(stride({ v: 4, step: 9, ride: {} }, 0.1, 1), 0, 'đạp xe thì không có tiếng bước');
});

test('dưới chân là gì: mặt đường, vỉa hè, cầu ao, sân bóng, ruộng ở Phố Cũ', () => {
  const at = {
    nhua: [0, 5],
    gach: [1.5, 5],
    go: [(PIER.x0 + PIER.x1) / 2, (PIER.z0 + PIER.z1) / 2],
    dat: [PITCH.x, PITCH.z],
    co: [-17, 17],
  };
  for (const [kind, [x, z]] of Object.entries(at)) assert.equal(surface(x, z), kind, `${x}, ${z}`);
  for (const kind of Object.keys(at)) assert.ok(GROUND[kind], kind);
});

test('đọc đúng dấu và vần của từng chữ', () => {
  const want = {
    Nhỏ: ['hoi', 'o', 'nh', ''],
    quá: ['sac', 'a', 'q', ''],
    giờ: ['huyen', 'ơ', 'gi', ''],
    gì: ['huyen', 'i', 'g', ''],
    nghiêng: ['ngang', 'ê', 'ngh', 'ng'],
    được: ['nang', 'ơ', 'đ', 'c'],
    'Mẹ,': ['nang', 'e', 'm', ''],
    ngã: ['nga', 'a', 'ng', ''],
  };
  for (const [w, [tone, vowel, head, tail]] of Object.entries(want)) assert.deepEqual(read(w), { tone, vowel, head, tail }, w);
});

/* Cao độ của đoạn bắt đầu từ giây t, đo bằng cách so đoạn đó với chính nó dời đi một chút */
function pitch(a, t, lo = 120, hi = 700) {
  const from = Math.round(t * RATE),
    n = Math.round(0.02 * RATE);
  let best = 0,
    at = 0;
  for (let d = Math.floor(RATE / hi); d < RATE / lo; d++) {
    let s = 0,
      p = 1e-9,
      q = 1e-9;
    for (let i = from; i < from + n; i++) {
      s += a[i] * a[i + d];
      p += a[i] ** 2;
      q += a[i + d] ** 2;
    }
    s /= Math.sqrt(p * q);
    if (s > best + 0.02) [best, at] = [s, d];
  }
  return RATE / at;
}
test('giọng lên xuống theo dấu: sắc đi lên, huyền và nặng đi xuống, ngang thì bằng', () => {
  const v = voiceOf({ g: 'f', age: 27 }),
    turn = w => {
      const a = syllable(read(w), v, 0.24, { seed: 3 });
      return 12 * Math.log2(pitch(a, w === 'mạ' ? 0.11 : 0.17) / pitch(a, 0.02));
    };
  assert.ok(Math.abs(turn('ma')) < 1.2, 'ngang ' + turn('ma'));
  assert.ok(turn('má') > 2, 'sắc ' + turn('má'));
  assert.ok(turn('mà') < -1.2, 'huyền ' + turn('mà'));
  assert.ok(turn('mạ') < -2, 'nặng ' + turn('mạ'));
});

test('ai cũng có giọng riêng: con nít cao hơn người lớn, đàn bà cao hơn đàn ông', () => {
  const voices = createVoices({ game: { me: { g: 'm' } } }),
    hz = CAST.map((c, i) => {
      const { voices: L, thin } = voices({ who: c.short, i });
      assert.equal(L.length, 1, c.short);
      assert.ok(!thin && L[0].hz > 120 && L[0].hz < 480, c.short + ' ' + L[0].hz);
      return L[0].hz;
    }),
    mean = f => {
      const L = hz.filter((_, i) => f(CAST[i]));
      return L.reduce((a, b) => a + b, 0) / L.length;
    };
  const man = mean(c => c.g === 'm' && c.age > 18),
    woman = mean(c => c.g === 'f' && c.age > 18),
    kid = mean(c => c.age < 13);
  assert.ok(man < woman - 40 && woman < kid - 40, [man, woman, kid].map(Math.round).join());
  assert.ok(new Set(hz.map(Math.round)).size > 20, 'giọng giống nhau quá');
  assert.ok(voices({ who: 'Mai', i: 'ban' }).voices[0].hz < 230, 'bạn là nam thì giọng nam');
});

test('lời nào trong các câu chuyện cũng có người đọc', () => {
  const voices = createVoices({ game: { me: { g: 'f' } } }),
    seen = {};
  const walk = o => {
    if (typeof o === 'string') {
      const l = parse(o);
      if (!l.who) return;
      seen[l.who] = (seen[l.who] || 0) + 1;
      assert.ok(voices(l), 'không có giọng: ' + o);
    } else if (o && typeof o === 'object') Object.values(o).forEach(walk);
  };
  walk(SITUATIONS);
  assert.ok(Object.keys(seen).length > 40, 'chỉ thấy ' + Object.keys(seen).length + ' người nói');
  for (const who of ['Loa phường', 'Điện thoại', 'Cả xóm', 'Tụi nhỏ', 'Bạn']) assert.ok(voices(parse(who + ': Ừ.')), who);
  assert.equal(voices({ text: 'Trời đổ mưa.' }), null, 'câu dẫn chuyện thì không có giọng, chỉ có tiếng bút chì');
});

test('chữ hiện tới đâu đọc tới đó, hết câu là hiện đủ', () => {
  const line = 'Ủa, chị mới tới hả? Vô ngồi chơi... - Dạ, em cảm ơn!',
    plan = script(line, 45);
  let n = 0;
  for (let t = 0; t < plan.long; t += 1 / 60) {
    const k = shownAt(plan, t, 45);
    assert.ok(k >= n && k <= line.length);
    for (const w of plan.words) assert.ok(w.t > t || k > w.at, `"${w.text}" kêu rồi mà chưa thấy chữ`);
    n = k;
  }
  assert.equal(shownAt(plan, plan.long + 0.01, 45), line.length);
  assert.deepEqual(
    plan.words.filter(w => !w.sec).map(w => w.text),
    ['-'],
  );
  assert.deepEqual(
    plan.words.filter(w => w.ask).map(w => w.text),
    ['hả?'],
  );
  plan.words.forEach(
    (w, k) => k && assert.ok(w.t >= plan.words[k - 1].t + plan.words[k - 1].sec, 'hai chữ đè lên nhau: ' + w.text),
  );
  for (const odd of ['', '...', '!', '   ', '"Ừ."']) assert.ok(script(odd, 45).long >= 0, odd);
});

test('nút bấm, trò nhỏ, cảnh vật: tiếng nào cũng nghe được, không bể', () => {
  for (const name of NAMES) for (const k of [0, 3, 7, 20]) sane(chime(name, k), name + k, -42, -20);
  for (const kind in BIRDS) for (let n = 0; n < 6; n++) sane(draw('chim', [kind, n]), kind + n, -40, -30);
  for (let n = 0; n < 5; n++) sane(draw('ech', [n]), 'ếch ' + n, -46, -30);
  for (let n = 0; n < 3; n++) sane(draw('de', [n]), 'dế ' + n, -46, -34);
  for (let n = 0; n < 4; n++) sane(draw('sam', [n]), 'sấm ' + n, -40, -18);
  for (const n of [-5, 0, 7, 16]) sane(draw('not', [n]), 'nốt ' + n, -28, -22);
  for (let n = 0; n < 7; n++) sane(draw('but', [n]), 'bút chì ' + n, -36, -30);
});

test('tiếng nền lặp lại không nghe thấy chỗ nối', () => {
  for (const name of ['ve', 'giot', 'bot', 'may', 'dap', 'dong']) {
    const a = draw(name, []);
    sane(a, name, -42, -26);
    let step = 0;
    for (let i = 1; i < a.length; i++) step = Math.max(step, Math.abs(a[i] - a[i - 1]));
    assert.ok(Math.abs(a[0] - a.at(-1)) <= step, name + ' bị giật ở chỗ nối');
  }
});

test('mã gọi tiếng nào thì tiếng đó có thật', () => {
  const files = readdirSync(new URL('../src', import.meta.url), { recursive: true }).filter(f => f.endsWith('.js')),
    used = new Set();
  for (const f of files) {
    const s = readFileSync(new URL('../src/' + f.replaceAll('\\', '/'), import.meta.url), 'utf8');
    for (const [, args] of s.matchAll(/(?:sound\??\.play|g\.sound)\((.*)\)/g))
      for (const [, name] of args.matchAll(/'([a-z]+)'/g)) used.add(name);
  }
  assert.ok(used.size > 8, [...used].join());
  for (const name of used) assert.ok(NAMES.includes(name), 'không có tiếng ' + name);
});
