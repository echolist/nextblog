import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const loader = fs.readFileSync('components/top-loader.tsx', 'utf8');
const css = fs.readFileSync('app/globals.css', 'utf8');
const layout = fs.readFileSync('app/layout.tsx', 'utf8');

test('top loader is mounted once in the root layout', () => {
  assert.match(layout, /import \{ TopLoader \} from '@\/components\/top-loader'/);
  assert.match(layout, /<TopLoader \/>/);
});

test('top loader starts on internal link clicks and skips external, new-tab and hash links', () => {
  for (const guard of ["anchor.target === '_blank'", "href.startsWith('#')", "href.startsWith('mailto:')", "href.startsWith('tel:')", 'next.origin !== location.origin', "anchor.hasAttribute('download')"]) {
    assert.ok(loader.includes(guard), `missing guard: ${guard}`);
  }
  assert.match(loader, /event\.button !== 0/);
  assert.match(loader, /setLoading\(true\)/);
});

test('top loader listens in the capture phase so Next Link preventDefault cannot swallow the click', () => {
  assert.match(loader, /addEventListener\('click', onClick, true\)/);
  assert.match(loader, /removeEventListener\('click', onClick, true\)/);
});

test('top loader finishes when the route changes (pathname effect)', () => {
  assert.match(loader, /usePathname\(\)/);
  assert.match(loader, /useEffect\(\(\) => \{ setLoading\(false\); \}, \[pathname\]\)/);
});

test('top loader has a fixed bar with an animation and a reduced-motion fallback', () => {
  assert.match(css, /\.top-loader \{ position: fixed; inset: 0 0 auto; z-index: 200; height: 3px;/);
  assert.match(css, /\.top-loader\.is-loading \{ opacity: 1; \}/);
  assert.match(css, /@keyframes top-loader/);
  assert.match(css, /prefers-reduced-motion: reduce/);
});
