import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const read = file => fs.readFileSync(file, 'utf8');
const uiRoots = ['app', 'components'];
const sourceFiles = root => fs.readdirSync(root, { withFileTypes: true }).flatMap(entry => {
  const file = path.join(root, entry.name);
  return entry.isDirectory() ? sourceFiles(file) : /\.(ts|tsx)$/.test(file) ? [file] : [];
});

test('user-visible source has no slash-style bilingual labels', () => {
  const bilingual = /['"`][^'"`\n]*\b[A-Za-z]{2,}\s\/\s[A-Za-z]{2,}[^'"`\n]*['"`]/;
  const offenders = uiRoots.flatMap(root => sourceFiles(root).filter(file => bilingual.test(read(file))));
  assert.deepEqual(offenders, []);
});

test('English and Indonesian dictionaries cover the UI keys with distinct single-language labels', () => {
  const source = read('lib/i18n.ts');
  const keys = ['save', 'categories', 'category', 'couldNotSave', 'deleteCategoryConfirm', 'deleteMenuConfirm', 'menuNestDescendant', 'menuNestFailed', 'menuReorderFailed', 'advertisement', 'publishedPostsIn'];
  for (const key of keys) assert.match(source, new RegExp(`\\b${key}:`), `missing ${key} translation`);
  assert.match(source, /save: 'Save'/); assert.match(source, /save: 'Simpan'/);
  assert.match(source, /categories: 'Categories'/); assert.match(source, /categories: 'Kategori'/);
});

test('globals.css defines sticky/compact header styles with headerStyle setting support', () => {
  const css = read('app/globals.css');
  assert.match(css, /header\s*\{[^}]*position:\s*sticky/);
  assert.match(css, /header\s*\{[^}]*top:\s*0/);
  assert.match(css, /header\s*\{[^}]*z-index/);
  assert.match(css, /header\.compact/);
});
