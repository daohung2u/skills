// Phần tính toán thuần của chup.mjs, không cần Chrome. Toạ độ là điểm CSS, hình chữ nhật {x,y,w,h}.
export const STYLES = ['ring', 'text', 'mask']
export const CORNERS = ['tr', 'tl', 'br', 'bl']
export const RING = 3, BADGE = 30

const isBox = (b) => Array.isArray(b) && b.length === 4 && b.every(Number.isFinite) && b[2] > 0 && b[3] > 0

export function validate(cfg) {
  const die = (m) => { throw new Error(m) }
  if (!cfg.out) die('thiếu "out"')
  if (!/\.png$/i.test(cfg.out)) die('"out" phải là file .png')
  if (!!cfg.url === !!cfg.image) die('cần đúng một trong hai: "url" hoặc "image"')
  if (cfg.image && !/\.(png|jpe?g|webp)$/i.test(cfg.image)) die('ảnh phải là png, jpg hoặc webp')
  if (!Array.isArray(cfg.marks) || !cfg.marks.length) die('thiếu "marks"')
  for (const m of cfg.marks) {
    if ([m.sel, m.text, m.box].filter(Boolean).length !== 1) die(`mỗi mark cần đúng một trong "sel", "text", "box": ${JSON.stringify(m)}`)
    if (m.box && !isBox(m.box)) die(`"box" phải là [x, y, rộng, cao]: ${JSON.stringify(m.box)}`)
    if (m.style && !STYLES.includes(m.style)) die(`style «${m.style}» không có, dùng ${STYLES.join(', ')}`)
    if (m.corner && !CORNERS.includes(m.corner)) die(`corner «${m.corner}» không có, dùng ${CORNERS.join(', ')}`)
    if (cfg.image && m.sel) die('ảnh có sẵn không có selector, dùng "text" hoặc "box"')
  }
  if (Array.isArray(cfg.crop) && !isBox(cfg.crop)) die('"crop" phải là [x, y, rộng, cao]')
  if (cfg.image && typeof cfg.crop === 'string' && !['full', 'marks'].includes(cfg.crop)) die('ảnh có sẵn: "crop" là "full", "marks" hoặc [x, y, rộng, cao]')
}

// Mọi chỗ có chữ `text` trong các đoạn chữ của trang. Một đoạn có thể chứa chữ đó nhiều lần: đếm hết, kẻo che sót.
// Có đoạn trùng nguyên câu thì bỏ các đoạn chỉ chứa chữ đó.
export function findText(texts, text) {
  const out = []
  texts.forEach((data, node) => {
    const exact = data.replace(/\s+/g, ' ').trim() === text
    for (let i = data.indexOf(text); i >= 0; i = data.indexOf(text, i + text.length)) out.push({ node, start: i, exact })
  })
  const hits = out.some((o) => o.exact) ? out.filter((o) => o.exact) : out
  return hits.map(({ node, start }) => ({ node, start }))
}

// Thứ tự (từ 0) của chỗ được chọn. Nhiều chỗ khớp mà không có nth thì báo, không đoán.
export function pickOne(count, nth, name, where = 'đang hiện trên màn') {
  if (!count) throw new Error(`không thấy ${name} ${where}`)
  if (count > 1 && !nth) throw new Error(`${name} khớp ${count} chỗ, thêm "nth": 1…${count} hoặc chỉ rõ hơn`)
  if (nth > count) throw new Error(`${name} không có chỗ thứ ${nth}`)
  return (nth || 1) - 1
}

// Ảnh màn retina có 2 pixel cho mỗi điểm: chia ra để khung và số to đúng như ảnh chụp trực tiếp.
export const imageScale = (pxWidth) => (pxWidth > 1600 ? 2 : 1)
export const toPoints = (box, scale) => box.map((v) => v / scale)
export const grow = (r, g) => ({ x: r.x - g, y: r.y - g, w: r.w + 2 * g, h: r.h + 2 * g })

const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
const inside = (a, b) => a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h

// rings: [{ box, no, corner }]. Trả về ô của từng số, null nếu khung không có số.
// Ưu tiên góc trên phải, đổi góc khi đè lên khung khác, số khác hoặc chạm mép.
export function placeBadges(rings, width) {
  const done = []
  return rings.map((g) => {
    if (g.no == null) return null
    const b = g.box
    // Khung thấp (ôm một dòng chữ): đẩy số ra ngoài để khỏi che chữ.
    const out = b.h < 40 ? 11 : -RING / 2
    const at = (k) => ({
      x: (k[1] === 'r' ? b.x + b.w + out : b.x - out) - BADGE / 2,
      y: (k[0] === 't' ? b.y + RING / 2 : b.y + b.h - RING / 2) - BADGE / 2, w: BADGE, h: BADGE,
    })
    const free = (p) => p.x >= 0 && p.y >= 0 && p.x + BADGE <= width && !done.some((o) => hit(p, o)) &&
      // Nằm trọn trong một khung lớn hơn thì không tính là đè.
      !rings.some((o) => o !== g && hit(p, o.box) && !inside(p, o.box))
    const spots = CORNERS.map(at)
    // Không góc nào thoáng thì ít nhất đừng đè lên số khác.
    const p = g.corner ? at(g.corner) : spots.find(free) || spots.find((q) => !done.some((o) => hit(q, o))) || spots[0]
    done.push(p)
    return p
  })
}

// Vùng cắt ôm các ô, thêm lề, không vượt khỏi trang.
export function cropAround(rects, pad, width, height) {
  const x = Math.max(0, Math.min(...rects.map((r) => r.x)) - pad), y = Math.max(0, Math.min(...rects.map((r) => r.y)) - pad)
  const c = { x, y, w: Math.min(width, Math.max(...rects.map((r) => r.x + r.w)) + pad) - x, h: Math.min(height, Math.max(...rects.map((r) => r.y + r.h)) + pad) - y }
  if (!(c.w > 0 && c.h > 0)) throw new Error('vùng cắt nằm ngoài màn')
  return c
}
