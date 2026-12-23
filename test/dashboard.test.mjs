import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('settings UI renders all 10 approved fields', () => {
  const settings = fs.readFileSync('app/dashboard/settings/page.tsx', 'utf8');
  const required = ['siteTitle', 'siteDescription', 'primaryColor', 'secondaryColor', 'headerText', 'footerText', 'homeHeadline', 'homeSubtitle', 'homeCtaLabel', 'homeCtaUrl', 'heroMediaUrl', 'heroMediaType', 'heroOverlayOpacity'];
  for (const field of required) {
    assert.match(settings, new RegExp(field), `Missing field: ${field}`);
  }
});

test('dashboard categories page exists with CRUD', () => {
  assert.ok(fs.existsSync('app/dashboard/categories/page.tsx'), 'Categories dashboard missing');
  const content = fs.readFileSync('app/dashboard/categories/page.tsx', 'utf8');
  for (const keyword of ['CREATE', 'UPDATE', 'DELETE', 'category']) {
    assert.match(content, new RegExp(keyword, 'i'), `Missing CRUD keyword: ${keyword}`);
  }
});

test('dashboard menu page exists with drag-drop', () => {
  assert.ok(fs.existsSync('app/dashboard/menu/page.tsx'), 'Menu dashboard missing');
  const content = fs.readFileSync('app/dashboard/menu/page.tsx', 'utf8');
  for (const keyword of ['draggable', 'ondrag', 'menuItem', 'order']) {
    assert.match(content, new RegExp(keyword, 'i'), `Missing keyword: ${keyword}`);
  }
});

test('menu API PUT reorder accepts ids array', () => {
  const api = fs.readFileSync('app/api/menu/route.ts', 'utf8');
  assert.match(api, /ids.*Array\.isArray/s, 'Reorder endpoint missing array check');
});

test('settings API PUT persists all 10 fields', () => {
  const api = fs.readFileSync('app/api/settings/route.ts', 'utf8');
  const required = ['siteTitle', 'siteDescription', 'primaryColor', 'secondaryColor', 'headerText', 'footerText', 'homeHeadline', 'homeSubtitle', 'homeCtaLabel', 'homeCtaUrl', 'heroMediaUrl', 'heroMediaType', 'heroOverlayOpacity'];
  for (const field of required) {
    assert.match(api, new RegExp(field), `API missing field: ${field}`);
  }
  // hero fields must appear in the prisma data object, not just the destructure
  const dataBlock = api.split('data: {')[1]?.split('}')[0] || '';
  for (const field of ['heroMediaUrl', 'heroMediaType', 'heroOverlayOpacity']) {
    assert.match(dataBlock, new RegExp(field), `API does not persist field: ${field}`);
  }
});

test('public home consumes all settings fields', () => {
  const home = fs.readFileSync('app/page.tsx', 'utf8');
  for (const field of ['homeHeadline', 'homeSubtitle', 'homeCtaLabel', 'heroMediaUrl', 'heroMediaType', 'heroOverlayOpacity']) {
    assert.match(home, new RegExp(field), `Home missing settings field: ${field}`);
  }
});
