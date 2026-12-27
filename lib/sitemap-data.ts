import type { MetadataRoute } from 'next';
import { prisma } from './prisma';

// ponytail: siteCanonical wins verbatim (trailing slash trimmed); otherwise derive from the request host so it works on any domain without config.
export function resolveBaseUrl(canonical?: string | null, reqOrigin?: string | null): string {
  const raw = (canonical || '').trim() || (process.env.NEXT_PUBLIC_SITE_URL || '').trim() || (reqOrigin || '').trim() || 'http://localhost:3000';
  return raw.replace(/\/+$/, '');
}

export function originFromHeaders(h: Pick<Headers, 'get'>): string {
  const host = h.get('x-forwarded-host') || h.get('host');
  if (!host) return '';
  const proto = h.get('x-forwarded-proto') || 'https';
  return `${proto.split(',')[0].trim()}://${host.split(',')[0].trim()}`;
}

export async function getBaseUrl(reqOrigin?: string | null): Promise<string> {
  const settings = await prisma.settings.findUnique({ where: { id: 'default' }, select: { siteCanonical: true } });
  return resolveBaseUrl(settings?.siteCanonical, reqOrigin);
}

const newest = (rows: { updatedAt: Date }[]) =>
  rows.length ? new Date(Math.max(...rows.map(r => r.updatedAt.getTime()))) : undefined;

export async function getSitemap(reqOrigin?: string | null): Promise<{ baseUrl: string; urls: MetadataRoute.Sitemap }> {
  const [baseUrl, posts, pages, categories] = await Promise.all([
    getBaseUrl(reqOrigin),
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
