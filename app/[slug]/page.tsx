import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import type { Metadata } from 'next';
import { getTranslation, type Language } from '@/lib/i18n';
import { PopularPosts } from '@/components/popular-posts';
import { renderMarkdown } from '@/lib/markdown';
import { ShareButtons } from '@/components/share-buttons';
import { CommentSection } from '@/components/comment-section';
import { buildCommentTree } from '@/lib/comments';
import { createCsrfToken } from '@/lib/csrf';
import { headers } from 'next/headers';
import { resolveBaseUrl, originFromHeaders } from '@/lib/sitemap-data';

export const revalidate = 60;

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

  // Only APPROVED comments are ever queried for the public page; PENDING/REJECTED stay hidden.
  const rows = await prisma.comment.findMany({
    where: { postId: post.id, status: 'APPROVED' },
    orderBy: { createdAt: 'asc' },
    select: { id: true, parentId: true, author: true, content: true, createdAt: true },
  });
  const comments = buildCommentTree(rows).map(c => ({
    id: c.id, author: c.author, content: c.content, date: fmt.format(new Date(c.createdAt)),
    replies: c.replies.map(r => ({ id: r.id, author: r.author, content: r.content, date: fmt.format(new Date(r.createdAt)) })),
  }));
  const labels = {
    title: t('comments'), empty: t('commentsEmpty'), reply: t('commentReply'), formTitle: t('commentFormTitle'),
    replyingTo: t('commentReplyingTo'), cancel: t('cancel'), name: t('commentName'), email: t('commentEmail'),
    content: t('commentContent'), hint: t('commentHint'), submit: t('commentSubmit'), sending: t('commentSending'),
    pending: t('commentPending'), error: t('commentError'),
  };
  const errorLabels = {
    tooFast: t('commentErrTooFast'), csrf: t('commentErrCsrf'), rateLimited: t('commentErrRate'), captcha: t('commentErrCaptcha'),
    invalidAuthor: t('commentErrInvalidAuthor'), invalidEmail: t('commentErrInvalidEmail'), invalidContent: t('commentErrInvalidContent'), error: t('commentError'),
  };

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
          <CommentSection
            postId={post.id}
            csrfToken={createCsrfToken(post.id)}
            siteKey={process.env.TURNSTILE_SITE_KEY || ''}
            comments={comments}
            labels={labels}
            errorLabels={errorLabels}
          />
        </article>
        <PopularPosts title={t('popularPosts')} viewsLabel={t('views')} />
      </div>
    </div>
  );
}
