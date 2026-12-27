import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';

// lib/content.ts is TypeScript but dependency-free: transpile and import it so the real
// helper is exercised instead of a copy.
const source = fs.readFileSync('lib/content.ts', 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } });
const mod = { exports: {} };
new Function('exports', 'module', 'require', outputText)(mod.exports, mod, () => ({}));
const { dates } = mod.exports;

const day = (iso) => new Date(iso);
const same = (a, b) => Math.abs(a.getTime() - b.getTime()) < 1000;

test('editing a published post keeps its original publishedAt when no date is submitted', () => {
  const original = day('2024-03-05T08:15:00.000Z');
  const out = dates('PUBLISHED', null, original, '');
  assert.ok(same(out.publishedAt, original), 'publishedAt must not be reset to now on edit');
  assert.equal(out.scheduledAt, null);
});

test('an explicitly submitted publishedAt overrides the stored one', () => {
  const original = day('2024-03-05T08:15:00.000Z');
  const submitted = '2023-12-24T10:00:00.000Z'; // what the form sends: local time converted to an ISO instant
  const out = dates('PUBLISHED', null, original, submitted);
  assert.ok(same(out.publishedAt, new Date(submitted)));
  assert.notEqual(out.publishedAt.getTime(), original.getTime());
});

test('publishing a draft without a date stamps now', () => {
  const before = Date.now();
  const out = dates('PUBLISHED', null, null, '');
  assert.ok(out.publishedAt instanceof Date);
  assert.ok(out.publishedAt.getTime() >= before - 1000);
});

test('non published statuses clear publishedAt and keep scheduledAt only when scheduled', () => {
  const future = new Date(Date.now() + 86400000).toISOString();
  const draft = dates('DRAFT', future, day('2024-01-01T00:00:00.000Z'), '');
  assert.equal(draft.publishedAt, null);
  assert.equal(draft.scheduledAt, null);
  const scheduled = dates('SCHEDULED', future, null, '');
  assert.equal(scheduled.publishedAt, null);
  assert.ok(scheduled.scheduledAt instanceof Date);
});

test('scheduled status without a future date is rejected', () => {
  assert.throws(() => dates('SCHEDULED', null, null, ''));
  assert.throws(() => dates('SCHEDULED', '2000-01-01T00:00', null, ''));
});

test('edit post form renders and submits the publishedAt field', () => {
  const form = fs.readFileSync('app/dashboard/posts/[id]/page.tsx', 'utf8');
  assert.match(form, /name="publishedAt"[^>]*type="datetime-local"|type="datetime-local"[^>]*name="publishedAt"/, 'edit form must render a publishedAt datetime-local input');
  assert.match(form, /publishedAt:\s*(?:iso\()?\s*f\.get\('publishedAt'\)/, 'edit form must submit publishedAt');
  assert.match(form, /toLocalInput/, 'datetime-local inputs need local-time formatting, not raw ISO strings');
});

test('PUT post API forwards the stored and submitted publishedAt to the date helper', () => {
  const api = fs.readFileSync('app/api/posts/[id]/route.ts', 'utf8');
  assert.match(api, /dates\(status,b\.scheduledAt,a\.p!\.publishedAt,b\.publishedAt\)/);
});
