import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { LESSONS } from '../lessons.js';

const at = (p) => new URL(`../steps/${p}`, import.meta.url);
const read = (l) => readFileSync(at(`${l.file}.js`), 'utf8').replaceAll('\r\n', '\n');
const fresh = JSON.parse(readFileSync(at('new-lines.json')));

test('every step has its code file, and no file is left over', () => {
  assert.deepEqual(readdirSync(at('.')).filter((f) => f.endsWith('.js')).sort(), LESSONS.map((l) => `${l.file}.js`).sort());
});
test('lines marked as new are not in the step before', () => {
  LESSONS.forEach((lesson, i) => {
    if (!i) return;
    const before = new Set(read(LESSONS[i - 1]).split('\n')), lines = read(lesson).split('\n');
    const marked = fresh[`${lesson.file}.js`];
    assert.ok(marked.length > 0, lesson.file);
    for (const n of marked) if (/[a-z]/.test(lines[n])) assert.ok(!before.has(lines[n]), `${lesson.file} line ${n + 1}`);
  });
});
test('code named in "Now change something" is really there', () => {
  // Only pieces that are to be found, not pieces that are to be added.
  for (const lesson of LESSONS) for (const t of lesson.tries) {
    const from = t.match(/(?:from|change|changing its|make its) <code>([^<]+(?:&lt;[^<]*)?)<\/code>/)?.[1].replaceAll('&lt;', '<');
    if (from) assert.ok(read(lesson).includes(from), `${lesson.file}: ${from}`);
  }
});
test('every step has three things to try', () => assert.ok(LESSONS.every((l) => l.tries.length === 3 && l.text && l.done)));
