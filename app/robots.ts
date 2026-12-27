import type { MetadataRoute } from 'next';
import { headers } from 'next/headers';
import { getBaseUrl, originFromHeaders } from '@/lib/sitemap-data';

export const dynamic = 'force-dynamic';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const baseUrl = await getBaseUrl(originFromHeaders(await headers()));
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/dashboard', '/login', '/api'] },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
