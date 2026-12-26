import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export async function PopularPosts({ title, viewsLabel }: { title: string; viewsLabel: string }) {
  const posts = await prisma.post.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: { viewCount: 'desc' },
    take: 5,
    select: { id: true, title: true, slug: true, viewCount: true },
  });
  if (!posts.length) return null;
  return (
    <aside className="widget" aria-label={title}>
      <h3 className="widget-title">{title}</h3>
      <ol className="popular-list">
        {posts.map((p, i) => (
          <li key={p.id}>
            <span className="popular-index" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <div>
              <Link className="popular-link" href={`/${p.slug}`}>{p.title}</Link>
              <small className="popular-views">{p.viewCount} {viewsLabel}</small>
            </div>
          </li>
        ))}
      </ol>
    </aside>
  );
}
