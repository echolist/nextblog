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
    <aside className="card">
      <h3>{title}</h3>
      <ol style={{ paddingLeft: '1.25rem', margin: 0 }}>
        {posts.map((p, i) => (
          <li key={p.id} style={{ marginBottom: '.5rem' }}>
            <Link href={`/${p.slug}`}>{p.title}</Link>
            <small className="muted" style={{ display: 'block' }}>{p.viewCount} {viewsLabel}</small>
          </li>
        ))}
      </ol>
    </aside>
  );
}
