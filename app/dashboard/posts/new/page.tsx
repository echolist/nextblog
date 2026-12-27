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

// datetime-local has no timezone: convert to an absolute ISO instant before sending,
// otherwise a UTC server shifts the date by the client's offset.
const iso = (v: FormDataEntryValue | null) => {
  const s = String(v || '');
  if (!s) return '';
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString();
};

export default function NewPost() {
  const r = useRouter(), { t } = useLanguage();
  const [categories, setCategories] = useState<Category[]>([]);
  const [content, setContent] = useState('');

  useEffect(() => { fetch('/api/categories').then(x => x.json()).then(c => setCategories(Array.isArray(c) ? c : [])); }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const title = String(f.get('title'));
    const res = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        slug: String(f.get('slug')) || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        content: f.get('content'), excerpt: f.get('excerpt'), imageUrl: f.get('imageUrl'),
        metaDescription: f.get('metaDescription'), keywords: f.get('keywords'), canonicalUrl: f.get('canonicalUrl'),
        ogTitle: f.get('ogTitle'), ogDescription: f.get('ogDescription'), ogImage: f.get('ogImage'),
        categoryId: f.get('categoryId'), status: f.get('status'),
        publishedAt: iso(f.get('publishedAt')), scheduledAt: iso(f.get('scheduledAt'))
      })
    });
    if (res.ok) r.push('/dashboard'); else alert(t('couldNotSave'));
  }

  return (
    <form className="card post-form" onSubmit={submit}>
      <div className="form-header">
        <h1>{t('newPostTitle')}</h1>
        <Button type="submit">{t('saveDraft')}</Button>
      </div>

      <div className="form-section">
        <div className="form-grid">
          <label className="field full">{t('title')}<Input required name="title" placeholder={t('title')} /></label>
          <label className="field">{t('slug')}<Input name="slug" placeholder={t('slug')} /><span className="hint">{t('slugHint')}</span></label>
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
        <Button type="submit">{t('saveDraft')}</Button>
        <Button type="button" variant="secondary" onClick={() => r.push('/dashboard')}>{t('cancel')}</Button>
      </div>
    </form>
  );
}
