#!/usr/bin/env node
// Đo màn app đang mở trên iOS Simulator cho UI parity: chụp ảnh và ghi toạ độ (pt) của từng phần tử.
// Dùng: node <skill>/scripts/measure-app.mjs <udid> <thư-mục-ra> <tên>
// Ra: <tên>.png (ảnh simulator) và <tên>.rects.json (toạ độ theo pt, kèm testID = `id`, chữ / nhãn = `text`).
// Công cụ: xcrun simctl (Xcode) và Maestro (`~/.maestro/bin/maestro` hoặc MAESTRO_PATH).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

const MAESTRO = process.env.MAESTRO_PATH ?? join(homedir(), '.maestro/bin/maestro');

function parseBounds(value) {
  const m = /^\[(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)\]\[(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)\]$/.exec(value ?? '');
  if (!m) return null;
  const [x1, y1, x2, y2] = m.slice(1).map(Number);
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}

function flatten(node, depth, out) {
  const a = node.attributes ?? {};
  const rect = parseBounds(a.bounds);
  const text = (a.accessibilityText || a.text || a.title || a.value || '').replace(/\s+/g, ' ').trim();
  const id = a['resource-id'] || null;
  // Bỏ các lớp bọc chỉ phủ cả màn mà không có id / chữ: không dùng để cắt section.
  if (rect && rect.w > 0 && rect.h > 0 && (id || text)) {
    out.push({ id, text: text.slice(0, 80), depth, rect, selected: Boolean(node.selected), enabled: node.enabled !== false });
  }
  for (const child of node.children ?? []) flatten(child, depth + 1, out);
  return out;
}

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
  const tree = JSON.parse(raw.slice(raw.indexOf('{')));
  const items = flatten(tree, 0, []).map((item, index) => ({ n: index + 1, ...item }));
  // Kích thước màn = khung của nút gốc đầu tiên có kích thước (cửa sổ app).
  const screen = (function findRoot(node) {
    const rect = parseBounds(node.attributes?.bounds);
    if (rect && rect.w > 0 && rect.h > 0) return { w: rect.w, h: rect.h };
    for (const child of node.children ?? []) {
      const found = findRoot(child);
      if (found) return found;
    }
    return null;
  })(tree);
  writeFileSync(join(outDir, `${name}.rects.json`), JSON.stringify({ udid, unit: 'pt', screen, items }, null, 2));
  console.log(`${name}: ${items.length} phần tử, màn ${screen.w}×${screen.h} pt → ${join(outDir, `${name}.rects.json`)}, ảnh ${shot}`);
}

main();
