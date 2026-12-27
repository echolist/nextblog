'use client';
import { useEffect, useRef, useState } from 'react';
import { renderMarkdown, MD_SNIPPETS } from '@/lib/markdown';
import { useLanguage } from '@/lib/language-provider';

type Dialog = { kind: 'link' | 'image' | 'video'; url: string; text: string } | null;
type Props = { name: string; value: string; onChange: (value: string) => void; placeholder?: string };

export function MarkdownEditor({ name, value, onChange, placeholder }: Props) {
  const { t } = useLanguage();
  const ref = useRef<HTMLTextAreaElement>(null);
  const savedSel = useRef<[number, number]>([0, 0]);
  const [view, setView] = useState<'write' | 'preview'>('write');
  const [split, setSplit] = useState(false);
  const [dialog, setDialog] = useState<Dialog>(null);

  useEffect(() => { if (window.matchMedia('(min-width: 1100px)').matches) setSplit(true); }, []);

  const sel = () => {
    const el = ref.current;
    return el ? { start: el.selectionStart, end: el.selectionEnd, text: el.value.slice(el.selectionStart, el.selectionEnd) } : { start: 0, end: 0, text: '' };
  };

  const commit = (next: string, start?: number, end?: number) => {
    onChange(next);
    requestAnimationFrame(() => {
      const el = ref.current;
      if (!el) return;
      el.focus();
      if (start != null) el.setSelectionRange(start, end ?? start);
    });
  };

  const wrap = (before: string, after = before, placeholderText = 'text', at?: [number, number]) => {
    const { start, end, text } = at ? { start: at[0], end: at[1], text: value.slice(at[0], at[1]) } : sel();
    const body = text || placeholderText;
    commit(value.slice(0, start) + before + body + after + value.slice(end), start + before.length, start + before.length + body.length);
  };

  const eachLine = (transform: (line: string, index: number) => string) => {
    const { start, end } = sel();
    const lineStart = start === 0 ? 0 : value.lastIndexOf('\n', start - 1) + 1;
    const brk = value.indexOf('\n', end);
    const lineEnd = brk === -1 ? value.length : brk;
    const block = value.slice(lineStart, lineEnd).split('\n').map(transform).join('\n');
    commit(value.slice(0, lineStart) + block + value.slice(lineEnd), lineStart, lineStart + block.length);
  };

  const insertBlock = (block: string) => {
    const { start, end } = sel();
    const before = value.slice(0, start).replace(/\n+$/, '');
    const after = value.slice(end).replace(/^\n+/, '');
    const next = (before ? before + '\n\n' : '') + block + (after ? '\n\n' + after : '\n');
    const caret = (before ? before.length + 2 : 0) + block.length;
    commit(next, caret, caret);
  };

  const stripMarker = (line: string) => line.replace(/^\s{0,3}(#{1,6}\s+|[-*+]\s+|\d+\.\s+|>\s+)/, '');
  const heading = (level: number) => eachLine(l => `${'#'.repeat(level)} ${stripMarker(l)}`);
  const list = (ordered: boolean) => eachLine((l, i) => `${ordered ? `${i + 1}.` : '-'} ${stripMarker(l)}`);
  const quote = () => eachLine(l => `> ${l.replace(/^\s{0,3}>\s+/, '')}`);
  const size = (px: string) => { const s = sel(); wrap(`<span style="font-size: ${px}">`, '</span>', 'text', [s.start, s.end]); };

  const open = (kind: NonNullable<Dialog>['kind']) => {
    const s = sel();
    savedSel.current = [s.start, s.end];
    setDialog({ kind, url: '', text: kind === 'link' ? s.text : '' });
  };

  const confirmDialog = () => {
    if (!dialog) return;
    const url = dialog.url.trim();
    if (!url) return;
    const [start, end] = savedSel.current;
    if (dialog.kind === 'link') wrap('[', `](${url})`, dialog.text.trim() || url, [start, end]);
    else if (dialog.kind === 'image') insertBlock(MD_SNIPPETS.image(dialog.text.trim(), url));
    else insertBlock(MD_SNIPPETS.video(url));
    setDialog(null);
  };

  const words = value.trim() ? value.trim().split(/\s+/).length : 0;
  const tools: { label: string; title: string; run: () => void; active?: boolean; wide?: boolean }[] = [
    { label: 'H1', title: `${t('editorHeading')} 1`, run: () => heading(1) },
    { label: 'H2', title: `${t('editorHeading')} 2`, run: () => heading(2) },
    { label: 'H3', title: `${t('editorHeading')} 3`, run: () => heading(3) },
    { label: 'B', title: t('editorBold'), run: () => wrap('**') },
    { label: 'I', title: t('editorItalic'), run: () => wrap('*') },
    { label: 'S', title: t('editorStrike'), run: () => wrap('~~') },
    { label: 'M', title: t('editorHighlight'), run: () => wrap('<mark>', '</mark>') },
    { label: '•', title: t('editorList'), run: () => list(false) },
    { label: '1.', title: t('editorNumbered'), run: () => list(true) },
    { label: '❝', title: t('editorQuote'), run: quote },
    { label: '`', title: t('editorCode'), run: () => wrap('`') },
    { label: '{ }', title: t('editorCodeBlock'), run: () => insertBlock(MD_SNIPPETS.codeBlock), wide: true },
    { label: 'Link', title: t('editorLink'), run: () => open('link'), wide: true },
    { label: 'Img', title: t('editorImage'), run: () => open('image') },
    { label: 'Vid', title: t('editorVideo'), run: () => open('video') },
    { label: '⊞', title: t('editorTable'), run: () => insertBlock(MD_SNIPPETS.table) },
    { label: '—', title: 'Horizontal rule', run: () => insertBlock('---') },
  ];

  return (
    <div className={`editor${split ? ' is-split' : ''}`} data-view={view}>
      <div className="editor-toolbar" role="toolbar" aria-label={t('content')}>
        {tools.map(tool => (
          <button key={tool.label} type="button" className={`editor-tool${tool.wide ? ' is-wide' : ''}`} title={tool.title} aria-label={tool.title} onClick={tool.run}>{tool.label}</button>
        ))}
        <select className="editor-tool editor-size" aria-label={t('editorSize')} title={t('editorSize')} defaultValue="" onChange={e => { if (e.target.value) { size(e.target.value); e.target.value = ''; } }}>
          <option value="">Aa</option>
          <option value="0.85em">{t('editorSizeSmall')}</option>
          <option value="1.15em">{t('editorSizeNormal')}</option>
          <option value="1.5em">{t('editorSizeLarge')}</option>
        </select>
      </div>

      <div className="editor-bar">
        <div className="editor-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={view === 'write'} className={view === 'write' && !split ? 'is-active' : ''} onClick={() => { setView('write'); setSplit(false); }}>{t('editorWrite')}</button>
          <button type="button" role="tab" aria-selected={view === 'preview'} className={view === 'preview' && !split ? 'is-active' : ''} onClick={() => { setView('preview'); setSplit(false); }}>{t('editorPreview')}</button>
        </div>
        <button type="button" className={`editor-split${split ? ' is-active' : ''}`} aria-pressed={split} onClick={() => setSplit(v => !v)}>{t('editorSplit')}</button>
      </div>

      <div className="editor-panes">
        <textarea
          ref={ref}
          className="editor-input"
          name={name}
          value={value}
          onChange={e => onChange(e.target.value)}
          rows={20}
          required={split || view === 'write'}
          placeholder={placeholder}
          spellCheck
        />
        <div className="editor-preview markdown-body" aria-live="polite" dangerouslySetInnerHTML={{ __html: renderMarkdown(value) }} />
      </div>

      <p className="editor-status muted">{words} {t('editorWords')} · {value.length} {t('editorChars')}</p>

      {dialog && (
        <div className="editor-dialog-overlay" role="presentation" onClick={e => { if (e.target === e.currentTarget) setDialog(null); }}>
          <div className="editor-dialog" role="dialog" aria-modal="true" aria-label={t(dialog.kind === 'link' ? 'editorLink' : dialog.kind === 'image' ? 'editorImage' : 'editorVideo')}>
            <h3>{t(dialog.kind === 'link' ? 'editorLink' : dialog.kind === 'image' ? 'editorImage' : 'editorVideo')}</h3>
            <label>{t('editorUrl')}
              <input autoFocus type="url" value={dialog.url} onChange={e => setDialog({ ...dialog, url: e.target.value })} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); confirmDialog(); } if (e.key === 'Escape') setDialog(null); }} />
            </label>
            {dialog.kind !== 'video' && (
              <label>{t(dialog.kind === 'image' ? 'editorAlt' : 'editorLinkText')}
                <input type="text" value={dialog.text} onChange={e => setDialog({ ...dialog, text: e.target.value })} />
              </label>
            )}
            <p className="muted">{t('editorMediaHint')}</p>
            <div className="editor-dialog-actions">
              <button type="button" className="secondary" onClick={() => setDialog(null)}>{t('cancel')}</button>
              <button type="button" onClick={confirmDialog}>{t('editorInsert')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
