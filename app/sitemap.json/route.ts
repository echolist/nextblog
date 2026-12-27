import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { getSitemap, originFromHeaders } from '@/lib/sitemap-data';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { baseUrl, urls } = await getSitemap(originFromHeaders(await headers()));
  return NextResponse.json({ baseUrl, urls: urls.map(({ url, ...rest }) => ({ loc: url, ...rest })) });
}
