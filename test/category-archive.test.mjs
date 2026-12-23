import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = path => fs.readFileSync(path, 'utf8');

test('category archive is a dynamic public route with published-only pagination and 404 handling', () => {
  const page = read('app/category/[slug]/page.tsx');
  assert.match(page, /notFound\(\)/);
  assert.match(page, /prisma\.category\.findUnique/);
  assert.match(page, /status:\s*'PUBLISHED'/);
  assert.match(page, /categoryId:\s*category\.id/);
  assert.match(page, /skip:\s*\(page\s*-\s*1\)\s*\*\s*take/);
  assert.match(page, /generateMetadata/);
});

test('public post cards and detail expose category archive links', () => {
  const home = read('app/page.tsx');
  const post = read('app/[slug]/page.tsx');
  for (const source of [home, post]) assert.match(source, /\/category\/\$\{[^}]*category\.slug/);
});

test('menu accepts category archive URLs as local URLs', () => {
  const api = read('app/api/menu/route.ts');
  const dashboard = read('app/dashboard/menu/page.tsx');
  assert.match(api, /url\.startsWith\('\/'\)/);
  assert.match(dashboard, /\/category\/\[slug\]/);
});
