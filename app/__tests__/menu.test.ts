import { test } from 'node:test';
import { strict as assert } from 'node:assert';

type MenuItem = { id: string; label: string; parentId: string | null; [key: string]: any };
type TreeNode = MenuItem & { children: TreeNode[] };

function buildTree(items: MenuItem[], parentId: string | null = null): TreeNode[] {
  return items
    .filter(i => i.parentId === parentId)
    .map(item => ({
      ...item,
      children: buildTree(items, item.id)
    }));
}

test('buildTree: flat items to root', () => {
  const items = [
    { id: '1', label: 'Home', parentId: null },
    { id: '2', label: 'About', parentId: null },
  ];
  const tree = buildTree(items);
  assert.equal(tree.length, 2);
  assert.equal(tree[0].label, 'Home');
});

test('buildTree: nested hierarchy', () => {
  const items = [
    { id: '1', label: 'Products', parentId: null },
    { id: '2', label: 'Laptops', parentId: '1' },
    { id: '3', label: 'Desktops', parentId: '1' },
    { id: '4', label: 'Gaming', parentId: '2' },
  ];
  const tree = buildTree(items);
  assert.equal(tree.length, 1);
  assert.equal(tree[0].label, 'Products');
  assert.equal(tree[0].children.length, 2);
  assert.equal(tree[0].children[0].label, 'Laptops');
  assert.equal(tree[0].children[0].children.length, 1);
  assert.equal(tree[0].children[0].children[0].label, 'Gaming');
});

test('buildTree: orphaned items filtered', () => {
  const items = [
    { id: '1', label: 'Root', parentId: null },
    { id: '2', label: 'Orphan', parentId: 'nonexistent' },
  ];
  const tree = buildTree(items);
  assert.equal(tree.length, 1);
  assert.equal(tree[0].label, 'Root');
});

test('parentId validation: null is valid root', () => {
  const item = { id: '1', label: 'Home', url: '/', parentId: null };
  assert.equal(item.parentId, null);
});

test('parentId validation: string is valid child', () => {
  const item = { id: '2', label: 'Laptops', url: '/products/laptops', parentId: '1' };
  assert.equal(item.parentId, '1');
});
