'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { SeoFields } from '@/components/seo-fields';
import { MarkdownEditor } from '@/components/markdown-editor';
import { useLanguage } from '@/lib/language-provider';

type Category = { id: string; name: string };
type Post = Record<string, unknown>;

// ISO timestamp -> value accepted by <input type="datetime-local"> (local time, minute precision)
const toLocalInput = (value: unknown) => {
  if (!value) return '';
  const d = new Date(String(value));
  if (Number.isNaN(d.getTime())) return '';
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

// datetime-local has no timezone: convert to an absolute ISO instant before sending,
// otherwise a UTC server shifts the date by the client's offset.
const iso = (v: FormDataEntryValue | null) => {
  const s = String(v || '');
  if (!s) return '';
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString();
};

export default function Edit({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter(), { t } = useLanguage();
  const [categories, setCategories] = useState<Category[]>([]);
  const [post, setPost] = useState<Post | null>(null);
  const [content, setContent] = useState('');

  useEffect(() => {
    params.then(async ({ id }) => {
      const [cats, p] = await Promise.all([
        fetch('/api/categories').then(x => x.json()),
        fetch('/api/posts/' + id).then(x => x.json()),
      ]);
      setCategories(Array.isArray(cats) ? cats : []);
      if (p && typeof p === 'object' && 'id' in p) {
        setPost(p);
        setContent(String(p.content ?? ''));
      }
    });
  }, [params]);

  // Hydrate the uncontrolled inputs; the markdown editor is controlled by `content` state above.
  useEffect(() => {
    if (!post) return;
    for (const [k, v] of Object.entries(post)) {
      if (k === 'content') continue;
      const el = document.querySelector(`[name="${k}"]`) as HTMLInputElement | null;
      if (!el) continue;
      if (k === 'publishedAt' || k === 'scheduledAt') { el.value = toLocalInput(v); continue; }
      if (v != null) el.value = String(v);
    }
  }, [post]);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget), id = (await params).id;
    const res = await fetch('/api/posts/' + id, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: f.get('title'), slug: f.get('slug'), content: f.get('content'), excerpt: f.get('excerpt'),
        imageUrl: f.get('imageUrl'), metaDescription: f.get('metaDescription'), keywords: f.get('keywords'),
        canonicalUrl: f.get('canonicalUrl'), ogTitle: f.get('ogTitle'), ogDescription: f.get('ogDescription'),
        ogImage: f.get('ogImage'), categoryId: f.get('categoryId'), status: f.get('status'),
        scheduledAt: iso(f.get('scheduledAt')), publishedAt: iso(f.get('publishedAt'))
      })
    });
    if (res.ok) router.push('/dashboard'); else alert(t('couldNotSave'));
  }

  return (
    <form className="card post-form" onSubmit={save}>
      <div className="form-header">
        <h1>{t('editPostTitle')}</h1>
        <Button type="submit">{t('save')}</Button>
      </div>

      <div className="form-section">
        <div className="form-grid">
          <label className="field full">{t('title')}<Input required name="title" placeholder={t('title')} /></label>
          <label className="field">{t('slug')}<Input required name="slug" /><span className="hint">{t('slugHint')}</span></label>
          <label className="field">{t('category')}
            <Select name="categoryId" defaultValue=""><option value="">{t('none')}</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
          </label>
          <label className="field full">{t('excerpt')}<Textarea name="excerpt" rows={2} /><span className="hint">{t('excerptHint')}</span></label>
        </div>
      </div>

      <div className="form-section">
        <div className="form-grid three">
          <label className="field">{t('status')}
            <Select name="status">
              <option value="DRAFT">{t('draft')}</option>
              <option value="PUBLISHED">{t('published')}</option>
              <option value="SCHEDULED">{t('scheduled')}</option>
            </Select>
          </label>
          <label className="field">{t('publishedOn')}<Input name="publishedAt" type="datetime-local" /></label>
          <label className="field">{t('scheduledAt')}<Input name="scheduledAt" type="datetime-local" /></label>
        </div>
      </div>

      <div className="form-section">
        <MarkdownEditor name="content" value={content} onChange={setContent} placeholder={t('content')} />
      </div>

      <div className="form-section">
        <label className="field full">{t('imageUrl')}<Input name="imageUrl" type="url" placeholder="https://…" /><span className="hint">{t('mediaLinkHint')}</span></label>
      </div>

      <SeoFields />

      <div className="form-actions">
        <Button type="submit">{t('save')}</Button>
        <Button type="button" variant="secondary" onClick={() => router.push('/dashboard')}>{t('cancel')}</Button>
      </div>
    </form>
  );
}
