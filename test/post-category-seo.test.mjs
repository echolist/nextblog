import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = path => fs.readFileSync(path, 'utf8');
const seoFields = ['metaDescription', 'keywords', 'canonicalUrl', 'ogTitle', 'ogDescription', 'ogImage'];

test('new post form loads categories and submits categoryId', () => {
  const form = read('app/dashboard/posts/new/page.tsx');
  assert.match(form, /fetch\(['"]\/api\/categories['"]\)/, 'new post form must load categories from /api/categories');
  assert.match(form, /name=["']categoryId["']/, 'new post form must render a categoryId selector');
  assert.match(form, /categoryId:\s*f\.get\(['"]categoryId['"]\)/, 'new post form must submit categoryId');
});

test('new post form submits every SEO field', () => {
  const form = read('app/dashboard/posts/new/page.tsx');
  for (const field of seoFields) {
    assert.match(form, new RegExp(`${field}:\\s*f\\.get\\(['"]${field}['"]\\)`), `new post must submit ${field}`);
  }
});

test('edit post form loads categories and submits categoryId', () => {
  const form = read('app/dashboard/posts/[id]/page.tsx');
  assert.match(form, /fetch\(['"]\/api\/categories['"]\)/, 'edit post form must load categories from /api/categories');
  assert.match(form, /name=["']categoryId["']/, 'edit post form must render a categoryId selector');
  assert.match(form, /categoryId:\s*f\.get\(['"]categoryId['"]\)/, 'edit post form must submit categoryId');
});

test('edit post form renders the shared SEO fields and submits every SEO field', () => {
  const form = read('app/dashboard/posts/[id]/page.tsx');
  assert.match(form, /<SeoFields\s*\/>/, 'edit post must render the same SeoFields component as create');
  for (const field of seoFields) {
    assert.match(form, new RegExp(`${field}:\\s*f\\.get\\(['"]${field}['"]\\)`), `edit post must submit ${field}`);
  }
});

for (const [label, path] of [['POST', 'app/api/posts/route.ts'], ['PUT', 'app/api/posts/[id]/route.ts']]) {
  test(`${label} post API persists categoryId and every SEO field`, () => {
    const api = read(path);
    assert.match(api, /categoryId:\s*cleanText\(b\.categoryId\)\s*\|\|\s*null/, `${label} must persist categoryId`);
    for (const field of seoFields) {
      assert.match(api, new RegExp(`${field}:\\s*cleanText\\(b\\.${field},\\s*\\d+\\)\\s*\\|\\|\\s*null`), `${label} must persist ${field}`);
    }
  });
}
