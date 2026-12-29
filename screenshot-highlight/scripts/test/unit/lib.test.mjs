import test from 'node:test'
import assert from 'node:assert/strict'
import { validate, imageScale, toPoints, grow, placeBadges, cropAround, BADGE } from '../../lib.mjs'

const ok = { url: 'a.html', out: 'o.png', marks: [{ sel: '#a' }] }
test('HP: validate nhận cấu hình tối thiểu', () => assert.doesNotThrow(() => validate(ok)))
for (const [name, patch, re] of [
  ['thiếu out', { out: undefined }, /"out"/],
  ['out không phải png', { out: 'o.jpg' }, /\.png/],
  ['không có url lẫn image', { url: undefined }, /đúng một/],
  ['có cả url lẫn image', { image: 'a.png' }, /đúng một/],
  ['ảnh sai định dạng', { url: undefined, image: 'a.gif', marks: [{ box: [0, 0, 1, 1] }] }, /png, jpg/],
  ['marks rỗng', { marks: [] }, /marks/],
  ['mark không có đích', { marks: [{ no: 1 }] }, /đúng một trong/],
  ['mark có hai đích', { marks: [{ sel: '#a', text: 'b' }] }, /đúng một trong/],
  ['box rộng 0', { marks: [{ box: [0, 0, 0, 5] }] }, /"box"/],
  ['box thiếu số', { marks: [{ box: [0, 0, 5] }] }, /"box"/],
  ['style lạ', { marks: [{ sel: '#a', style: 'blur' }] }, /blur/],
  ['corner lạ', { marks: [{ sel: '#a', corner: 'top' }] }, /corner/],
  ['selector trên ảnh có sẵn', { url: undefined, image: 'a.png' }, /selector/],
  ['crop sai', { crop: [0, 0, 5, 0] }, /"crop"/],
  ['crop selector trên ảnh có sẵn', { url: undefined, image: 'a.png', marks: [{ text: 'a' }], crop: '#a' }, /"crop"/],
]) test(`NG: validate, ${name}`, () => assert.throws(() => validate({ ...ok, ...patch }), re))

test('EC: imageScale đổi ở mốc 1600', () => assert.deepEqual([1600, 1601].map(imageScale), [1, 2]))
test('HP: toPoints chia theo tỉ lệ', () => assert.deepEqual(toPoints([10, 20, 30, 40], 2), [5, 10, 15, 20]))
test('HP: grow nới đều bốn phía', () => assert.deepEqual(grow({ x: 10, y: 10, w: 5, h: 5 }, 3), { x: 7, y: 7, w: 11, h: 11 }))

const box = (x, y, w, h) => ({ x, y, w, h })
const mid = (p) => [p.x + BADGE / 2, p.y + BADGE / 2]
test('HP: số nằm góc trên phải', () => assert.deepEqual(mid(placeBadges([{ box: box(100, 100, 200, 100), no: 1 }], 800)[0]), [298.5, 101.5]))
test('EC: góc phải vướng khung khác thì sang trái', () => {
  const [, p] = placeBadges([{ box: box(260, 60, 45, 45) }, { box: box(100, 100, 205, 100), no: 3 }], 800)
  assert.equal(mid(p)[0], 101.5)
})
test('EC: sát mép phải thì sang trái', () => assert.ok(mid(placeBadges([{ box: box(600, 100, 200, 100), no: 1 }], 800)[0])[0] < 650))
test('EC: nằm trọn trong khung lớn thì vẫn ở góc phải', () => assert.ok(mid(placeBadges([{ box: box(0, 0, 700, 700) }, { box: box(100, 100, 200, 100), no: 2 }], 800)[1])[0] > 250))
test('EC: hai số không đè nhau', () => {
  const [a, b] = placeBadges([{ box: box(100, 100, 200, 100), no: 1 }, { box: box(100, 100, 200, 100), no: 2 }], 800)
  assert.notDeepEqual(a, b)
})
test('EC: khung một dòng chữ thì số nằm ngoài', () => assert.ok(mid(placeBadges([{ box: box(100, 100, 200, 39), no: 1 }], 800)[0])[0] > 300))
test('EC: mọi góc đều vướng thì về góc trên phải', () => assert.ok(mid(placeBadges([{ box: box(0, 0, 100, 100), no: 1 }], 100)[0])[0] > 90))
test('EC: corner chỉ định được giữ nguyên', () => assert.ok(mid(placeBadges([{ box: box(100, 100, 200, 100), no: 1, corner: 'bl' }], 800)[0])[1] > 190))
test('EC: không có số thì trả null, số 0 vẫn vẽ', () => {
  const [a, b] = placeBadges([{ box: box(100, 100, 50, 50) }, { box: box(300, 100, 50, 50), no: 0 }], 800)
  assert.equal(a, null); assert.ok(b)
})

test('HP: cropAround ôm các ô và thêm lề', () => assert.deepEqual(cropAround([box(100, 100, 50, 50), box(200, 120, 50, 50)], 10, 800, 600), box(90, 90, 170, 90)))
test('EC: cropAround không vượt mép trang', () => assert.deepEqual(cropAround([box(5, 5, 790, 590)], 24, 800, 600), box(0, 0, 800, 600)))
test('NG: cropAround ngoài trang', () => assert.throws(() => cropAround([box(900, 10, 50, 50)], 0, 800, 600), /ngoài màn/))
