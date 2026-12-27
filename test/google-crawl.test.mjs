import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { resolveBaseUrl, originFromHeaders } from '../lib/sitemap-data.ts';

const read = path => fs.readFileSync(path, 'utf8');

test('Google verification HTML file exists with exact GSC content', () => {
  const path = 'public/google87cd4bedcbc8b7fc.html';
  assert.ok(fs.existsSync(path), path);
  assert.equal(read(path), 'google-site-verification: google87cd4bedcbc8b7fc.html');
});

test('sitemap, robots and sitemap.json routes share lib/sitemap-data', () => {
  for (const path of ['app/sitemap.ts', 'app/robots.ts', 'app/sitemap.json/route.ts']) {
    assert.ok(fs.existsSync(path), path);
    assert.match(read(path), /@\/lib\/sitemap-data/);
  }
  assert.match(read('app/sitemap.ts'), /MetadataRoute\.Sitemap/);
  const robots = read('app/robots.ts');
  assert.match(robots, /MetadataRoute\.Robots/);
  for (const path of ['/dashboard', '/login', '/api']) assert.ok(robots.includes(`'${path}'`), path);
  assert.match(robots, /sitemap:\s*`\$\{baseUrl\}\/sitemap\.xml`/);
  const json = read('app/sitemap.json/route.ts');
  assert.match(json, /NextResponse\.json/);
  assert.match(json, /loc:\s*url/);
});

test('sitemap data covers published posts, published pages, categories and lastModified', () => {
  const data = read('lib/sitemap-data.ts');
  assert.match(data, /where:\s*\{\s*status:\s*'PUBLISHED'\s*\}/);
  assert.match(data, /prisma\.category\.findMany/);
  assert.match(data, /lastModified/);
  assert.match(data, /\/page\/\$\{p\.slug\}/);
  assert.match(data, /\/category\/\$\{c\.slug\}/);
});

test('resolveBaseUrl prefers siteCanonical, falls back to env then request origin then localhost, trims trailing slash', () => {
  const prev = process.env.NEXT_PUBLIC_SITE_URL;
  try {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    assert.equal(resolveBaseUrl('https://example.com/'), 'https://example.com');
    assert.equal(resolveBaseUrl('', 'https://eko.listiyono.com'), 'https://eko.listiyono.com');
    assert.equal(resolveBaseUrl(''), 'http://localhost:3000');
    assert.equal(resolveBaseUrl(null), 'http://localhost:3000');
    process.env.NEXT_PUBLIC_SITE_URL = 'https://env.example.com/blog/';
    assert.equal(resolveBaseUrl(''), 'https://env.example.com/blog');
    assert.equal(resolveBaseUrl('', 'https://eko.listiyono.com'), 'https://env.example.com/blog');
    assert.equal(resolveBaseUrl('https://canon.example.com/'), 'https://canon.example.com');
  } finally {
    if (prev === undefined) delete process.env.NEXT_PUBLIC_SITE_URL; else process.env.NEXT_PUBLIC_SITE_URL = prev;
  }
});

test('originFromHeaders derives the public origin from proxy headers', () => {
  const h = map => ({ get: k => map[k] ?? null });
  assert.equal(originFromHeaders(h({ host: 'localhost:3000' })), 'https://localhost:3000');
  assert.equal(originFromHeaders(h({ 'x-forwarded-host': 'eko.listiyono.com', 'x-forwarded-proto': 'https' })), 'https://eko.listiyono.com');
  assert.equal(originFromHeaders(h({ 'x-forwarded-host': 'eko.listiyono.com, internal:3000', 'x-forwarded-proto': 'https,http' })), 'https://eko.listiyono.com');
  assert.equal(originFromHeaders(h({})), '');
});
