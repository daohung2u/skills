#!/usr/bin/env node
// Đo một artboard canvas (.dc.html) cho UI parity: chụp ảnh và ghi toạ độ + style của từng khối.
// Dùng: node <skill>/scripts/measure-artboard.mjs <artboard.dc.html> <thư-mục-ra> [--width 390] [--height 844] [--scale 2]
// Ra: <tên>.png (ảnh, tỉ lệ --scale) và <tên>.rects.json (toạ độ theo px CSS, gốc là khung artboard).
// Chỉ cần Google Chrome (headless), không cần cài thêm gì.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const CHROME =
  process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

function parseArgs(argv) {
  const positional = [];
  const options = { width: 390, height: 844, scale: 2 };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg.startsWith('--')) {
      options[arg.slice(2)] = Number(argv[i + 1]);
      i += 1;
    } else {
      positional.push(arg);
    }
  }
  return { positional, options };
}

// Chạy trong trang: tìm khung artboard, đo các khối người dùng nhận ra được, ghi JSON (base64) vào <pre>.
const MEASURE_SCRIPT = `
<script>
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
  function run() {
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
        text: text.slice(0, 80),
        rect: {
          x: Math.round((r.left - fr.left) * 10) / 10,
          y: Math.round((r.top - fr.top) * 10) / 10,
          w: Math.round(r.width * 10) / 10,
          h: Math.round(r.height * 10) / 10
        },
        style: style
      });
    });
    var out = { frame: { w: fr.width, h: fr.height }, items: items };
    var pre = document.createElement('pre');
    pre.id = '__ui_parity_rects';
    pre.style.display = 'none';
    pre.textContent = btoa(unescape(encodeURIComponent(JSON.stringify(out))));
    document.body.appendChild(pre);
  }
  var done = false;
  function once() { if (!done) { done = true; run(); } }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(once);
  setTimeout(once, 2500);
})();
</script>`;

function main() {
  const { positional, options } = parseArgs(process.argv.slice(2));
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
  const name = basename(inputPath).replace(/\.dc\.html$|\.html$/, '');

  // Bản đo đặt cạnh file gốc để giữ đường dẫn tương đối (support.js, ảnh) nếu có.
  const html = readFileSync(inputPath, 'utf8');
  const measurePath = join(dirname(inputPath), `${name}.__measure.html`);
  writeFileSync(measurePath, html.replace(/<\/body>/i, `${MEASURE_SCRIPT}</body>`));

  try {
    const url = pathToFileURL(measurePath).href;
    const dom = execFileSync(
      CHROME,
      ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--virtual-time-budget=6000',
        `--window-size=${options.width},${options.height}`, '--dump-dom', url],
      { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] },
    );
    const match = dom.match(/<pre id="__ui_parity_rects"[^>]*>([A-Za-z0-9+/=]+)<\/pre>/);
    if (!match) throw new Error('Không đọc được toạ độ (trang chưa chạy xong script đo).');
    const json = JSON.parse(Buffer.from(match[1], 'base64').toString('utf8'));
    json.source = inputPath;
    json.scale = options.scale;
    writeFileSync(join(outDir, `${name}.rects.json`), JSON.stringify(json, null, 2));

    const shot = join(outDir, `${name}.png`);
    execFileSync(
      CHROME,
      ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--virtual-time-budget=6000',
        `--window-size=${options.width},${options.height}`,
        `--force-device-scale-factor=${options.scale}`, `--screenshot=${shot}`,
        pathToFileURL(inputPath).href],
      { stdio: 'ignore' },
    );
    console.log(`${name}: ${json.items.length} khối → ${join(outDir, `${name}.rects.json`)}, ảnh ${shot}`);
  } finally {
    // Không để lại bản đo cạnh artboard gốc.
    try { copyFileSync(measurePath, join(outDir, `${name}.__measure.html`)); } catch {}
    rmSync(measurePath, { force: true });
  }
}

main();
