'use client';
import { useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/lib/language-provider';
import { listHref } from '@/lib/post-filters';

type Option = { id: string; name: string };
type Values = { q: string; status: string; category: string; author: string; per: string };

// Plain GET form: works without JS (submit button) and auto-submits selects via requestSubmit.
// With JS the submit is intercepted so listHref() drops empty/default params from the URL.
export function PostFilters({ categories, authors = [], values }: { categories: Option[]; authors?: Option[]; values: Values }) {
  const { t } = useLanguage();
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const submit = () => form.current?.requestSubmit();
  const hasFilter = !!(values.q || values.status || values.category || values.author);
  function go(e: React.FormEvent) {
    e.preventDefault();
    const data = new FormData(form.current!);
    router.push(listHref({
      q: data.get('q'), status: data.get('status'), category: data.get('category'),
      author: data.get('author'), per: data.get('per'),
    }));
  }
  return <form ref={form} method="get" action="/dashboard" className="post-filters" role="search" onSubmit={go}>
    <input className="filter-search" name="q" defaultValue={values.q} placeholder={t('searchPlaceholder')} aria-label={t('searchPlaceholder')} />
    <select id="pf-status" name="status" defaultValue={values.status} aria-label={t('status')} onChange={submit}>
      <option value="">{t('allStatuses')}</option>
      {['DRAFT', 'PUBLISHED', 'SCHEDULED'].map(s => <option key={s} value={s}>{t(s.toLowerCase() as 'draft' | 'published' | 'scheduled')}</option>)}
    </select>
    <select className="filter-select" name="category" defaultValue={values.category} aria-label={t('category')} onChange={submit}>
      <option value="">{t('allCategories')}</option>
      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
    </select>
    {authors.length > 0 && <select className="filter-select" name="author" defaultValue={values.author} aria-label={t('author')} onChange={submit}>
      <option value="">{t('allAuthors')}</option>
      {authors.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
    </select>}
    <select className="filter-per" name="per" defaultValue={values.per} aria-label={t('perPage')} title={t('perPage')} onChange={submit}>
      {['10', '20', '50'].map(n => <option key={n} value={n}>{n} {t('perPage')}</option>)}
    </select>
    <button type="submit" className="button secondary">{t('filter')}</button>
    {hasFilter && <a className="button secondary" href="/dashboard">{t('resetFilters')}</a>}
  </form>;
}
