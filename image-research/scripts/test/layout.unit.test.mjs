// Biên dịch layout.swift cùng layout.unit.swift rồi báo từng dòng kết quả thành một test.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const file = (path) => fileURLToPath(new URL(path, import.meta.url));

const skip = spawnSync('swiftc', ['--version']).status === 0 ? false : 'needs swiftc (macOS, Xcode Command Line Tools)';

test('layout.swift', { skip }, async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'montage-unit-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const binary = join(dir, 'layout-tests');
  execFileSync('swiftc', [file('../layout.swift'), file('./layout.unit.swift'), '-o', binary]);
  const lines = execFileSync(binary, { encoding: 'utf8' }).trim().split('\n');
  assert.ok(lines.length > 1, 'the Swift tests printed no results');
  for (const line of lines) {
    await t.test(line.replace(/^(not )?ok /, ''), () => assert.match(line, /^ok /));
  }
});
