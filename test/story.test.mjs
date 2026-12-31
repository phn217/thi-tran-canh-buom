// Kiểm tra nội dung các tình huống: tên người, dáng, lệnh, chỗ đứng, và cho máy tự chơi thử vài thị trấn.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SITUATIONS } from '../data/situations/index.js';
import { LIVE, TOI } from '../data/situations/song.js';
import { ITEMS as GOODS } from '../data/items.js';
import { REGION } from '../data/regions.js';
import { CAST, byName } from '../data/residents.js';
import { KINDS } from '../data/shops.js';
import { FX } from '../src/sim/acts.js';
import { Timeline } from '../src/sim/timeline.js';
import { blocked } from '../src/world/solid.js';
import { parse, known } from '../src/story/script.js';
import { SPOTS, anchor, arrange } from '../src/story/stage.js';

const ACTS =
  'dung tay khoanh noi nghe cai vay ban an go quet cay vui buon khoc cau duc mang gio dt doc om dua xin nghi chi dan bua xe so'.split(
    ' ',
  );
const ITEMS = 'choi khay dt sach gio can du dan hoa thu meo xe bua'.split(' ');
const TAGS = ['hoa', 'tin', 'tien', 'tinh', 'lam', 'im', 'lieu', 'tre'];
const list = v => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
const G0 = { done: () => true, flags: { ly_do: 'ngoai' }, stay: 4, day: 7, log: [], h: 12 };
const S0 = new Timeline(58).world(7, 12);
S0.me = { $: 2000, name: 'Mai', g: 'f', rel: {}, f: {}, it: {}, know: {} };
const X0 = { dung: 9, ten: 'Lan', tien: '2 triệu', thieu: 0, thieuChu: '0' };
const linesOf = v => (typeof v === 'function' ? v(S0, G0, X0) : v || []);

/* Mọi lựa chọn trong một tình huống, kể cả nhánh sau và kết quả thắng thua */
function choices(node, out = []) {
  for (const o of node.chon || []) {
    out.push(o);
    if (o.thang) out.push(o.thang, o.thua);
    if (o.tiep) choices(o.tiep, out);
    for (const r of [o.thang, o.thua]) if (r?.tiep) choices(r.tiep, out);
  }
  return out;
}
function checkLine(raw, where) {
  assert.equal(typeof raw, 'string', where + ': câu thoại phải là chữ');
  const l = parse(raw);
  assert.ok(!l.mood || known(l.mood.split(',')[0].trim()), `${where}: không có tâm trạng "${l.mood}"`);
  assert.ok(
    l.who || !/^\S{1,14}(\s\S{1,8})?\s*(\([^)]*\))?:\s/.test(raw),
    `${where}: không nhận ra người nói trong "${raw.slice(0, 40)}"`,
  );
}
function checkFx(f, where, extra = []) {
  const [op, ...a] = f,
    person = n => n === 'bạn' || byName[n] !== undefined || extra.includes(n),
    W = `${where}: ${JSON.stringify(f)}`;
  assert.ok(FX[op], W + ' không có lệnh này');
  const need =
    {
      quy: [person, person, Number.isFinite],
      hai: [person, person, Number.isFinite],
      gian: [person, person],
      hoa: [person, person],
      thuong: [person, person, Number.isFinite],
      tra: [person, person, Number.isFinite],
      tien: [person, Number.isFinite],
      vui: [person, Number.isFinite],
      tieng: [person, Number.isFinite],
      von: [person, Number.isFinite],
      khach: [person, Number.isFinite],
      viec: [person, person],
      nghi: [person],
      mo: [person, k => KINDS[k]],
      om: [person, Number.isFinite],
      khoe: [person],
      dam: [person, person, Number.isFinite],
      doi: [person, person],
      ngan: [person, person],
      dochet: [person],
    }[op] || [];
  need.forEach((ok, i) => assert.ok(ok(a[i]), W + ' sai chỗ thứ ' + (i + 1)));
  if (op === 'do') assert.ok(GOODS[a[0]], W + ' không có món này trong data/items.js');
  if (op === 'don') {
    assert.ok(
      ['ban', 'cai', 'quan', 'dondi', 'nonan', 'trungso', 'bimat', 'tot', 'dong', 'yeu', 'to', 'chia', 'mo'].includes(a[0]),
      W,
    );
    assert.ok(a[1].every(person) && a[3].every(person) && Math.abs(a[2]) <= 1, W);
    assert.ok(a[0] !== 'ban' || a[4], W + ' thiếu lời đồn');
  }
}

test('mỗi tình huống viết đúng khuôn', () => {
  const ids = SITUATIONS.map(s => s.id);
  const twice = ids.filter((id, k) => ids.indexOf(id) !== k);
  assert.equal(twice.length, 0, 'mã bị trùng: ' + twice.join(', '));
  for (const s of SITUATIONS) {
    const W = s.id;
    for (const n of [...list(s.ai), ...list(s.vang), ...Object.keys(s.dang || {}), ...Object.keys(s.cam || {})])
      assert.ok(byName[n] !== undefined, `${W}: không có ai tên ${n}`);
    for (const n of [...Object.keys(s.dang || {}), ...Object.keys(s.cam || {})])
      assert.ok(list(s.ai).includes(n), `${W}: ${n} có dáng mà không có mặt`);
    for (const a of Object.values(s.dang || {})) assert.ok(ACTS.includes(a), `${W}: không có dáng ${a}`);
    for (const a of Object.values(s.cam || {})) assert.ok(ITEMS.includes(a), `${W}: không có đồ ${a}`);
    for (const id of list(s.tu)) assert.ok(ids.includes(id), `${W}: tu trỏ tới ${id} không có`);
    assert.ok(!s.vung || (REGION[s.vung] && s.noi[0] === s.vung && s.ta), `${W}: chuyện ở vùng cần vung, noi và ta`);
    assert.ok(s.ten && (s.ngay || s.khi || s.vung) && (!s.gio || s.gio[0] < s.gio[1]), W + ': thiếu tên, ngày hoặc giờ');
    assert.ok(
      Array.isArray(s.noi) || SPOTS[s.noi] || (/^(quan|nha):/.test(s.noi) && byName[s.noi.split(':')[1]] !== undefined),
      W + ': không có chỗ ' + s.noi,
    );
    linesOf(s.canh).forEach(l => checkLine(l, W));
    const C = choices(s);
    assert.ok(!s.chon || (s.chon.length > 1 && s.chon.length <= 5), W + ': cần từ 2 tới 5 lựa chọn');
    for (const o of C) {
      if (o.nhan) assert.ok(TAGS.includes(o.nhan), `${W}: nhãn ${o.nhan}`);
      linesOf(o.thoai).forEach(l => checkLine(l, W));
      linesOf(o.tiep?.canh).forEach(l => checkLine(l, W));
      for (const f of o.lam || []) checkFx(f, W);
      if (o.tro) {
        assert.ok(['nho', 'canh', 'nhip'].includes(o.tro.loai) && o.tro.ten, W + ': trò chơi');
        assert.ok(o.thang?.ke && o.thua?.ke, W + ': trò chơi cần cả thắng lẫn thua');
      }
    }
    for (const o of s.chon || [])
      if (!o.tiep && !o.tro && !o.boqua && !o.ket) assert.ok(o.ke, `${W}: "${o.cau}" thiếu câu ghi sổ`);
  }
});

test('mọi điều kiện đều có chỗ bật lên', () => {
  const set = new Set(['thay_meo']); // dấu này do ván chơi bật khi bạn bấm trúng con mèo
  for (const s of SITUATIONS) for (const o of [s, ...choices(s)]) for (const f of o.lam || []) if (f[0] === 'nho') set.add(f[1]);
  for (const s of SITUATIONS)
    for (const k of [...list(s.can), ...list(s.tru)]) assert.ok(set.has(k), `${s.id} chờ dấu "${k}" mà không ai bật`);
});

test('những chuyện xảy ra thật cũng viết đúng khuôn', () => {
  const ok = new Set(
    'a b c x y u v as ay am an bs by bm bn q tp dd m k r f ten ac AC con thieu ngay'
      .split(' ')
      .flatMap(k => [k, k[0].toUpperCase() + k.slice(1)]),
  );
  for (const [table, T] of [
    ['LIVE', LIVE],
    ['TOI', TOI],
  ])
    for (const [t, L] of Object.entries(T))
      for (let h = 0; h < 3; h++) {
        const W = table + '.' + t,
          e = { t, h, d: 0, who: [6, 7], x: { topic: 'xe', ok: 1 } },
          say = v => (typeof v === 'function' ? v(e, S0) : v || []);
        assert.ok(L.ten && L.n && L.dang.every(a => ACTS.includes(a)), W);
        for (const raw of [...say(L.canh), ...L.chon.flatMap(o => [o.cau, o.ke, ...say(o.thoai)])]) {
          for (const [, k] of raw.matchAll(/\{([A-Za-z]+)\}/g))
            assert.ok(ok.has(k), `${W}: không có chỗ trống {${k}} trong "${raw}"`);
          checkLine(raw.replace(/^[AB](?=\s*[:(])/, 'Lan'), W);
        }
        for (const o of L.chon) for (const f of [...(o.lam || []), ...(o.them?.(e) || [])]) checkFx(f, W, ['A', 'B', 'C']);
      }
});

test('chỗ diễn không nằm trong tường hay dưới ao', () => {
  for (const s of SITUATIONS) {
    const at = anchor(S0, s.noi);
    if (!at) continue;
    for (const p of arrange(at, Math.max(1, list(s.ai).length)))
      assert.ok(!blocked(p.x, p.z, 0.1), `${s.id}: chỗ đứng ${p.x.toFixed(1)}, ${p.z.toFixed(1)} bị vướng`);
  }
});
