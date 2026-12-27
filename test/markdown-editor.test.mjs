import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import { createRequire } from 'node:module';

const requireCjs = createRequire(import.meta.url);
const markedModule = await import('marked');

// lib/markdown.ts imports 'marked' (an ESM/CJS dual package): transpile to CommonJS and
// hand the real module to the fake require so the shipped renderer is what gets tested.
const source = fs.readFileSync('lib/markdown.ts', 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } });
const mod = { exports: {} };
const fakeRequire = id => (id === 'marked' ? markedModule : requireCjs(id));
new Function('exports', 'module', 'require', outputText)(mod.exports, mod, fakeRequire);
const { renderMarkdown, sanitizeHtml, MD_SNIPPETS } = mod.exports;

test('markdown renders headings, ordered lists, inline formatting, tables and code', () => {
  const md = ['# Title', '## Sub', '', '1. first', '2. second', '', '**bold** and *italic* and `code`', '', '| A | B |', '| --- | --- |', '| 1 | 2 |', '', '```js', 'const x = 1;', '```'].join('\n');
  const html = renderMarkdown(md);
  assert.match(html, /<h1[^>]*>Title<\/h1>/);
  assert.match(html, /<h2[^>]*>Sub<\/h2>/);
  assert.match(html, /<ol>[\s\S]*<li>first<\/li>[\s\S]*<li>second<\/li>[\s\S]*<\/ol>/);
  assert.match(html, /<strong>bold<\/strong>/);
  assert.match(html, /<em>italic<\/em>/);
  assert.match(html, /<code>code<\/code>/);
  assert.match(html, /<table>[\s\S]*<th>A<\/th>[\s\S]*<td>1<\/td>/);
  assert.match(html, /<pre><code class="language-js">const x = 1;/);
});

test('image and video links insert as references, never as uploads', () => {
  const html = renderMarkdown(`${MD_SNIPPETS.image('alt', 'https://cdn.example/a.png')}\n\n${MD_SNIPPETS.video('https://cdn.example/v.mp4')}`);
  assert.match(html, /<img src="https:\/\/cdn\.example\/a\.png" alt="alt"/);
  assert.match(html, /<video src="https:\/\/cdn\.example\/v\.mp4" controls playsinline><\/video>/);
  assert.equal(/type="file"/.test(html), false);
});

test('sanitizer strips scripts, inline handlers and javascript: urls', () => {
  assert.equal(sanitizeHtml('<script>alert(1)</script><p>ok</p>'), '<p>ok</p>');
  assert.equal(sanitizeHtml('<img src="x" onerror="alert(1)">'), '<img src="x">');
  assert.equal(sanitizeHtml('<a href="javascript:alert(1)">x</a>'), '<a href="#">x</a>');
  assert.match(sanitizeHtml('<span style="font-size: 1.5em">big</span>'), /style="font-size: 1\.5em"/);
});

test('editor toolbar covers headings, lists, formatting, font size, table and code', () => {
  const editor = fs.readFileSync('components/markdown-editor.tsx', 'utf8');
  for (const marker of ['heading(1)', 'heading(2)', 'heading(3)', 'list(false)', 'list(true)', 'wrap(\'**\')', 'wrap(\'*\')', 'wrap(\'~~\')', 'insertBlock(MD_SNIPPETS.table)', 'insertBlock(MD_SNIPPETS.codeBlock)', 'MD_SNIPPETS.image', 'MD_SNIPPETS.video', 'font-size: ${px}', 'data-view={view}', 'is-split']) {
    assert.ok(editor.includes(marker), `editor must implement ${marker}`);
  }
  assert.equal(/type="file"|FormData|upload/i.test(editor), false, 'editor must not upload files');
  assert.match(editor, /name=\{name\}/, 'editor must expose the textarea as a named form control');
});

test('both post forms use the markdown editor and pair the date fields', () => {
  for (const path of ['app/dashboard/posts/new/page.tsx', 'app/dashboard/posts/[id]/page.tsx']) {
    const form = fs.readFileSync(path, 'utf8');
    assert.match(form, /<MarkdownEditor name="content"/);
    assert.match(form, /className="form-grid three"[\s\S]*name="status"[\s\S]*name="publishedAt"[\s\S]*name="scheduledAt"/, 'status, publishedAt and scheduledAt must share one row');
    assert.match(form, /className="field[^"]*">\{t\('slug'\)\}/, 'slug input needs a visible label');
    assert.match(form, /\{t\('excerpt'\)\}<Textarea name="excerpt"/, 'the unlabelled field under slug is the excerpt and must be labelled');
  }
});

test('public pages render stored markdown, not raw text', () => {
  for (const path of ['app/[slug]/page.tsx', 'app/page/[slug]/page.tsx']) {
    const page = fs.readFileSync(path, 'utf8');
    assert.match(page, /renderMarkdown\(/, `${path} must render markdown`);
    assert.match(page, /markdown-body/);
  }
  const css = fs.readFileSync('app/globals.css', 'utf8');
  for (const rule of ['.markdown-body', '.editor-toolbar', '.form-grid', '.field', '.editor-dialog-overlay', '.form-actions']) {
    assert.ok(css.includes(rule), `globals.css must define ${rule}`);
  }
});
