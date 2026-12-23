import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { getTranslation } from '@/lib/i18n';
import { PopularPosts } from '@/components/popular-posts';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> };

export async function generateMetadata({ params }: Pick<Props, 'params'>): Promise<Metadata> {
  const { slug } = await params;
  const [category, settings] = await Promise.all([prisma.category.findUnique({ where: { slug } }), prisma.settings.findUnique({ where: { id: 'default' } })]);
  if (!category) return {};
  const lang = settings?.siteLanguage === 'id' ? 'id' : 'en';
  return { title: category.name, description: `${getTranslation(lang, 'publishedPostsIn')} ${category.name}` };
}

export default async function CategoryArchive({ params, searchParams }: Props) {
  const [{ slug }, { page: pageParam }] = await Promise.all([params, searchParams]);
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) notFound();

  const parsedPage = Number(pageParam || 1);
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const take = 6;
  const where = { categoryId: category.id, status: 'PUBLISHED' as const };
  const [posts, total, settings] = await Promise.all([
    prisma.post.findMany({ where, include: { author: true, category: true }, orderBy: { publishedAt: 'desc' }, skip: (page - 1) * take, take }),
    prisma.post.count({ where }),
    prisma.settings.findUnique({ where: { id: 'default' } }),
  ]);
  const pages = Math.ceil(total / take);
  const lang = (settings?.siteLanguage || 'en') as 'en' | 'id';
  const t = (key: string) => getTranslation(lang, key);
    const fmt = new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-US', { dateStyle: 'medium' });
    const baseUrl = `/category/${category.slug}`;

    return <>
        <section className="card"><h1>{category.name}</h1></section>
        <div className="page-layout">
          <div>
            <div className="grid">
              {posts.map(post => <article className="card" key={post.id} style={{display:'flex',gap:'1rem',alignItems:'center'}}>
                {post.imageUrl && <img src={post.imageUrl} alt={post.title} style={{width:180,height:100,objectFit:'cover',borderRadius:0,flexShrink:0}} />}
                <div style={{flex:1,minWidth:0}}>
                  <p className="muted">{post.author.name || post.author.email}{post.publishedAt && ` · ${t('publishedOn')} ${fmt.format(post.publishedAt)}`}</p>
                  <h2><Link href={`/${post.slug}`}>{post.title}</Link></h2>
                  <p>{post.excerpt || post.content.slice(0, 150)}...</p>
                  <Link className="button" href={`/${post.slug}`}>{settings?.homeCtaLabel || t('homeCtaLabel')}</Link>
                </div>
              </article>)}
            </div>
            {!posts.length && <p>{t('noPostsFound')}</p>}
            <p>
              {page > 1 && <Link className="button secondary" href={`${baseUrl}?page=${page - 1}`}>← {t('previous')}</Link>}
              {' '}
              {page < pages && <Link className="button" href={`${baseUrl}?page=${page + 1}`}>{t('next')} →</Link>}
            </p>
          </div>
          <PopularPosts title={t('popularPosts')} viewsLabel={t('views')} />
        </div>
    </>;
}
