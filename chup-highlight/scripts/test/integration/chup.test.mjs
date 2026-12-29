// Chạy Chrome thật. Kiểm màu điểm ảnh trong kết quả, không chỉ kiểm có file.
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, rmSync, readFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { inflateSync } from 'node:zlib'
import { shoot } from '../../chup.mjs'

const dir = mkdtempSync(join(tmpdir(), 'chup-'))
test.after(() => rmSync(dir, { recursive: true, force: true }))
writeFileSync(join(dir, 'a.html'), `<!doctype html><meta charset="utf-8"><body style="margin:0;height:1600px;background:#fff;font:16px sans-serif">
<button id="mo" style="position:absolute;left:100px;top:100px;width:120px;height:50px;border:0;background:#ddd" onclick="d.showModal()">Mở</button>
<p style="margin:0;padding-top:250px">Trùng</p><p>Trùng</p><p id="sdt">0900 000 101</p><p>Lặp đây, Lặp kia</p>
<dialog id="d" style="border:0"><button id="luu">Lưu hồ sơ</button></dialog>
<div id="cuoi" style="position:absolute;top:1400px;left:50px;width:200px;height:60px">Cuối</div>`)
const base = { url: 'a.html', width: 800, height: 600, scale: 1, wait: 50, out: 'o.png' }
const run = (c) => shoot({ ...base, ...c }, dir)

// Đọc PNG 8 bit RGB/RGBA không interlace (Chrome luôn xuất dạng này).
function pixels(file) {
  const b = readFileSync(file), W = b.readUInt32BE(16), H = b.readUInt32BE(20), n = b[25] === 6 ? 4 : 3, idat = []
  for (let i = 8; i < b.length;) { const len = b.readUInt32BE(i); if (b.toString('latin1', i + 4, i + 8) === 'IDAT') idat.push(b.subarray(i + 8, i + 8 + len)); i += len + 12 }
  const raw = inflateSync(Buffer.concat(idat)), row = W * n, px = Buffer.alloc(row * H)
  for (let y = 0; y < H; y++) for (let x = 0; x < row; x++) {
    const f = raw[y * (row + 1)], a = x >= n ? px[y * row + x - n] : 0, u = y ? px[(y - 1) * row + x] : 0, c = x >= n && y ? px[(y - 1) * row + x - n] : 0
    const p = a + u - c, pa = Math.abs(p - a), pb = Math.abs(p - u), pc = Math.abs(p - c)
    px[y * row + x] = raw[y * (row + 1) + 1 + x] + [0, a, u, (a + u) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? u : c][f]
  }
  return { W, H, at: (x, y) => '#' + px.subarray((y * W + x) * n, (y * W + x) * n + 3).toString('hex'), has: (hex) => { for (let i = 0; i < px.length; i += n) if (px.subarray(i, i + 3).toString('hex') === hex.slice(1)) return true; return false } }
}
const GOLD = '#f5b400', FILL = '#fdf0c4', MASK = '#d5dbe3'

test('HP: khung vàng, số và nền nút đúng chỗ', async () => {
  const p = pixels((await run({ marks: [{ sel: '#mo', no: 1, fill: true }], crop: 'full' })).out)
  assert.equal(p.at(98, 125), GOLD) // cạnh trái khung
  assert.equal(p.at(95, 125), '#ffffff')
  assert.equal(p.at(110, 110), FILL)
  assert.equal(p.at(222, 90), GOLD) // vòng tròn số
})
test('HP: chụp cận chỉ lấy vùng quanh chỗ khoanh', async () => {
  const r = await run({ marks: [{ sel: '#mo' }], pad: 10 })
  assert.deepEqual([r.width, r.height], [146, 76])
})
test('HP: ảnh có sẵn giữ nguyên kích thước, khung và ô che đúng toạ độ', async () => {
  await run({ marks: [{ box: [700, 500, 10, 10] }], crop: 'full', out: 'goc.png' })
  const p = pixels((await run({ url: undefined, image: 'goc.png', scale: 1, marks: [{ box: [300, 300, 100, 60] }, { box: [10, 10, 50, 20], style: 'mask' }] })).out)
  assert.deepEqual([p.W, p.H], [800, 1600])
  assert.equal(p.at(298, 330), GOLD)
  assert.equal(p.at(30, 20), MASK)
})
test('HP: gọi bằng dòng lệnh với nhiều ảnh', () => {
  writeFileSync(join(dir, 'c.json'), JSON.stringify([{ ...base, marks: [{ sel: '#mo' }], out: 'con/1.png' }, { ...base, marks: [{ sel: '#sdt' }], out: 'con/2.png' }]))
  const r = spawnSync('node', [join(dirname(fileURLToPath(import.meta.url)), '../../chup.mjs'), join(dir, 'c.json')], { encoding: 'utf8' })
  assert.equal(r.status, 0, r.stderr)
  assert.ok(existsSync(join(dir, 'con/1.png')) && existsSync(join(dir, 'con/2.png')))
})

test('EC: khung nổi trên dialog mở bằng showModal', async () => {
  const p = pixels((await run({ click: ['#mo'], marks: [{ text: 'Lưu hồ sơ' }] })).out)
  assert.ok(p.has(GOLD))
})
test('EC: bấm theo chữ', async () => assert.ok((await run({ click: ['text=Mở'], marks: [{ sel: '#luu' }] })).width < 300))
test('EC: phần tử nằm dưới màn đầu vẫn chụp đủ', async () => {
  const r = await run({ marks: [{ sel: '#cuoi' }], pad: 10 })
  assert.deepEqual([r.width, r.height], [226, 86])
  assert.ok(pixels(r.out).has(GOLD))
})
test('EC: tô chữ và che chữ', async () => {
  assert.ok(pixels((await run({ marks: [{ text: '0900', style: 'text' }] })).out).has(FILL))
  const p = pixels((await run({ marks: [{ sel: '#sdt', style: 'mask' }], pad: 0 })).out)
  assert.equal(p.at(p.W >> 1, p.H >> 1), MASK)
})
test('EC: đọc chữ trong ảnh có sẵn', { skip: process.platform !== 'darwin' }, async () => {
  await run({ marks: [{ box: [700, 500, 10, 10] }], scale: 2, crop: 'full', out: 'chu.png' })
  const r = await run({ url: undefined, image: 'chu.png', scale: undefined, marks: [{ text: '0900 000 101', no: 1 }], crop: 'marks' })
  assert.ok(r.width < 500 && r.height < 200 && pixels(r.out).has(GOLD))
  await assert.rejects(run({ url: undefined, image: 'chu.png', marks: [{ text: 'Lặp', style: 'mask' }] }), /có 2 chỗ/)
})
for (const [name, c, re] of [
  ['chữ khớp nhiều chỗ thì báo, không đoán', { marks: [{ text: 'Trùng' }] }, /khớp 2 chỗ/],
  ['chữ lặp trong cùng một đoạn cũng được đếm', { marks: [{ text: 'Lặp', style: 'mask' }] }, /khớp 2 chỗ/],
  ['out trùng ảnh gốc', { url: undefined, image: 'o.png', marks: [{ box: [0, 0, 5, 5] }] }, /trùng ảnh gốc/],
  ['nth vượt số chỗ khớp', { marks: [{ text: 'Trùng', nth: 3 }] }, /thứ 3/],
  ['phần tử đang ẩn', { marks: [{ sel: '#luu' }] }, /không thấy/],
  ['không có file ảnh', { url: undefined, image: 'x.png', marks: [{ box: [0, 0, 5, 5] }] }, /không có ảnh/],
]) test(`NG: ${name}`, () => assert.rejects(run(c), re))
