import { NextRequest, NextResponse } from 'next/server';
import { getAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const settings = await prisma.settings.findUnique({ where: { id: 'default' } });
    return NextResponse.json(settings);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const user = await getAuth();
  if (user?.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { siteTitle, siteDescription, primaryColor, secondaryColor, headerText, footerText, homeHeadline, homeSubtitle, homeCtaLabel, homeCtaUrl, siteKeywords, siteCanonical, siteOgTitle, siteOgDescription, siteOgImage, adsenseCode, siteLanguage, heroMediaUrl, heroMediaType, heroOverlayOpacity } = await req.json();
    const settings = await prisma.settings.update({
      where: { id: 'default' },
      data: { siteTitle, siteDescription, primaryColor, secondaryColor, headerText, footerText, homeHeadline, homeSubtitle, homeCtaLabel, homeCtaUrl, siteKeywords, siteCanonical, siteOgTitle, siteOgDescription, siteOgImage, adsenseCode, siteLanguage, heroMediaUrl, heroMediaType, heroOverlayOpacity: Number(heroOverlayOpacity) },
    });
    return NextResponse.json(settings);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
  }
}
