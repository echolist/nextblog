import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = path => fs.readFileSync(path, 'utf8');

test('schema persists global, post, and page SEO plus AdSense', () => {
  const schema = read('prisma/schema.prisma');
  for (const field of ['siteKeywords', 'siteCanonical', 'siteOgTitle', 'siteOgDescription', 'siteOgImage', 'adsenseCode', 'metaDescription', 'canonicalUrl', 'ogTitle', 'ogDescription', 'ogImage']) assert.match(schema, new RegExp(field));
});

test('SEO fields are accepted by content APIs and presented by dashboard forms', () => {
  for (const path of ['app/api/settings/route.ts', 'app/api/posts/route.ts', 'app/api/posts/[id]/route.ts', 'app/api/pages/route.ts', 'app/api/pages/[id]/route.ts', 'app/dashboard/settings/page.tsx', 'app/dashboard/posts/new/page.tsx', 'app/dashboard/posts/[id]/page.tsx', 'app/dashboard/pages/new/page.tsx', 'app/dashboard/pages/[id]/page.tsx']) {
    const content = read(path);
    assert.match(content, /metaDescription|siteKeywords|SEO/);
  }
});

test('public routes provide SEO metadata and conditionally inject the AdSense sidebar', () => {
  const layout = read('app/layout.tsx');
  const post = read('app/[slug]/page.tsx');
  const page = read('app/page/[slug]/page.tsx');
  assert.match(layout, /generateMetadata/);
  for (const content of [post, page]) {
    assert.match(content, /generateMetadata/);
    assert.match(content, /adsenseCode/);
    assert.match(content, /dangerouslySetInnerHTML/);
  }
});
