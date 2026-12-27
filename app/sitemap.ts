import type { MetadataRoute } from 'next';
import { headers } from 'next/headers';
import { getSitemap, originFromHeaders } from '@/lib/sitemap-data';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return (await getSitemap(originFromHeaders(await headers()))).urls;
}
