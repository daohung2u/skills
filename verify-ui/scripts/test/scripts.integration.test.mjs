// Happy path của từng script, chạy như người dùng gọi. Cần macOS (sips) và Google Chrome.
// Simulator và Maestro được thay bằng lệnh giả, nên không cần mở app.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makePng, readPng } from './helpers.mjs';

const RED = [255, 0, 0];
const BLUE = [0, 0, 255];
const GREEN = [0, 255, 0];
const script = (name) => fileURLToPath(new URL(`../${name}`, import.meta.url));
const run = (name, args, env = {}) =>
  execFileSync(process.execPath, [script(name), ...args], { encoding: 'utf8', env: { ...process.env, ...env } });
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));

let dir;
before(() => { dir = mkdtempSync(join(tmpdir(), 'verify-ui-')); });
after(() => rmSync(dir, { recursive: true, force: true }));

test('measure-artboard writes the screenshot and the rects relative to the artboard frame', () => {
  const canvas = join(dir, 'canvas');
  const out = join(dir, 'ref');
  const text = `Liên hệ: ${'thợ sẽ gọi lại cho bạn '.repeat(6)}trong 30 phút`;
  mkdirSync(canvas);
  writeFileSync(join(canvas, 'A1.dc.html'), `<!doctype html><html><body style="margin:10px 0 0 5px"><x-dc>
    <div style="position:relative;width:390px;height:844px">
      <section class="card" style="position:absolute;left:16px;top:96px;width:200px;height:40px;background:#f00;font-size:15px">${text}</section>
      <p style="display:none">Ẩn</p>
    </div></x-dc></body></html>`);

  run('measure-artboard.mjs', [join(canvas, 'A1.dc.html'), out, '--width', '600', '--height', '900', '--scale', '2']);

  const { frame, items } = readJson(join(out, 'A1.rects.json'));
  assert.deepEqual(frame, { w: 390, h: 844 });
  assert.equal(items.length, 1);
  assert.equal(items[0].text, text);
  assert.deepEqual(items[0].rect, { x: 16, y: 96, w: 200, h: 40 });
  assert.equal(items[0].style.fontSize, '15px');
  assert.equal(items[0].style.backgroundColor, 'rgb(255, 0, 0)');
  const shot = readPng(readFileSync(join(out, 'A1.png')));
  assert.deepEqual([shot.width, shot.height], [1200, 1800]);
  assert.deepEqual(readdirSync(canvas), ['A1.dc.html'], 'leaves nothing next to the artboard');
});

// Cửa sổ Chrome headless hẹp nhất 500 px và mất 87 px chiều cao cho viền: khung nhìn phải đúng cỡ yêu cầu.
for (const [width, height] of [[390, 844], [1000, 700]]) {
  test(`measure-artboard lays out a window-filling artboard at exactly ${width} × ${height}`, () => {
    const file = join(dir, `fluid-${width}.html`);
    const out = join(dir, 'fluid');
    writeFileSync(file, `<!doctype html><html><body style="margin:0">
      <div style="position:relative;width:100vw;height:100vh">
        <nav style="position:absolute;left:0;right:0;bottom:0;height:40px;background:#f00"></nav>
      </div></body></html>`);

    run('measure-artboard.mjs', [file, out, '--width', String(width), '--height', String(height)]);

    const { frame, items } = readJson(join(out, `fluid-${width}.rects.json`));
    assert.deepEqual(frame, { w: width, h: height });
    assert.deepEqual(items[0].rect, { x: 0, y: height - 40, w: width, h: 40 });
    const shot = readPng(readFileSync(join(out, `fluid-${width}.png`)));
    assert.deepEqual([shot.width, shot.height], [width * 2, height * 2]);
    assert.equal(shot.count(RED), width * 2 * 80, 'the bar at the bottom is whole');
  });
}

test('measure-app writes the simulator screenshot and the elements of the Maestro tree', () => {
  const bin = join(dir, 'bin');
  const out = join(dir, 'app');
  mkdirSync(bin);
  const command = (name, body) => {
    writeFileSync(join(bin, name), `#!/bin/sh\n${body}\n`);
    chmodSync(join(bin, name), 0o755);
    return join(bin, name);
  };
  const tree = {
    attributes: { bounds: '[0,0][402,874]' },
    children: [{ attributes: { bounds: '[16,96][216,136]', 'resource-id': 'contact-header', accessibilityText: 'Liên hệ' }, children: [] }],
  };
  writeFileSync(join(bin, 'tree.json'), JSON.stringify(tree));
  // Lệnh giả chỉ trả kết quả khi được gọi đúng máy.
  command('xcrun', `[ "$1 $2 $3 $4" = "simctl io UDID-1 screenshot" ] || exit 9\nfor last; do :; done\nprintf shot > "$last"`);
  const maestro = command('maestro', `[ "$1 $2 $3" = "--device UDID-1 hierarchy" ] || exit 9\necho "Running on UDID-1"\ncat "${join(bin, 'tree.json')}"`);

  run('measure-app.mjs', ['UDID-1', out, 'contact'], { MAESTRO_PATH: maestro, PATH: `${bin}${delimiter}${process.env.PATH}` });

  assert.equal(readFileSync(join(out, 'contact.png'), 'utf8'), 'shot');
  const { screen, items } = readJson(join(out, 'contact.rects.json'));
  assert.deepEqual(screen, { w: 402, h: 874 });
  assert.deepEqual(items.map(({ n, id, text, rect }) => ({ n, id, text, rect })), [
    { n: 1, id: 'contact-header', text: 'Liên hệ', rect: { x: 16, y: 96, w: 200, h: 40 } },
  ]);
});

test('crop-compare crops exactly the two sections and shows both at the same scale', () => {
  const work = join(dir, 'compare');
  mkdirSync(work);
  // Canvas 390 px chụp 2x, app 400 pt chụp 3x; section cùng cỡ 100 × 40 nhưng ở chỗ khác nhau.
  const ref = { x: 16, y: 96, w: 100, h: 40 };
  const app = { x: 20, y: 60, w: 100, h: 40 };
  const block = (rect, scale, color) => ({ x: rect.x * scale, y: rect.y * scale, w: rect.w * scale, h: rect.h * scale, color });
  writeFileSync(join(work, 'ref.png'), makePng(780, 400, GREEN, [block(ref, 2, RED)]));
  writeFileSync(join(work, 'app.png'), makePng(1200, 600, GREEN, [block(app, 3, BLUE)]));
  writeFileSync(join(work, 'ref.rects.json'), JSON.stringify({ frame: { w: 390 }, items: [{ id: 1, text: 'Liên hệ', rect: ref }] }));
  writeFileSync(join(work, 'app.rects.json'), JSON.stringify({ screen: { w: 400 }, items: [{ id: 'contact-header', text: '', rect: app }] }));
  const out = join(work, 'out', '1-header.png');

  const stdout = run('crop-compare.mjs', [
    '--ref', join(work, 'ref.png'), '--ref-find', 'Liên hệ',
    '--app', join(work, 'app.png'), '--app-find', 'id:contact-header', '--out', out,
  ]);

  assert.match(stdout, /canvas 16,96,100,40 px, app 20,60,100,40 pt/);
  const image = readPng(readFileSync(out));
  // zoom 2, ảnh so chụp ở 2x: 100 × 40 thành 400 × 160 px. Chrome trộn màu ở viền 1 px khi phóng ảnh.
  for (const [side, color] of [['canvas', RED], ['app', BLUE]]) {
    const pixels = image.count(color);
    assert.ok(pixels >= 398 * 158 && pixels <= 400 * 160, `${side}: ${pixels} px`);
  }
  assert.equal(image.count(GREEN), 0, 'nothing outside the sections');
  assert.deepEqual(readdirSync(join(work, 'out')), ['1-header.png']);
});
