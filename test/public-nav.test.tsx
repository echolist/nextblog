import { test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MenuTree } from '../components/public-nav';
import fs from 'node:fs';

const items = [
  { id: '1', label: 'Blog', url: '/blog', parentId: null },
  { id: '2', label: 'About', url: '/about', parentId: '1' },
  { id: '3', label: 'Deep', url: '/deep', parentId: '2' },
];

test('nested child labels and URLs render in static markup', () => {
  const html = renderToStaticMarkup(
    React.createElement(MenuTree, { items, parentId: null, toggleLabel: 'Toggle {label} submenu' })
  );
  assert.match(html, /href="\/about"[^>]*>About</);
  assert.match(html, /href="\/deep"[^>]*>Deep</);
});

test('parents with children expose an accessible toggle button', () => {
  const html = renderToStaticMarkup(
    React.createElement(MenuTree, { items, parentId: null, toggleLabel: 'Toggle {label} submenu' })
  );
  assert.match(html, /<button[^>]*aria-expanded="false"[^>]*>/);
  assert.match(html, /aria-controls="submenu-1"/);
});

test('PublicNav component source uses translation props for menu button, close button, and toggle labels', () => {
  const source = fs.readFileSync('components/public-nav.tsx', 'utf8');
  assert.match(source, /menuLabel/);
  assert.match(source, /closeLabel/);
  assert.match(source, /toggleLabel/);
  assert.match(source, /aria-label=\{.*toggleLabel/);
});
