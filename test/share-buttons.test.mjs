import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ShareButtons } from '../components/share-buttons.tsx';

test('share buttons render one encoded link per network with the article url and title', () => {
  const html = renderToStaticMarkup(React.createElement(ShareButtons, { url: 'https://eko.listiyono.com/hello-world', title: 'Hello World', label: 'Share:' }));
  const u = encodeURIComponent('https://eko.listiyono.com/hello-world');
  const t = encodeURIComponent('Hello World');
  for (const [name, prefix] of [['WhatsApp', 'https://wa.me/?text='], ['Facebook', 'https://www.facebook.com/sharer/sharer.php?u='], ['X', 'https://twitter.com/intent/tweet?'], ['Telegram', 'https://t.me/share/url?'], ['LinkedIn', 'https://www.linkedin.com/sharing/share-offsite/?url='], ['Email', 'mailto:?subject=']]) {
    assert.ok(html.includes(prefix), `missing ${name} link`);
  }
  assert.ok(html.includes(u) && html.includes(t), 'url/title must be url-encoded into links');
  assert.ok(html.includes('target="_blank"') && html.includes('rel="noopener noreferrer"'));
  assert.ok(html.includes('Share:'));
});

test('post page renders ShareButtons with canonical url fallback to base url + slug', () => {
  const page = fs.readFileSync('app/[slug]/page.tsx', 'utf8');
  assert.match(page, /<ShareButtons/);
  assert.match(page, /url=\{post\.canonicalUrl \|\| `\$\{resolveBaseUrl\(settings\?\.siteCanonical, originFromHeaders\(await headers\(\)\)\)\}\/\$\{post\.slug\}`\}/);
  assert.match(page, /title=\{post\.title\}/);
  assert.match(page, /label=\{t\('share'\)\}/);
});

test('share styles exist and the label is translated in both languages', () => {
  const css = fs.readFileSync('app/globals.css', 'utf8');
  assert.match(css, /\.share-buttons \{ display: flex/);
  const i18n = fs.readFileSync('lib/i18n.ts', 'utf8');
  assert.match(i18n, /share: 'Share:'/);
  assert.match(i18n, /share: 'Bagikan:'/);
});
