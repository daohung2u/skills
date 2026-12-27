#!/usr/bin/env node
// Cắt cùng một phần ở ảnh canvas và ảnh app, phóng to cùng tỉ lệ, ghép cạnh nhau thành một ảnh so cho UI parity.
// Dùng:
//   node <skill>/scripts/crop-compare.mjs \
//     --ref <ref>/<artboard>.png  (--ref-rect x,y,w,h | --ref-find "<chữ / path / role>") \
//     --app <app>/<màn>.png       (--app-rect x,y,w,h | --app-find "id:<testID>" | --app-find "<chữ>") \
//     --label "C1 · Đã xong · có dữ liệu" --out <compare.png> [--zoom 2] [--pad 0]
// - `--ref-find` đọc <ref>/<artboard>.rects.json (measure-artboard.mjs); `--app-find` đọc <app>/<màn>.rects.json (measure-app.mjs).
// - Hai bên cùng tỉ lệ: 1 px CSS của canvas = 1 pt của app = `--zoom` px hiển thị. Khoảng cách và cỡ chữ so được bằng mắt;
//   phần app rộng hơn (vd. màn 420 pt so với canvas 390) thì ảnh app rộng hơn đúng phần đó.
// Công cụ: sips (đọc kích thước ảnh, có sẵn trên macOS) và Google Chrome headless (cắt và ghép ảnh).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { appWidth, escapeHtml, findItem, padRect, parseCompareArgs, parseRect } from './lib.mjs';

const CHROME =
  process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

function rectsFileOf(png) {
  return png.replace(/\.png$/, '.rects.json');
}

function readRects(file) {
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
}

function findRect(rectsFile, query, name) {
  const rects = readRects(rectsFile);
  if (!rects) throw new Error(`${name}: không có ${rectsFile} (chạy script đo trước)`);
  const hit = findItem(rects.items, query);
  if (!hit) throw new Error(`${name}: không tìm thấy «${query}» trong ${rectsFile}`);
  return hit.rect;
}

function imageSize(file) {
  const out = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', file], { encoding: 'utf8' });
  return {
    width: Number(out.match(/pixelWidth: (\d+)/)[1]),
    height: Number(out.match(/pixelHeight: (\d+)/)[1]),
  };
}

function main() {
  const o = parseCompareArgs(process.argv.slice(2));
  if (!existsSync(CHROME)) throw new Error(`Không thấy Chrome ở ${CHROME}. Đặt CHROME_PATH.`);

  const refPath = resolve(o.ref);
  const appPath = resolve(o.app);
  const outPath = resolve(o.out);
  const zoom = Number(o.zoom ?? 2);
  const pad = Number(o.pad ?? 0);

  const refRects = rectsFileOf(refPath);
  const appRects = rectsFileOf(appPath);
  const refRect = padRect(o['ref-rect'] ? parseRect(o['ref-rect'], '--ref-rect') : findRect(refRects, o['ref-find'], 'canvas'), pad);
  const appRect = padRect(o['app-rect'] ? parseRect(o['app-rect'], '--app-rect') : findRect(appRects, o['app-find'], 'app'), pad);

  // px ảnh trên mỗi đơn vị logic: canvas lấy theo bề rộng khung artboard, app theo bề rộng màn (pt).
  const refFrameWidth = readRects(refRects)?.frame?.w;
  const appScreenWidth = appWidth(o, readRects(appRects));
  const refPxPerUnit = o['ref-scale'] ? Number(o['ref-scale']) : imageSize(refPath).width / (refFrameWidth ?? 390);
  const appPxPerUnit = imageSize(appPath).width / appScreenWidth;

  const workDir = join(dirname(outPath), `.${basename(outPath, '.png')}-work`);
  mkdirSync(workDir, { recursive: true });

  try {
    // Cắt bằng CSS: khung overflow hidden, ảnh gốc co về đúng `zoom` px mỗi đơn vị rồi dịch tới vùng.
    // Hai bên cùng tỉ lệ: 1 px CSS canvas = 1 pt app = `zoom` px hiển thị.
    const view = (src, rect, pxPerUnit) => {
      const size = imageSize(src);
      const w = rect.w * zoom;
      const h = rect.h * zoom;
      const imgW = (size.width / pxPerUnit) * zoom;
      return {
        w,
        h,
        html: `<div class="crop" style="width:${w}px;height:${h}px"><img style="width:${imgW}px;left:${-rect.x * zoom}px;top:${-rect.y * zoom}px" src="${pathToFileURL(src).href}"></div>`,
      };
    };
    const refView = view(refPath, refRect, refPxPerUnit);
    const appView = view(appPath, appRect, appPxPerUnit);

    const gap = 24;
    const pageWidth = Math.ceil(refView.w + appView.w + gap * 3);
    const pageHeight = Math.ceil(Math.max(refView.h, appView.h) + 100);
    const fmt = (r) => `${r.x},${r.y},${r.w},${r.h}`;
    const label = escapeHtml(o.label ?? basename(outPath, '.png'));
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>
      body{margin:0;background:#e5e7eb;font:600 15px/20px -apple-system,system-ui,sans-serif;color:#111}
      h1{margin:16px ${gap}px 0;font-size:16px}
      .wrap{display:flex;align-items:flex-start;gap:${gap}px;padding:12px ${gap}px ${gap}px}
      .col{display:flex;flex-direction:column;gap:6px}
      .col span{font-weight:500;color:#374151;font-size:13px}
      .crop{position:relative;overflow:hidden;background:#fff;outline:1px solid #9ca3af}
      .crop img{position:absolute;max-width:none;display:block}
    </style></head><body>
      <h1>${label}</h1>
      <div class="wrap">
        <div class="col"><span>Canvas · ${fmt(refRect)} px · ×${zoom}</span>${refView.html}</div>
        <div class="col"><span>App · ${fmt(appRect)} pt · ×${zoom}</span>${appView.html}</div>
      </div></body></html>`;
    const htmlPath = join(workDir, 'compare.html');
    writeFileSync(htmlPath, html);
    execFileSync(
      CHROME,
      ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
        `--window-size=${pageWidth},${pageHeight}`, '--force-device-scale-factor=2',
        `--screenshot=${outPath}`, pathToFileURL(htmlPath).href],
      { stdio: 'ignore' },
    );
    console.log(`Ảnh so: ${outPath} (canvas ${fmt(refRect)} px, app ${fmt(appRect)} pt)`);
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
