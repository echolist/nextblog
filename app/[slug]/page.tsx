import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import type { Metadata } from 'next';
import { getTranslation, type Language } from '@/lib/i18n';
import { PopularPosts } from '@/components/popular-posts';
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
    <div className="page-layout">
      <article className="card">
        <p className="muted">
          {post.category ? <Link href={`/category/${post.category.slug}`}>{post.category.name}</Link> : t('general')} ·
          {post.author.name || post.author.email}
          {post.publishedAt && ` · ${t('publishedOn')} ${fmt.format(post.publishedAt)}`}
        </p>
        <h1>{post.title}</h1>
        {post.imageUrl && (
          <img src={post.imageUrl} alt={post.title} style={{ maxWidth: '100%', height: 'auto', borderRadius: 0, marginBottom: '1rem' }} />
        )}
        <div style={{ whiteSpace: 'pre-wrap' }}>{post.content}</div>
        <aside aria-label={t('advertisement')} dangerouslySetInnerHTML={{ __html: settings?.adsenseCode || '' }} />
      </article>
      <PopularPosts title={t('popularPosts')} viewsLabel={t('views')} />
    </div>
  );
}
