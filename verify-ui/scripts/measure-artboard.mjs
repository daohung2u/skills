#!/usr/bin/env node
// Đo một artboard canvas (.dc.html) cho UI parity: chụp ảnh và ghi toạ độ + style của từng khối.
// Dùng: node <skill>/scripts/measure-artboard.mjs <artboard.dc.html> <thư-mục-ra> [--width 390] [--height 844] [--scale 2]
// Ra: <tên>.png (ảnh, tỉ lệ --scale) và <tên>.rects.json (toạ độ theo px CSS, gốc là khung artboard).
// Trang được dựng trong khung nhìn đúng --width × --height, và ảnh chụp từ chính trang đã đo.
// Chỉ cần Google Chrome (headless), không cần cài thêm gì.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { openChrome } from './chrome.mjs';
import { artboardName, parseArtboardArgs } from './lib.mjs';

const CHROME =
  process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

// Chạy trong trang: tìm khung artboard, đo các khối người dùng nhận ra được, trả về JSON.
const MEASURE_SCRIPT = `
(function () {
  var SELECTORS = [
    'header', 'main', 'main > *', 'section', 'section > *', 'h1', 'h2', 'h3', 'p',
    'nav', '.dock', '.dock > *', '[role="alert"]', '[role="status"]', '[role="dialog"]',
    '[role="search"]', 'form', 'button', 'a', 'input', 'img', 'svg',
    '.card', '.row', '.chip', '.pill', '.badge', '.price', '.foot', '.tab', '.sheet'
  ];
  var STYLE_KEYS = [
    'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'color',
    'backgroundColor', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
    'gap', 'borderRadius', 'borderTopWidth', 'borderTopColor', 'opacity'
  ];
  function findFrame() {
    var candidates = document.querySelectorAll('x-dc > div, body > div');
    for (var i = 0; i < candidates.length; i += 1) {
      var r = candidates[i].getBoundingClientRect();
      if (r.width >= 300 && r.height >= 300) return candidates[i];
    }
    return document.body;
  }
  function pathOf(el, frame) {
    var parts = [];
    while (el && el !== frame && el.nodeType === 1) {
      var name = el.tagName.toLowerCase();
      if (el.classList.length) name += '.' + Array.prototype.join.call(el.classList, '.');
      var parent = el.parentElement;
      if (parent) {
        var same = Array.prototype.filter.call(parent.children, function (c) { return c.tagName === el.tagName; });
        if (same.length > 1) name += ':nth-of-type(' + (same.indexOf(el) + 1) + ')';
      }
      parts.unshift(name);
      el = parent;
    }
    return parts.join(' > ');
  }
  var frame = findFrame();
  var fr = frame.getBoundingClientRect();
  var seen = new Set();
  var items = [];
  frame.querySelectorAll(SELECTORS.join(',')).forEach(function (el) {
    if (seen.has(el)) return;
    seen.add(el);
    var r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return;
    var cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none') return;
    var style = {};
    STYLE_KEYS.forEach(function (k) { style[k] = cs[k]; });
    var text = (el.innerText || el.getAttribute('aria-label') || '').replace(/\\s+/g, ' ').trim();
    items.push({
      id: items.length + 1,
      path: pathOf(el, frame),
      tag: el.tagName.toLowerCase(),
      role: el.getAttribute('role'),
      label: el.getAttribute('aria-label'),
      text: text,
      rect: {
        x: Math.round((r.left - fr.left) * 10) / 10,
        y: Math.round((r.top - fr.top) * 10) / 10,
        w: Math.round(r.width * 10) / 10,
        h: Math.round(r.height * 10) / 10
      },
      style: style
    });
  });
  return { frame: { w: fr.width, h: fr.height }, items: items };
})()`;

async function main() {
  const { positional, options } = parseArtboardArgs(process.argv.slice(2));
  const [input, outDirArg] = positional;
  if (!input || !outDirArg) {
    console.error('Dùng: measure-artboard.mjs <artboard.dc.html> <thư-mục-ra> [--width 390] [--height 844] [--scale 2]');
    process.exit(1);
  }
  if (!existsSync(CHROME)) {
    console.error(`Không thấy Chrome ở ${CHROME}. Đặt CHROME_PATH tới file chạy của Chrome.`);
    process.exit(1);
  }
  const inputPath = resolve(input);
  const outDir = resolve(outDirArg);
  mkdirSync(outDir, { recursive: true });
  const name = artboardName(inputPath);

  const browser = await openChrome(CHROME);
  try {
    const page = await browser.openPage(pathToFileURL(inputPath).href, options);
    const json = await page.evaluate(MEASURE_SCRIPT);
    json.source = inputPath;
    json.scale = options.scale;
    writeFileSync(join(outDir, `${name}.rects.json`), JSON.stringify(json, null, 2));

    const shot = join(outDir, `${name}.png`);
    writeFileSync(shot, await page.screenshot());
    console.log(`${name}: ${json.items.length} khối → ${join(outDir, `${name}.rects.json`)}, ảnh ${shot}`);
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
