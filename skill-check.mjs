// Compare two skill folders locally. Requires Node.js 20+.
// Usage: node skill-check.mjs ./before ./after
// Exit codes: 0 identical, 1 differences, 2 invalid input or read failure.
import { lstatSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function scan(root) {
  const files = new Map();
  function visit(dir, prefix) {
    if (!lstatSync(dir).isDirectory()) throw Error('Expected a real directory: ' + dir);
    for (const name of readdirSync(dir)) {
      if (name === '.git') continue;
      const full = join(dir, name);
      const key = prefix + name;
      const stat = lstatSync(full);
      if (stat.isDirectory()) visit(full, key + '/');
      else if (stat.isFile()) files.set(key, full);
      else throw Error('Unsupported link or special file: ' + key);
    }
  }
  visit(root, '');
  return files;
}

try {
  if (process.argv.length !== 4) throw Error('Usage: node skill-check.mjs BEFORE AFTER');
  const before = scan(process.argv[2]);
  const after = scan(process.argv[3]);
  const paths = new Set([...before.keys(), ...after.keys()]);
  let changes = 0;
  for (const path of [...paths].sort()) {
    let status;
    if (!after.has(path)) status = 'REMOVED';
    else if (!before.has(path)) status = 'ADDED';
    else if (!readFileSync(before.get(path)).equals(readFileSync(after.get(path)))) status = 'CHANGED';
    else continue;
    console.log(status, JSON.stringify(path));
    changes++;
  }
  if (!changes) console.log('No file changes.');
  process.exitCode = changes ? 1 : 0;
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
