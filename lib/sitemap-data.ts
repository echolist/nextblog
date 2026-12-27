import type { MetadataRoute } from 'next';
import { prisma } from './prisma';

// ponytail: siteCanonical is used verbatim as the base (trailing slash trimmed); switch to new URL(...).origin if subpath installs ever matter.
export function resolveBaseUrl(canonical?: string | null): string {
  const raw = (canonical || '').trim() || (process.env.NEXT_PUBLIC_SITE_URL || '').trim() || 'http://localhost:3000';
  return raw.replace(/\/+$/, '');
}

export async function getBaseUrl(): Promise<string> {
  const settings = await prisma.settings.findUnique({ where: { id: 'default' }, select: { siteCanonical: true } });
  return resolveBaseUrl(settings?.siteCanonical);
}

const newest = (rows: { updatedAt: Date }[]) =>
  rows.length ? new Date(Math.max(...rows.map(r => r.updatedAt.getTime()))) : undefined;

export async function getSitemap(): Promise<{ baseUrl: string; urls: MetadataRoute.Sitemap }> {
  const [baseUrl, posts, pages, categories] = await Promise.all([
    getBaseUrl(),
    prisma.post.findMany({ where: { status: 'PUBLISHED' }, select: { slug: true, updatedAt: true } }),
    prisma.page.findMany({ where: { status: 'PUBLISHED' }, select: { slug: true, updatedAt: true } }),
    prisma.category.findMany({ select: { slug: true } }),
  ]);
  const urls: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: newest([...posts, ...pages]), changeFrequency: 'daily', priority: 1 },
    ...posts.map(p => ({ url: `${baseUrl}/${p.slug}`, lastModified: p.updatedAt, changeFrequency: 'weekly' as const, priority: 0.8 })),
    ...pages.map(p => ({ url: `${baseUrl}/page/${p.slug}`, lastModified: p.updatedAt, changeFrequency: 'monthly' as const, priority: 0.6 })),
    ...categories.map(c => ({ url: `${baseUrl}/category/${c.slug}`, changeFrequency: 'weekly' as const, priority: 0.5 })),
  ];
  return { baseUrl, urls };
}
