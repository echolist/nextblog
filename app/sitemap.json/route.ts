import { NextResponse } from 'next/server';
import { getSitemap } from '@/lib/sitemap-data';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { baseUrl, urls } = await getSitemap();
  return NextResponse.json({ baseUrl, urls: urls.map(({ url, ...rest }) => ({ loc: url, ...rest })) });
}
