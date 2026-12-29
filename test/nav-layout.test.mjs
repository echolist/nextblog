import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const css = fs.readFileSync('app/globals.css', 'utf8');
const nav = fs.readFileSync('components/public-nav.tsx', 'utf8');

test('desktop nav links fill the header row and hover paints the whole item (label + arrow)', () => {
  assert.match(css, /header nav \{[^}]*align-items: stretch/);
  assert.match(css, /\.menu-level \{[^}]*align-items: stretch/);
  assert.match(css, /\.menu-item-row \{[^}]*position: relative/);
  assert.match(css, /\.menu-item-row:hover, \.menu-item-row:focus-within \{ background: var\(--primary-soft\); \}/);
  assert.match(css, /\.menu-item-row:focus-within::after \{ background: var\(--primary\); \}/);
  assert.match(css, /\.menu-level a \{ display: flex; align-items: center; padding: 0 1\.25rem/);
});

test('the dropdown panel shares the header bottom line instead of floating as a separate box', () => {
  assert.match(css, /\.menu-submenu \{[\s\S]*border: 1px solid var\(--line\); border-top: 0;/);
});

test('submenu rows fill the panel width so hover and click cover the whole line', () => {
  assert.match(css, /\.menu-submenu \.menu-item-row \{ display: flex; width: 100%; \}/);
  assert.match(css, /\.menu-submenu \.menu-item-row > a \{ flex: 1; min-width: 0; \}/);
  assert.match(css, /\.menu-submenu \.menu-item-group \{[^}]*display: block; \}/);
});

test('the dropdown arrow is a chevron svg bound to the label as one item', () => {
  assert.match(nav, /<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"/);
  assert.equal(nav.includes('>▾<'), false, 'text triangle replaced by the chevron svg');
  assert.match(css, /\.menu-item-row:has\(> \.menu-toggle\) > a \{ padding-right: \.1rem; \}/);
  assert.match(css, /\.menu-toggle svg \{ width: 14px; height: 14px;/);
  assert.match(css, /\.menu-toggle\[aria-expanded="true"\] svg \{ transform: rotate\(180deg\); \}/);
});

test('mobile drawer spans the viewport instead of being trapped by the header blur', () => {
  const mobile = css.slice(css.indexOf('@media (max-width: 900px)'));
  assert.match(mobile, /header \{ backdrop-filter: none; background: var\(--surface\); \}/);
  assert.match(mobile, /\.nav-drawer \{[^}]*overflow-y: auto/);
  assert.match(mobile, /overscroll-behavior: contain/);
});

test('drawer rows stretch the panel width and drop the desktop underline', () => {
  const mobile = css.slice(css.indexOf('@media (max-width: 900px)'));
  assert.match(mobile, /\.nav-drawer \.menu-level a \{[^}]*flex: 1/);
  assert.match(mobile, /\.nav-drawer \.menu-level a \{[^}]*margin-inline: 0/);
  assert.match(mobile, /\.nav-drawer \.menu-item-row \{ display: flex; align-items: stretch; margin-inline: -\.75rem; \}/);
  assert.match(mobile, /\.nav-drawer \.menu > \.menu-level > \.menu-item-group > \.menu-item-row::after \{ display: none; \}/);
});

test('drawer locks page scroll while open and restores it on close', () => {
  assert.match(nav, /document\.body\.style\.overflow = 'hidden'/);
  assert.match(nav, /document\.body\.style\.overflow = previous/);
  assert.match(nav, /\}, \[drawerOpen\]\)/);
});
