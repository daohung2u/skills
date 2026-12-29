// Chụp giao diện (hoặc lấy ảnh có sẵn) rồi khoanh vàng, đánh số, tô chữ, che chữ.
// node chup.mjs <cấu-hình.json>    các trường: ../references/cau-hinh.md
import { readFileSync, mkdirSync, existsSync } from 'node:fs'
import { dirname, resolve, extname, join, basename } from 'node:path'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import puppeteer from 'puppeteer-core'
import { validate, imageScale, toPoints, grow, findText, pickOne, placeBadges, cropAround, RING, BADGE } from './lib.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const die = (m) => { throw new Error(m) }

// Chạy trong trang: gom chữ và phần tử đang hiện. Việc chọn chỗ nào do lib.mjs quyết, để kiểm được mà không cần Chrome.
function probe(sels) {
  const seen = (e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().width > 0
  const nodes = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (w.nextNode()) {
    const n = w.currentNode, e = n.parentElement
    if (n.data.trim() && !/^(SCRIPT|STYLE|NOSCRIPT)$/.test(e.tagName) && seen(e)) nodes.push(n)
  }
  const found = sels.map((s) => (s ? [...document.querySelectorAll(s)].filter(seen) : []))
  window.__chup = { nodes, found, els: [] }
  return { texts: nodes.map((n) => n.data), counts: found.map((f) => f.length) }
}

// Chạy trong trang: đo toạ độ các chỗ đã chọn. at: thứ tự phần tử, hoặc { node, start } với chữ.
function measure({ marks, cropAt }) {
  const { nodes, found, els } = window.__chup
  const abs = (r) => ({ x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height })
  const items = marks.map((m, i) => {
    if (m.box) return { rects: [{ x: m.box[0], y: m.box[1], w: m.box[2], h: m.box[3] }], radius: m.radius ?? 8 }
    const inline = m.style === 'text' || m.style === 'mask'
    let el, range
    if (m.sel) el = found[i][m.at]
    else {
      const n = nodes[m.at.node]
      range = document.createRange(); range.setStart(n, m.at.start); range.setEnd(n, m.at.start + m.text.length)
      el = n.parentElement.closest('button,a,label,[role=button],[role=menuitem],[role=tab],[role=option]') || n.parentElement
    }
    els[i] = el
    if (inline && !range) { range = document.createRange(); range.selectNodeContents(el) }
    // Ô nhập liệu không có chữ con để đo: lấy cả ô.
    const lines = inline ? [...range.getClientRects()].filter((r) => r.width > 1).map(abs) : []
    return { rects: lines.length ? lines : [abs(el.getBoundingClientRect())], radius: m.radius ?? (parseFloat(getComputedStyle(el).borderTopLeftRadius) || 4) }
  })
  const d = document.documentElement
  return {
    items, crop: cropAt == null ? null : abs(found[marks.length][cropAt].getBoundingClientRect()),
    W: Math.max(d.scrollWidth, innerWidth), H: Math.max(d.scrollHeight, innerHeight),
  }
}

// Chạy trong trang: vẽ lớp phủ. Lớp nằm ngoài <body>, đưa lên top layer để nổi trên cả <dialog>.
// Lớp màu nền dùng multiply nên chữ bên dưới vẫn rõ.
function paint({ tints, tops, fills, fill }) {
  for (const i of fills) window.__chup.els[i].style.setProperty('background', fill, 'important')
  for (const [list, css] of [[tints, 'mix-blend-mode:multiply'], [tops, '']]) {
    const d = document.createElement('div'); d.popover = 'manual'
    d.style.cssText = `position:absolute;inset:0 auto auto 0;margin:0;padding:0;border:0;width:0;height:0;overflow:visible;background:none;pointer-events:none;${css}`
    for (const { r, css: c, t } of list) {
      const e = document.createElement('div'); e.textContent = t ?? ''
      e.style.cssText = `all:initial;box-sizing:border-box;position:absolute;left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;${c}`
      d.append(e)
    }
    document.documentElement.append(d); d.showPopover()
  }
}

// Đổi mark "text" trên ảnh có sẵn thành "box" nhờ đọc chữ trong ảnh.
function readText(file, m) {
  if (!m.text) return m
  const found = JSON.parse(execFileSync('swift', [join(HERE, 'ocr.swift'), file, m.text], { encoding: 'utf8' }))
  const r = found[pickOne(found.length, m.nth, `chữ «${m.text}»`, 'trong ảnh, thử "box"')]
  const { text, ...rest } = m
  return { gap: m.style ? 0 : 3, ...rest, box: [r.x, r.y, r.w, r.h] }
}

export async function shoot(cfg, base = process.cwd()) {
  validate(cfg)
  const path = (p) => resolve(base, p)
  const color = cfg.color ?? '#f5b400', fill = cfg.fill ?? '#fdf0c4', wait = cfg.wait ?? 400
  let { marks } = cfg, scale = cfg.scale ?? 2, crop = cfg.crop ?? (cfg.image ? 'full' : 'marks')
  if (cfg.image) {
    if (!existsSync(path(cfg.image))) die(`không có ảnh ${path(cfg.image)}`)
    if (path(cfg.out) === path(cfg.image)) die('"out" trùng ảnh gốc, đặt tên khác để khỏi mất ảnh gốc')
    marks = marks.map((m) => readText(path(cfg.image), m))
  }
  const b = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-first-run', '--hide-scrollbars'] })
  try {
    const p = await b.newPage()
    let size
    if (cfg.image) {
      const type = extname(cfg.image).slice(1).toLowerCase().replace('jpg', 'jpeg')
      await p.setContent(`<!doctype html><body style="margin:0"><img style="display:block" src="data:image/${type};base64,${readFileSync(path(cfg.image)).toString('base64')}">`)
      const [w, h] = await p.$eval('img', async (i) => { await i.decode(); return [i.naturalWidth, i.naturalHeight] })
      scale = cfg.scale ?? imageScale(w)
      size = { W: w / scale, H: h / scale }
      await p.setViewport({ width: Math.ceil(size.W), height: Math.ceil(size.H), deviceScaleFactor: scale })
      await p.$eval('img', (i, w) => { i.style.width = w + 'px' }, size.W)
      marks = marks.map((m) => ({ ...m, box: toPoints(m.box, scale) }))
      if (Array.isArray(crop)) crop = toPoints(crop, scale)
    } else {
      await p.setViewport({ width: cfg.width ?? 1440, height: cfg.height ?? 900, deviceScaleFactor: scale })
      const url = /^(https?|file):/.test(cfg.url) ? cfg.url : pathToFileURL(path(cfg.url)).href
      const res = await p.goto(url, { waitUntil: 'networkidle2', timeout: 60000 })
      if (res && !res.ok() && !url.startsWith('file:')) die(`${url} trả về ${res.status()}`)
      if (new URL(p.url()).pathname !== new URL(url).pathname) console.warn(`CHÚ Ý: trang đã chuyển sang ${p.url()}, có thể cần đăng nhập`)
      await p.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' + (cfg.hide?.length ? `${cfg.hide.join(',')}{display:none!important}` : '') + (cfg.css ?? '') })
      for (const c of [].concat(cfg.click ?? [])) {
        const el = await p.waitForSelector(c.startsWith('text=') ? `::-p-text(${c.slice(5)})` : c, { visible: true, timeout: 8000 }).catch(() => die(`không thấy chỗ cần bấm «${c}»`))
        await el.click(); await sleep(wait)
      }
      // Bỏ hover và viền focus còn lại sau khi bấm.
      await p.mouse.move(0, 0)
      await p.evaluate(async () => { document.activeElement?.blur?.(); await document.fonts.ready })
      await sleep(wait)
    }

    const cropSel = typeof crop === 'string' && !['full', 'marks'].includes(crop) ? crop : null
    const { texts, counts } = await p.evaluate(probe, [...marks.map((m) => m.sel ?? null), cropSel])
    marks = marks.map((m, i) => {
      if (m.sel) return { ...m, at: pickOne(counts[i], m.nth, `«${m.sel}»`) }
      if (!m.text) return m
      const hits = findText(texts, m.text)
      return { ...m, at: hits[pickOne(hits.length, m.nth, `chữ «${m.text}»`)] }
    })
    const cropAt = cropSel ? pickOne(counts[marks.length], undefined, `vùng cắt «${cropSel}»`) : null
    const { items, crop: cropRect, ...page } = await p.evaluate(measure, { marks, cropAt })
    const { W, H } = size ?? page
    const tints = [], tops = [], fills = [], rings = []
    items.forEach(({ rects, radius }, i) => {
      const m = marks[i]
      for (const r of rects) {
        const line = { x: r.x - 2, y: r.y, w: r.w + 4, h: r.h }
        if (m.style === 'text') tints.push({ r: line, css: `background:${fill};border-radius:2px` })
        // Che bằng ô đặc: làm mờ vẫn có thể đoán ngược ra số điện thoại.
        else if (m.style === 'mask') tops.push({ r: line, css: 'background:#d5dbe3;border-radius:3px' })
        else {
          const g = RING + (m.gap ?? 0), box = grow(r, g)
          // Có phần tử thật thì đổi nền của nó, vì phủ multiply lên nút nền xám ra màu xỉn.
          if (m.fill) m.box ? tints.push({ r, css: `background:${fill};border-radius:${radius}px` }) : fills.push(i)
          tops.push({ r: box, css: `border:${RING}px solid ${color};border-radius:${radius + g}px` })
          rings.push({ box, no: m.no, corner: m.corner })
        }
      }
    })
    const badges = placeBadges(rings, W)
    badges.forEach((r, i) => r && tops.push({ r, t: String(rings[i].no), css: `background:${color};border-radius:50%;color:#17202e;font:700 16px/${BADGE}px "Lexend Deca","Be Vietnam Pro",system-ui,sans-serif;text-align:center` }))
    await p.evaluate(paint, { tints, tops, fills, fill })

    const shown = badges.filter(Boolean)
    const c = crop === 'full' ? { x: 0, y: 0, w: W, h: H }
      : Array.isArray(crop) ? cropAround([{ x: crop[0], y: crop[1], w: crop[2], h: crop[3] }], 0, W, H)
      : cropAround([...(cropRect ? [cropRect] : [...items.flatMap((i) => i.rects), ...rings.map((r) => r.box)]), ...shown], cfg.pad ?? 24, W, H)
    const out = path(cfg.out)
    mkdirSync(dirname(out), { recursive: true })
    await p.screenshot({ path: out, clip: { x: c.x, y: c.y, width: c.w, height: c.h }, captureBeyondViewport: true })
    const png = readFileSync(out)
    return { out, width: png.readUInt32BE(16), height: png.readUInt32BE(20) }
  } finally { await b.close() }
}

// So tên file, vì skill hay được gọi qua symlink trong ~/.claude/skills.
if (basename(process.argv[1] ?? '') === 'chup.mjs') {
  const f = process.argv[2]
  if (!f) { console.error('Cách chạy: node chup.mjs <cấu-hình.json>'); process.exit(1) }
  try {
    for (const c of [].concat(JSON.parse(readFileSync(f, 'utf8')))) { const r = await shoot(c, dirname(resolve(f))); console.log(`${r.out} ${r.width}×${r.height}`) }
  } catch (e) { console.error('LỖI: ' + e.message.split('\n')[0]); process.exit(1) }
}
