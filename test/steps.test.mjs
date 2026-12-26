import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { PARTS, LESSONS } from '../lessons.js';
const at = (p) => new URL(`../steps/${p}`, import.meta.url);
const read = (l) => readFileSync(at(l.file), 'utf8').replaceAll('\r\n', '\n');

test('every step has its code file, and no file is left over', () => {
  assert.deepEqual(readdirSync(at('.')).filter((f) => /^\d/.test(f)).sort(), LESSONS.map((l) => l.file));
  assert.equal(PARTS.reduce((n, p) => n + p[1], 0), LESSONS.length);
});
test('every explanation points at lines that are there', () => {
  for (const l of LESSONS) for (const [start, count, title] of l.notes) {
    const lines = read(l).trimEnd().split('\n'), k = lines.findIndex((x) => x.startsWith(start));
    assert.ok(k >= 0, `${l.file}: ${title}`);
    assert.ok(count > 0 && k + count <= lines.length && lines[k + count - 1].trim(), `${l.file}: ${title} ends on an empty line`);
  }
});
test('every ready-made change finds its place, and can be undone', () => {
  for (const l of LESSONS) for (const [name, find, put] of l.changes) {
    const code = read(l), next = code.replaceAll(find, put);
    assert.ok(code.includes(find), `${l.file}: ${name}`);
    assert.ok(!next.includes(find) && !code.includes(put), `${l.file}: ${name} can't be undone`);
    assert.equal(next.replaceAll(put, find), code);
  }
});
