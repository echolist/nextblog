import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import type { Metadata } from 'next';
import { getTranslation, type Language } from '@/lib/i18n';
import { PopularPosts } from '@/components/popular-posts';
import { renderMarkdown } from '@/lib/markdown';
import { ShareButtons } from '@/components/share-buttons';
import { headers } from 'next/headers';
import { resolveBaseUrl, originFromHeaders } from '@/lib/sitemap-data';
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params,post=await prisma.post.findFirst({where:{slug,status:'PUBLISHED'}});return {title:post?.ogTitle||post?.title,description:post?.ogDescription||post?.metaDescription||undefined,keywords:post?.keywords,alternates:post?.canonicalUrl?{canonical:post.canonicalUrl}:undefined,openGraph:{title:post?.ogTitle||post?.title,description:post?.ogDescription||post?.metaDescription||undefined,images:post?.ogImage?[post.ogImage]:undefined}}}
export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post, settings] = await Promise.all([
    prisma.post.findFirst({ where: { slug, status: 'PUBLISHED' }, include: { author: true, category: true } }),
    prisma.settings.findUnique({ where: { id: 'default' } }),
  ]);
  if (!post) notFound();

  // Increment view count (fire and forget)
  prisma.post.update({ where: { id: post.id }, data: { viewCount: { increment: 1 } } }).catch(() => {});

  const lang: Language = settings?.siteLanguage === 'id' ? 'id' : 'en';
  const t = (key: string) => getTranslation(lang, key);
  const fmt = new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-US', { dateStyle: 'medium' });

  return (
    <div className="container">
      <div className="post-layout">
        <article className="post-single">
          <p className="post-meta">
            {post.category
              ? <Link className="post-badge" href={`/category/${post.category.slug}`}>{post.category.name}</Link>
              : <span className="post-badge">{t('general')}</span>}
            <span>{post.author.name || post.author.email}</span>
            {post.publishedAt && <><span>·</span><span>{t('publishedOn')} {fmt.format(post.publishedAt)}</span></>}
          </p>
          <h1>{post.title}</h1>
          {post.imageUrl && (
            <img className="post-featured" src={post.imageUrl} alt={post.title} />
          )}
          <div className="post-content markdown-body" dangerouslySetInnerHTML={{ __html: renderMarkdown(post.content) }} />
          <ShareButtons
            url={post.canonicalUrl || `${resolveBaseUrl(settings?.siteCanonical, originFromHeaders(await headers()))}/${post.slug}`}
            title={post.title}
            label={t('share')}
          />
          <aside aria-label={t('advertisement')} dangerouslySetInnerHTML={{ __html: settings?.adsenseCode || '' }} />
        </article>
        <PopularPosts title={t('popularPosts')} viewsLabel={t('views')} />
      </div>
    </div>
  );
}
