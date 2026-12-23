import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (file) => fs.readFileSync(file, 'utf8');

test('schema includes siteLanguage field with default en', () => {
  const schema = read('prisma/schema.prisma');
  assert.match(schema, /siteLanguage.*String.*@default\("en"\)/);
});

test('settings API includes siteLanguage in PUT', () => {
  const api = read('app/api/settings/route.ts');
  assert.match(api, /siteLanguage.*await req\.json/s);
  assert.match(api, /data:.*siteLanguage/s);
});

test('settings dashboard has language selector dropdown', () => {
  const settings = read('app/dashboard/settings/page.tsx');
  assert.match(settings, /siteLanguage/);
  assert.match(settings, /option.*value="en"/);
  assert.match(settings, /option.*value="id"/);
});

test('public layout uses siteLanguage from settings', () => {
  const layout = read('app/layout.tsx');
  assert.match(layout, /siteLanguage/);
  assert.match(layout, /getTranslation/);
  assert.match(layout, /lang={lang}/);
});

test('public layout passes translated menu/close/toggle labels to PublicNav', () => {
  const layout = read('app/layout.tsx');
  assert.match(layout, /menuLabel/);
  assert.match(layout, /closeLabel/);
  assert.match(layout, /toggleLabel/);
  assert.match(layout, /t\('menu'/);
  assert.match(layout, /t\('closeMenu'/);
  assert.match(layout, /t\('toggleSubmenu'/);
});

test('home page renders translated strings based on language', () => {
  const home = read('app/page.tsx');
  assert.match(home, /getTranslation/);
  assert.match(home, /t\('searchPlaceholder'\)/);
  assert.match(home, /t\('search'\)/);
  assert.match(home, /t\('noPostsFound'\)/);
});

test('i18n module exports English and Indonesian dictionaries', () => {
  const i18n = read('lib/i18n.ts');
  assert.match(i18n, /export const en\s*=/);
  assert.match(i18n, /export const id(?:\s*:\s*[^=]+)?\s*=/);
  assert.match(i18n, /export const translations\s*=\s*{\s*en\s*,\s*id\s*}/);
  assert.match(i18n, /type Language = 'en' \| 'id'/);
});

test('dashboard layout uses translations', () => {
  const layout = read('app/dashboard/layout.tsx');
  assert.match(layout, /getTranslation/);
  assert.match(layout, /t\('dashboard'\)/);
  assert.match(layout, /t\('newPost'\)/);
});

test('i18n dictionaries include PublicNav accessibility labels', () => {
  const source = read('lib/i18n.ts');
  assert.match(source, /closeMenu: 'Close menu'/);
  assert.match(source, /closeMenu: 'Tutup navigasi'/);
  assert.match(source, /toggleSubmenu: 'Toggle.*submenu'/);
  assert.match(source, /toggleSubmenu: 'Buka\/tutup submenu/);
});
