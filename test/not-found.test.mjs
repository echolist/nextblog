import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const page = fs.readFileSync('app/not-found.tsx', 'utf8');
const css = fs.readFileSync('app/globals.css', 'utf8');
const block = css.slice(css.indexOf('/* ---------- 404'));

test('404 page is a real route rendered by the root layout', () => {
  assert.match(page, /export default async function NotFound\(\)/);
  assert.match(page, /className="notfound"/);
  assert.match(page, /t\('notFoundTitle'\)/);
  assert.match(page, /t\('notFoundHome'\)/);
});

test('404 is never indexed and still renders without the database', () => {
  assert.match(page, /robots: \{ index: false, follow: false \}/);
  assert.match(page, /catch \{[\s\S]*return 'en'/);
  assert.match(page, /catch \{[\s\S]*the page still works/);
});

test('scene is rebuilt in SVG so the copy stays real HTML', () => {
  assert.match(page, /<svg className="notfound-scene" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"/);
  assert.match(page, /<feTurbulence type="fractalNoise"/);
  assert.equal(page.includes('<image'), false, 'no raster image — the scene is vector primitives');
  assert.equal(/"[^"]*\.(png|jpe?g|webp|avif)"/i.test(page), false, 'artwork is not a baked bitmap');
  assert.match(page, /<p className="notfound-code">404<\/p>/, '404 numeral is HTML text, not artwork');
});

test('left rail reuses the site menu and adds Search', () => {
  assert.match(page, /prisma\.menuItem\.findMany\(\{ orderBy: \{ order: 'asc' \}/);
  assert.match(page, /className=\{item\.parentId \? 'is-sub' : undefined\}/);
  assert.match(page, /href="\/#search">\{t\('notFoundSearch'\)\}/);
});

test('404 suggestions list published posts by views', () => {
  assert.match(page, /where: \{ status: 'PUBLISHED' \}/);
  assert.match(page, /orderBy: \{ viewCount: 'desc' \}/);
  assert.match(page, /take: 3/);
});

test('404 styling is the dark scene, full width and responsive', () => {
  assert.match(block, /\.notfound \{[\s\S]*background: #0d0906/);
  assert.match(block, /\.notfound-scene \{ position: absolute; inset: 0;/);
  assert.match(block, /\.notfound-code \{[\s\S]*font-size: clamp\(5rem, min\(17vw, 24vh\), 17rem\)/);
  assert.match(block, /grid-template-columns: minmax\(140px, 220px\) minmax\(0, 1fr\)/);
  assert.match(block, /@media \(max-width: 900px\) \{[\s\S]*\.notfound-rail \{ flex-direction: row; flex-wrap: wrap;/);
  assert.match(block, /@media \(max-width: 520px\) \{[\s\S]*\.notfound-actions \{ flex-direction: column; align-items: stretch; \}/);
  assert.match(block, /main\.site-main:has\(> \.notfound\) \{ display: flex; flex-direction: column; \}/);
  assert.match(css, /\.menu > \.menu-level > \.menu-item-group:nth-last-child\(-n\+2\) > \.menu-submenu \{ left: auto; right: 0; \}/);
});
