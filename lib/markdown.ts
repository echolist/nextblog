import { marked } from 'marked';

// Markdown is authored by signed-in staff (ADMIN/EDITOR/AUTHOR) and stored as source.
// Rendering still strips the dangerous subset so a compromised author account cannot
// inject scripts or event handlers into the public site.
const BLOCKED_BLOCKS = /<(script|style|svg|math|object|embed)\b[\s\S]*?<\/\1>/gi;
const BLOCKED_TAGS = /<\/?(script|style|object|embed|form|input|button|link|meta|base|svg|math)\b[^>]*>/gi;

export function sanitizeHtml(html: string) {
  return html
    .replace(BLOCKED_BLOCKS, '')
    .replace(BLOCKED_TAGS, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*(javascript|vbscript|data:text\/html)[^"']*\2/gi, '$1=$2#$2')
    .replace(/style\s*=\s*(["'])([^"']*)\1/gi, (_m, q, v: string) => `style=${q}${v.replace(/expression\s*\(|url\s*\(|javascript:/gi, '')}${q}`);
}

export function renderMarkdown(source: string | null | undefined) {
  const html = marked.parse(source || '', { gfm: true, breaks: true, async: false }) as string;
  return sanitizeHtml(html);
}

/** Snippets the editor toolbar inserts; kept here so tests and UI share one definition. */
export const MD_SNIPPETS = {
  image: (alt: string, url: string) => `![${alt || 'image'}](${url})`,
  link: (text: string, url: string) => `[${text || url}](${url})`,
  video: (url: string) => `<video src="${url}" controls playsinline></video>`,
  table: '| Column 1 | Column 2 |\n| --- | --- |\n| Cell | Cell |',
  codeBlock: '```\ncode\n```',
};
