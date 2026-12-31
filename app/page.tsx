import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getTranslation } from '@/lib/i18n';
import { PopularPosts } from '@/components/popular-posts';

export const revalidate = 60;

export default async function Home({ searchParams }: { searchParams: Promise<{ page?: string; q?: string }> }) {
  const { page: pageParam, q = '' } = await searchParams;
  const parsedPage = Number(pageParam || 1);
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const take = 6;
  const settings = await prisma.settings.findUnique({ where: { id: 'default' } });
  const where = { status: 'PUBLISHED' as const, OR: [{ title: { contains: q, mode: 'insensitive' as const } }, { content: { contains: q, mode: 'insensitive' as const } }] };
  const [posts, total] = await Promise.all([
    prisma.post.findMany({ where, include: { author: true, category: true }, orderBy: { publishedAt: 'desc' }, skip: (page - 1) * take, take }),
    prisma.post.count({ where })
  ]);
  const pages = Math.ceil(total / take);
  const qs = encodeURIComponent(q);
  const lang = (settings?.siteLanguage || 'en') as 'en' | 'id';
  const t = (key: string) => getTranslation(lang, key);
  const fmt = new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-US', { dateStyle: 'medium' });
  const heroMediaUrl = settings?.heroMediaUrl || '';
  const heroMediaType = settings?.heroMediaType || 'image';
  const heroOverlayOpacity = settings?.heroOverlayOpacity ?? 0.5;

  return <>
    <section className="hero" id="search" style={{ '--hero-opacity': heroOverlayOpacity } as React.CSSProperties}>
      {heroMediaUrl && heroMediaType === 'image' && (
        <img className="hero-media" src={heroMediaUrl} alt="" />
      )}
      {heroMediaUrl && heroMediaType === 'video' && (
        <video className="hero-media" src={heroMediaUrl} autoPlay loop muted playsInline />
      )}
      {heroMediaUrl && <div className="hero-overlay" aria-hidden="true" />}
      <div className="container hero-inner">
        <h1>{settings?.homeHeadline || t('homeHeadline')}</h1>
        {settings?.homeSubtitle && <p>{settings.homeSubtitle}</p>}
        <form className="hero-search" role="search">
          <input name="q" defaultValue={q} placeholder={t('searchPlaceholder')} aria-label={t('searchPlaceholder')} />
          <button type="submit">{t('search')}</button>
        </form>
      </div>
    </section>

    <div className="container home-body">
      <div className="content-grid">
        <div>
          <div className="post-grid">
            {posts.map(p => (
              <article className="post-card" key={p.id}>
                {p.imageUrl && <img className="post-card-media" src={p.imageUrl} alt={p.title} loading="lazy" />}
                <div className="post-card-body">
                  {p.category
                    ? <Link className="post-badge" href={`/category/${p.category.slug}`}>{p.category.name}</Link>
                    : <span className="post-badge">{t('general')}</span>}
                  <h2><Link href={`/${p.slug}`}>{p.title}</Link></h2>
                  <p className="post-meta">
                    <span>{p.author.name || p.author.email}</span>
                    {p.publishedAt && <><span>·</span><span>{fmt.format(p.publishedAt)}</span></>}
                  </p>
                  <p className="post-excerpt">{p.excerpt || p.content.slice(0, 150)}...</p>
                  <Link className="post-readmore" href={`/${p.slug}`}>{settings?.homeCtaLabel || t('homeCtaLabel')} →</Link>
                </div>
              </article>
            ))}
          </div>
          {!posts.length && <p className="muted">{t('noPostsFound')}</p>}
          {(page > 1 || page < pages) && (
            <nav className="pagination" aria-label="Pagination">
              {page > 1 && <Link className="button secondary" href={`/?page=${page - 1}&q=${qs}`}>← {t('previous')}</Link>}
              {page < pages && <Link className="button" href={`/?page=${page + 1}&q=${qs}`}>{t('next')} →</Link>}
            </nav>
          )}
        </div>
        <PopularPosts title={t('popularPosts')} viewsLabel={t('views')} />
      </div>
    </div>
  </>;
}
