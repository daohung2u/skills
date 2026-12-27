#!/usr/bin/env node
// Đo màn app đang mở trên iOS Simulator cho UI parity: chụp ảnh và ghi toạ độ (pt) của từng phần tử.
// Dùng: node <skill>/scripts/measure-app.mjs <udid> <thư-mục-ra> <tên>
// Ra: <tên>.png (ảnh simulator) và <tên>.rects.json (toạ độ theo pt, kèm testID = `id`, chữ / nhãn = `text`).
// Công cụ: xcrun simctl (Xcode) và Maestro (`~/.maestro/bin/maestro` hoặc MAESTRO_PATH).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { flattenTree, parseHierarchy, screenSize } from './lib.mjs';

const MAESTRO = process.env.MAESTRO_PATH ?? join(homedir(), '.maestro/bin/maestro');

function main() {
  const [udid, outDirArg, name] = process.argv.slice(2);
  if (!udid || !outDirArg || !name) {
    console.error('Dùng: measure-app.mjs <udid> <thư-mục-ra> <tên>');
    process.exit(1);
  }
  if (!existsSync(MAESTRO)) {
    console.error(`Không thấy Maestro ở ${MAESTRO}. Cài: curl -fsSL "https://get.maestro.mobile.dev" | bash`);
    process.exit(1);
  }
  const outDir = resolve(outDirArg);
  mkdirSync(outDir, { recursive: true });

  const shot = join(outDir, `${name}.png`);
  execFileSync('xcrun', ['simctl', 'io', udid, 'screenshot', '--type=png', shot], { stdio: 'ignore' });

  const raw = execFileSync(MAESTRO, ['--device', udid, 'hierarchy'], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'ignore'],
  });
  const tree = parseHierarchy(raw);
  const items = flattenTree(tree).map((item, index) => ({ n: index + 1, ...item }));
  const screen = screenSize(tree);
  writeFileSync(join(outDir, `${name}.rects.json`), JSON.stringify({ udid, unit: 'pt', screen, items }, null, 2));
  console.log(`${name}: ${items.length} phần tử, màn ${screen.w}×${screen.h} pt → ${join(outDir, `${name}.rects.json`)}, ảnh ${shot}`);
}

main();
