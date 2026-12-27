import type { MetadataRoute } from 'next';
import { getBaseUrl } from '@/lib/sitemap-data';

export const dynamic = 'force-dynamic';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const baseUrl = await getBaseUrl();
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/dashboard', '/login', '/api'] },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
