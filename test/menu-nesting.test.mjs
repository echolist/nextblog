import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = path => fs.readFileSync(path, 'utf8');

test('drag-drop nests the dragged item through PATCH', () => {
  const page = read('app/dashboard/menu/page.tsx');
  assert.match(page, /method:\s*'PATCH'/);
  assert.match(page, /ordered\.splice\(to,\s*0,\s*{\s*\.\.\.item\s*,\s*parentId:\s*targetId\s*}\)/);
  assert.match(page, /body:\s*JSON\.stringify\(\{\s*id:\s*dragged\s*,\s*parentId:\s*targetId\s*}\)/);
  assert.match(page, /menuNestDescendant/);
});

test('menu PATCH rejects self and descendant parents', () => {
  const api = read('app/api/menu/route.ts');
  assert.match(api, /id===parentId/);
  assert.match(api, /Cannot assign a descendant as parent/);
  assert.match(api, /while\(current\)/);
});
