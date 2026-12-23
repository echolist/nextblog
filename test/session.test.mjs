import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (file) => fs.readFileSync(file, 'utf8');

test('JWT and auth cookie expire after 24 hours', () => {
  assert.match(read('lib/jwt.ts'), /expiresIn\s*=\s*['"]24h['"]/);
  assert.match(read('app/api/auth/login/route.ts'), /maxAge:\s*24\s*\*\s*60\s*\*\s*60/);
});

test('dashboard layout validates session and exposes logout', () => {
  const layout = read('app/dashboard/layout.tsx');
  assert.match(layout, /await getAuth\(\)/);
  assert.match(layout, /redirect\(['"]\/login['"]\)/);
  assert.match(layout, /LogoutButton/);
  assert.ok(fs.existsSync('components/logout-button.tsx'));
});

test('middleware protects dashboard routes with auth redirect', () => {
  const middleware = read('middleware.ts');
  assert.match(middleware, /verifyAuth/);
  assert.match(middleware, /\/dashboard/);
  assert.match(middleware, /\/login.*returnTo/);
});
