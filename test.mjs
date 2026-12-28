import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./skill-check.mjs', import.meta.url));
function run(...args) {
  return spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
}

test('compares two synthetic skill versions without printing contents', t => {
  const root = mkdtempSync(join(tmpdir(), 'skill-check-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const a = join(root, 'before');
  const b = join(root, 'after');
  for (const dir of [a,b]) {
    mkdirSync(join(dir, 'scripts'), { recursive: true });
    writeFileSync(join(dir, 'scripts', 'helper'), Buffer.from([0,255]));
    writeFileSync(join(dir, 'SKILL.md'), 'Original');
  }
  assert.equal(run(a,b).status, 0);
  writeFileSync(join(a, 'LOCAL-NOTES.md'), 'private notes');
  writeFileSync(join(b, 'SKILL.md'), 'new instructions');
  writeFileSync(join(b, 'scripts', 'check.js'), 'throw Error()');
  const result = run(a,b);
  assert.equal(result.status, 1);
  assert.deepEqual(result.stdout.trim().split(/\r?\n/), [
    'REMOVED "LOCAL-NOTES.md"', 'CHANGED "SKILL.md"', 'ADDED "scripts/check.js"'
  ]);
  assert.equal(run(a, join(root,'missing')).status, 2);
});
