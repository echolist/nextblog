import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getTranslation, type Language } from '@/lib/i18n';
import { buildPostWhere, listHref, pageList, parsePostListParams } from '@/lib/post-filters';
import { PostFilters } from '@/components/dashboard/post-filters';
import { DeletePostButton } from '@/components/dashboard/delete-post-button';

export const dynamic = 'force-dynamic';

export default async function Dashboard({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await getAuth();
  if (!user) redirect('/login');

  const settings = await prisma.settings.findUnique({ where: { id: 'default' } });
  const lang: Language = settings?.siteLanguage === 'id' ? 'id' : 'en';
  const t = (key: string) => getTranslation(lang, key);
  const isAuthor = user.role === 'AUTHOR';
  const params = parsePostListParams(await searchParams, user.role);
  const where = buildPostWhere(user, params);

  const [total, categories, authors] = await Promise.all([
    prisma.post.count({ where }),
    prisma.category.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } }),
    isAuthor ? Promise.resolve([]) : prisma.user.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true, email: true } }),
  ]);
  const pages = Math.max(1, Math.ceil(total / params.per));
  const page = Math.min(params.page, pages);
  const posts = await prisma.post.findMany({
    where,
    orderBy: { updatedAt: 'desc' },
    skip: (page - 1) * params.per,
    take: params.per,
    include: { author: { select: { name: true, email: true } }, category: { select: { name: true } } },
  });

  const fmt = new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-US', { dateStyle: 'medium' });
  const base = { q: params.q, status: params.status, category: params.category, author: params.author, per: String(params.per) };
  const from = total ? (page - 1) * params.per + 1 : 0;
  const to = Math.min(page * params.per, total);

  return <>
    <section className="card admin-posts">
      <div className="admin-posts-header">
        <div>
          <h1>{t('posts')}</h1>
          <p className="muted">{t('signedInAs')} {user.email} ({user.role})</p>
        </div>
        <Link className="button" href="/dashboard/posts/new">{t('newPost')}</Link>
      </div>

      <PostFilters
        key={`${params.q}|${params.status}|${params.category}|${params.author}|${params.per}`}
        categories={categories}
        authors={authors.map(a => ({ id: a.id, name: a.name || a.email }))}
        values={{ q: params.q, status: params.status, category: params.category, author: params.author, per: String(params.per) }}
      />

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>{t('title')}</th>
              <th>{t('author')}</th>
              <th>{t('category')}</th>
              <th>{t('status')}</th>
              <th>{t('views')}</th>
              <th>{t('date')}</th>
              <th>{t('actions')}</th>
            </tr>
          </thead>
          <tbody>
            {posts.map(p => {
              const date = p.publishedAt ?? p.updatedAt;
              return <tr key={p.id}>
                <td data-label={t('title')}>
                  <Link className="post-title-link" href={`/dashboard/posts/${p.id}`}>{p.title}</Link>
                  <small className="post-slug">/{p.slug}</small>
                </td>
                <td data-label={t('author')}>{p.author.name || p.author.email}</td>
                <td data-label={t('category')}>{p.category?.name || '—'}</td>
                <td data-label={t('status')}><span className={`status-badge status-${p.status.toLowerCase()}`}>{t(p.status.toLowerCase())}</span></td>
                <td data-label={t('views')}>{p.viewCount}</td>
                <td data-label={t('date')}>{fmt.format(date)}</td>
                <td data-label={t('actions')}>
                  <div className="row-actions">
                    <Link className="button secondary" href={`/dashboard/posts/${p.id}`}>{t('edit')}</Link>
                    {p.status === 'PUBLISHED' && <a className="button secondary" href={`/${p.slug}`} target="_blank" rel="noopener noreferrer">{t('view')}</a>}
                    <DeletePostButton id={p.id} label={t('delete')} />
                  </div>
                </td>
              </tr>;
            })}
            {!posts.length && <tr><td className="empty-row" colSpan={7}>{t('noPostsFound')}</td></tr>}
          </tbody>
        </table>
      </div>

      {total > 0 && <nav className="admin-pagination" aria-label={t('posts')}>
        <span className="page-info">
          {t('showingPosts').replace('{from}', String(from)).replace('{to}', String(to)).replace('{total}', String(total))}
        </span>
        <span className="page-numbers">
          {page > 1
            ? <Link className="page-btn" href={listHref(base, { page: page - 1 })} rel="prev">← {t('previous')}</Link>
            : <span className="page-btn disabled">← {t('previous')}</span>}
          {pageList(page, pages).map((n, i) => n === '…'
            ? <span key={`gap-${i}`} className="page-dots">…</span>
            : n === page
              ? <span key={n} className="page-btn current" aria-current="page">{n}</span>
              : <Link key={n} className="page-btn" href={listHref(base, { page: n })}>{n}</Link>)}
          {page < pages
            ? <Link className="page-btn" href={listHref(base, { page: page + 1 })} rel="next">{t('next')} →</Link>
            : <span className="page-btn disabled">{t('next')} →</span>}
        </span>
      </nav>}
    </section>
  </>;
}
