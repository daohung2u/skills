// Chạy montage thật trên ảnh tự tạo. Trường hợp biên của phần tính toán nằm ở layout.unit.swift.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

const file = (path) => fileURLToPath(new URL(path, import.meta.url));
const canBuild = process.platform === 'darwin' && spawnSync('swiftc', ['--version']).status === 0;
const skip = canBuild ? false : 'needs macOS and swiftc (Xcode Command Line Tools)';
let dir;
let binary;

function crc32(buffer) {
  let crc = ~0;
  for (const byte of buffer) {
    crc ^= byte;
    for (let i = 0; i < 8; i += 1) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return ~crc >>> 0;
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
}

// PNG xám một màu, ghi kèm mật độ điểm ảnh để giả ảnh chụp màn hình Retina.
function writePng(name, width, height, dpi = 72) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 0, 0, 0, 0], 8);
  const density = Buffer.alloc(9);
  const perMetre = Math.round(dpi / 0.0254);
  density.writeUInt32BE(perMetre, 0);
  density.writeUInt32BE(perMetre, 4);
  density[8] = 1;
  const path = join(dir, name);
  writeFileSync(path, Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('pHYs', density),
    chunk('IDAT', deflateSync(Buffer.alloc((width + 1) * height))),
    chunk('IEND', Buffer.alloc(0)),
  ]));
  return path;
}

function imageSize(path) {
  const out = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', path], { encoding: 'utf8' });
  return [Number(out.match(/pixelWidth: (\d+)/)[1]), Number(out.match(/pixelHeight: (\d+)/)[1])];
}

before(() => {
  if (skip) return;
  dir = mkdtempSync(join(tmpdir(), 'montage-integration-'));
  binary = join(dir, 'montage');
  execFileSync('swiftc', ['-O', file('../montage.swift'), file('../layout.swift'), '-o', binary]);
});
after(() => {
  if (dir) rmSync(dir, { recursive: true, force: true });
});

test('puts every image on one sheet and lists its real pixel size', { skip }, () => {
  const images = [writePng('wide.png', 400, 200), writePng('tall.png', 100, 300), writePng('retina.png', 600, 400, 144)];
  const out = join(dir, 'sheet.jpg');
  const run = spawnSync(binary, [out, '100', '80', '2', ...images], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  assert.deepEqual(run.stdout.trim().split('\n'), ['wide.png  400x200', 'tall.png  100x300', 'retina.png  600x400']);
  assert.deepEqual(imageSize(out), [218, 222]);
});

test('names the image it cannot read and still writes the sheet', { skip }, () => {
  const out = join(dir, 'partial.jpg');
  const run = spawnSync(binary, [out, '100', '80', '2', writePng('good.png', 40, 40), join(dir, 'missing.jpg')], { encoding: 'utf8' });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /missing\.jpg/);
  assert.deepEqual(imageSize(out), [218, 114]);
});

test('prints how to use it when arguments are missing', { skip }, () => {
  const run = spawnSync(binary, [], { encoding: 'utf8' });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /montage <out\.jpg>/);
});
