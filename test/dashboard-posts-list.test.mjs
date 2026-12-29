import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';

// Minimal TS loader: transpile a dependency-free lib file and return its exports.
// deps maps './name' to the exports object handed to the transpiled require().
function loadTs(path, deps = {}) {
  const out = ts.transpileModule(fs.readFileSync(path, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const mod = { exports: {} };
  const req = (id) => {
    if (id in deps) return deps[id];
    throw new Error('unexpected require: ' + id);
  };
  new Function('exports', 'module', 'require', out)(mod.exports, mod, req);
  return mod.exports;
}

const content = loadTs('lib/content.ts');
const { parsePostListParams, buildPostWhere, pageList, listHref } = loadTs('lib/post-filters.ts', { './content': content });
const read = (p) => fs.readFileSync(p, 'utf8');

test('parsePostListParams applies defaults and whitelists values', () => {
  assert.deepEqual(parsePostListParams({}, 'ADMIN'), { q: '', status: '', category: '', author: '', per: 10, page: 1, active: false });
  assert.equal(parsePostListParams({ per: '999' }, 'ADMIN').per, 10);
  assert.equal(parsePostListParams({ per: '50' }, 'ADMIN').per, 50);
  assert.equal(parsePostListParams({ status: 'bogus' }, 'ADMIN').status, '');
  assert.equal(parsePostListParams({ status: 'published' }, 'ADMIN').status, 'PUBLISHED');
  assert.equal(parsePostListParams({ page: '-3' }, 'ADMIN').page, 1);
  assert.equal(parsePostListParams({ page: 'abc' }, 'ADMIN').page, 1);
  const trimmed = parsePostListParams({ q: `  ${'x'.repeat(150)}  ` }, 'ADMIN');
  assert.equal(trimmed.q.length, 100);
  assert.equal(trimmed.active, true);
});

test('parsePostListParams drops author filter for AUTHOR role', () => {
  assert.equal(parsePostListParams({ author: 'u2' }, 'AUTHOR').author, '');
  assert.equal(parsePostListParams({ author: 'u2' }, 'EDITOR').author, 'u2');
});

test('buildPostWhere never lets author override bypass AUTHOR ownership', () => {
  const authorWhere = buildPostWhere({ id: 'u1', role: 'AUTHOR' }, { q: 'hello', status: 'DRAFT', category: 'c1', author: 'u2' });
  assert.equal(authorWhere.authorId, 'u1');
  assert.equal(authorWhere.status, 'DRAFT');
  assert.equal(authorWhere.categoryId, 'c1');
  assert.deepEqual(authorWhere.OR, [
    { title: { contains: 'hello', mode: 'insensitive' } },
    { slug: { contains: 'hello', mode: 'insensitive' } },
  ]);
  const adminWhere = buildPostWhere({ id: 'admin', role: 'ADMIN' }, { q: '', status: '', category: '', author: 'u2' });
  assert.deepEqual(adminWhere, { authorId: 'u2' });
});

test('pageList collapses middle pages with ellipsis without duplicates', () => {
  assert.deepEqual(pageList(1, 5), [1, 2, 3, 4, 5]);
  const mid = pageList(10, 20);
  assert.equal(new Set(mid.filter(x => x !== '…')).size, mid.filter(x => x !== '…').length);
  assert.equal(mid[0], 1);
  assert.equal(mid[mid.length - 1], 20);
  assert.ok(mid.includes('…'));
});

test('listHref keeps filters and drops empty/default params', () => {
  assert.equal(listHref({ q: '', status: '', category: '', author: '', per: '10', page: '1' }), '/dashboard');
  const href = listHref({ q: 'a b', status: 'PUBLISHED', category: 'c1', author: '', per: '20', page: '3' }, { page: 2 });
  const url = new URL(href, 'http://localhost');
  assert.equal(url.searchParams.get('q'), 'a b');
  assert.equal(url.searchParams.get('status'), 'published');
  assert.equal(url.searchParams.get('per'), '20');
  assert.equal(url.searchParams.get('page'), '2');
});

test('dashboard page renders server-side table, filters, and pagination', () => {
  const page = read('app/dashboard/page.tsx');
  assert.match(page, /searchParams/);
  assert.match(page, /parsePostListParams/);
  assert.match(page, /buildPostWhere/);
  assert.match(page, /prisma\.post\.count/);
  assert.match(page, /admin-table/);
  assert.match(page, /PostFilters/);
  assert.match(page, /DeletePostButton/);
  assert.match(page, /admin-pagination/);
});

test('new dashboard i18n keys exist in both en and id with parity', () => {
  const { en, id } = loadTs('lib/i18n.ts');
  for (const key of Object.keys(en)) assert.ok(key in id, `id missing ${key}`);
  for (const key of ['filter', 'resetFilters', 'allStatuses', 'allCategories', 'allAuthors', 'author', 'date', 'actions', 'perPage', 'showingPosts', 'deletePostConfirm', 'view']) {
    assert.ok(en[key] && id[key], `missing key ${key}`);
  }
});
