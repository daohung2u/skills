// Các lỗi shoot() báo trước khi mở Chrome.
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { shoot } from '../../chup.mjs'

const dir = mkdtempSync(join(tmpdir(), 'chup-'))
test.after(() => rmSync(dir, { recursive: true, force: true }))
const marks = [{ box: [0, 0, 5, 5] }]

test('NG: không có file ảnh', () => assert.rejects(shoot({ image: 'x.png', out: 'o.png', marks }, dir), /không có ảnh/))
test('NG: out trùng ảnh gốc thì báo, ảnh gốc còn nguyên', async () => {
  writeFileSync(join(dir, 'goc.png'), 'goc')
  await assert.rejects(shoot({ image: 'goc.png', out: './goc.png', marks }, dir), /trùng ảnh gốc/)
  assert.equal(readFileSync(join(dir, 'goc.png'), 'utf8'), 'goc')
})
