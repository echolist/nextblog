import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getTranslation } from '@/lib/i18n';
import { PopularPosts } from '@/components/popular-posts';

export default async function Home({ searchParams }: { searchParams: Promise<{ page?: string; q?: string }> }) {
  const { page: pageParam, q = '' } = await searchParams;
  const parsedPage = Number(pageParam || 1);
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const take = 6;
  const settings = await prisma.settings.findUnique({ where: { id: 'default' } });
  const where = { status: 'PUBLISHED' as const, OR: [{ title: { contains: q, mode: 'insensitive' as const } }, { content: { contains: q, mode: 'insensitive' as const } }] };
  const [posts, total] = await Promise.all([
    prisma.post.findMany({ where, include: { author: true, category: true }, orderBy: { publishedAt: 'desc' }, skip: (page-1)*take, take }),
    prisma.post.count({ where })
  ]);
  const pages = Math.ceil(total/take);
  const qs = encodeURIComponent(q);
  const lang = (settings?.siteLanguage || 'en') as 'en' | 'id';
  const t = (key: string) => getTranslation(lang, key);
  const fmt = new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-US', { dateStyle: 'medium' });
  const heroMediaUrl = settings?.heroMediaUrl || '';
  const heroMediaType = settings?.heroMediaType || 'image';
  const heroOverlayOpacity = settings?.heroOverlayOpacity ?? 0.5;
  return <>
    <header className="hero-header" style={{ position: 'relative', overflow: 'hidden', marginBottom: '2rem', marginTop: '5px', zIndex: 1 }}>
      {heroMediaUrl && heroMediaType === 'image' && (
        <img
          src={heroMediaUrl}
          alt=""
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            zIndex: 0,
            borderRadius: 0,
          }}
        />
      )}
      {heroMediaUrl && heroMediaType === 'video' && (
        <video
          src={heroMediaUrl}
          autoPlay
          loop
          muted
          playsInline
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            zIndex: 0,
            borderRadius: 0,
          }}
        />
      )}
      {heroMediaUrl && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,' + heroOverlayOpacity + ')',
            zIndex: 1,
            borderRadius: 0,
          }}
        />
      )}
      <div className="container" style={{ position: 'relative', zIndex: 2, paddingTop: '4rem', paddingBottom: '4rem' }}>
        <div style={{ maxWidth: '700px' }}>
          <h1 style={{ color: 'white', fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 800, marginBottom: '1rem', textShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>
            {settings?.homeHeadline || t('homeHeadline')}
          </h1>
          {settings?.homeSubtitle && (
            <p style={{ color: 'white', fontSize: 'clamp(1rem, 2.5vw, 1.25rem)', marginBottom: '2rem', opacity: 0.95, textShadow: '0 1px 4px rgba(0,0,0,0.3)' }}>
              {settings.homeSubtitle}
            </p>
          )}
          <form style={{ display: 'flex', gap: '0.5rem', maxWidth: '380px' }}>
            <input
              name="q"
              defaultValue={q}
              placeholder={t('searchPlaceholder')}
              style={{
                flex: 1,
                padding: '0.75rem 1rem',
                border: 'none',
                borderRadius: 0,
                fontSize: '1rem',
                background: 'rgba(255,255,255,0.95)',
                color: '#1f2937',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              }}
            />
            <button
              type="submit"
              style={{
                padding: '0.75rem 1.5rem',
                background: 'var(--primary)',
                color: 'white',
                border: 'none',
                borderRadius: 0,
                fontSize: '1rem',
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                transition: 'background 0.2s',
              }}
            >
              {t('search')}
            </button>
          </form>
        </div>
      </div>
    </header>
    <div className="page-layout">
      <div>
        <div className="grid">
          {posts.map(p=><article className="card" key={p.id} style={{display:'flex',gap:'1rem',alignItems:'center'}}>
            {p.imageUrl && <img src={p.imageUrl} alt={p.title} style={{width:180,height:100,objectFit:'cover',borderRadius:0,flexShrink:0}} />}
            <div style={{flex:1,minWidth:0}}>
              <p className="muted">{p.category ? <Link href={`/category/${p.category.slug}`}>{p.category.name}</Link> : t('general')} · {p.author.name || p.author.email}{p.publishedAt && ` · ${t('publishedOn')} ${fmt.format(p.publishedAt)}`}</p>
              <h2><Link href={`/${p.slug}`}>{p.title}</Link></h2>
              <p>{p.excerpt || p.content.slice(0,150)}...</p>
              <Link className="button" href={`/${p.slug}`}>{settings?.homeCtaLabel || t('homeCtaLabel')}</Link>
            </div>
          </article>)}
        </div>
        {!posts.length && <p>{t('noPostsFound')}</p>}
        <p>
          {page>1 && <Link className="button secondary" href={`/?page=${page-1}&q=${qs}`}>← {t('previous')}</Link>}
          {' '}
          {page<pages && <Link className="button" href={`/?page=${page+1}&q=${qs}`}>{t('next')} →</Link>}
        </p>
      </div>
      <PopularPosts title={t('popularPosts')} viewsLabel={t('views')} />
    </div>
  </>;
}
