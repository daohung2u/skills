// Hàm tính toán dùng chung của ba script: đọc tham số, tìm vùng, đọc cây giao diện. Không đụng file hay tiến trình.
import { basename } from 'node:path';

// --- measure-artboard ---

export function parseArtboardArgs(argv) {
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

export function artboardName(file) {
  return basename(file).replace(/\.dc\.html$|\.html$/, '');
}

// --- measure-app ---

export function parseBounds(value) {
  const m = /^\[(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)\]\[(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)\]$/.exec(value ?? '');
  if (!m) return null;
  const [x1, y1, x2, y2] = m.slice(1).map(Number);
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}

// Maestro có thể in vài dòng thông báo trước JSON.
export function parseHierarchy(raw) {
  return JSON.parse(raw.slice(raw.indexOf('{')));
}

export function flattenTree(node, depth = 0, out = []) {
  const a = node.attributes ?? {};
  const rect = parseBounds(a.bounds);
  const text = (a.accessibilityText || a.text || a.title || a.value || '').replace(/\s+/g, ' ').trim();
  const id = a['resource-id'] || null;
  // Bỏ các lớp bọc chỉ phủ cả màn mà không có id / chữ: không dùng để cắt section.
  if (rect && rect.w > 0 && rect.h > 0 && (id || text)) {
    out.push({ id, text, depth, rect, selected: Boolean(node.selected), enabled: node.enabled !== false });
  }
  for (const child of node.children ?? []) flattenTree(child, depth + 1, out);
  return out;
}

// Kích thước màn = khung của nút gốc đầu tiên có kích thước (cửa sổ app).
export function screenSize(node) {
  const rect = parseBounds(node.attributes?.bounds);
  if (rect && rect.w > 0 && rect.h > 0) return { w: rect.w, h: rect.h };
  for (const child of node.children ?? []) {
    const found = screenSize(child);
    if (found) return found;
  }
  return null;
}

// --- crop-compare ---

export function parseCompareArgs(argv) {
  const options = {};
  for (let i = 0; i < argv.length; i += 2) {
    if (!argv[i].startsWith('--')) throw new Error(`Tham số lạ: ${argv[i]}`);
    options[argv[i].slice(2)] = argv[i + 1];
  }
  for (const key of ['ref', 'app', 'out']) if (!options[key]) throw new Error(`Thiếu --${key}`);
  if (!options['ref-rect'] && !options['ref-find']) throw new Error('Thiếu --ref-rect hoặc --ref-find');
  if (!options['app-rect'] && !options['app-find']) throw new Error('Thiếu --app-rect hoặc --app-find');
  return options;
}

export function parseRect(value, name) {
  const parts = String(value ?? '').split(',').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n)) || parts[2] <= 0 || parts[3] <= 0) {
    throw new Error(`${name} phải có dạng x,y,w,h (w, h dương)`);
  }
  const [x, y, w, h] = parts;
  return { x, y, w, h };
}

const SEARCHED_TEXT_LENGTH = 80;

// Tìm phần tử: "id:<testID>" khớp đúng id; còn lại khớp chữ / nhãn / path / role (không phân biệt hoa thường).
// Nhiều kết quả thì lấy kết quả đầu (theo thứ tự trên cây), hoặc thứ n với "...#n". Không thấy thì trả undefined.
export function findItem(items, query) {
  const m = /^(.*)#(\d+)$/.exec(String(query));
  const q = m ? m[1] : String(query);
  const index = m ? Number(m[2]) - 1 : 0;
  const needle = q.toLowerCase();
  const matches = items.filter((it) => {
    // id ở rects.json canvas là số thứ tự, ở app là testID (chuỗi): so dạng chuỗi.
    if (needle.startsWith('id:')) return String(it.id) === q.slice(3);
    // Khối bọc ngoài chứa chữ của mọi khối con: chỉ tìm trong phần đầu, để khối con không bị khối bọc che.
    const text = it.text ?? '';
    if (text.toLowerCase() === needle) return true;
    const fields = [text.slice(0, SEARCHED_TEXT_LENGTH), it.label, it.path, it.role];
    if (typeof it.id === 'string') fields.push(it.id);
    return fields.some((v) => v && String(v).toLowerCase().includes(needle));
  });
  // Ưu tiên khớp chữ đúng hẳn, rồi mới tới khớp một phần.
  matches.sort((a, b) => Number((b.text ?? '').toLowerCase() === needle) - Number((a.text ?? '').toLowerCase() === needle));
  return matches[index];
}

export function padRect(rect, pad) {
  return { x: rect.x - pad, y: rect.y - pad, w: rect.w + pad * 2, h: rect.h + pad * 2 };
}

// Bề rộng màn app (pt): ưu tiên --app-width-pt, rồi tới rects.json của measure-app.mjs.
export function appWidth(options, appRects) {
  const width = options['app-width-pt'] ? Number(options['app-width-pt']) : appRects?.screen?.w;
  if (!width) throw new Error('Không biết bề rộng màn app: thêm --app-width-pt hoặc chạy measure-app.mjs');
  return width;
}

export function escapeHtml(text) {
  return String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}
