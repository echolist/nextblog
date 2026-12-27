import Link from 'next/link';
import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { getTranslation, type Language } from '@/lib/i18n';

async function loadLang(): Promise<Language> {
  try {
    const settings = await prisma.settings.findUnique({ where: { id: 'default' }, select: { siteLanguage: true } });
    return settings?.siteLanguage === 'id' ? 'id' : 'en';
  } catch {
    // the 404 must render even when the database is unreachable
    return 'en';
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const lang = await loadLang();
  return { title: `404 — ${getTranslation(lang, 'notFoundTitle')}`, robots: { index: false, follow: false } };
}

/* The artwork is rebuilt in SVG so the copy stays real HTML — no baked-in text to fight with. */
function Scene() {
  return (
    <svg className="notfound-scene" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="nf-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#090604" />
          <stop offset=".5" stopColor="#2b1d11" />
          <stop offset=".78" stopColor="#7a5127" />
          <stop offset="1" stopColor="#d9a566" />
        </linearGradient>
        <radialGradient id="nf-sun" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#fff0d2" stopOpacity=".95" />
          <stop offset=".4" stopColor="#f6c17c" stopOpacity=".5" />
          <stop offset="1" stopColor="#f6c17c" stopOpacity="0" />
        </radialGradient>
        <filter id="nf-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>
      <rect width="1440" height="900" fill="url(#nf-sky)" />
      <g fill="#ffe7c2">
        <circle cx="182" cy="128" r="1.7" opacity=".8" />
        <circle cx="340" cy="78" r="1.3" opacity=".6" />
        <circle cx="520" cy="164" r="1.9" opacity=".75" />
        <circle cx="700" cy="96" r="1.2" opacity=".5" />
        <circle cx="852" cy="188" r="1.5" opacity=".65" />
        <circle cx="1240" cy="120" r="1.6" opacity=".7" />
        <circle cx="1358" cy="238" r="1.2" opacity=".5" />
        <circle cx="96" cy="296" r="1.3" opacity=".45" />
      </g>
      <circle cx="1010" cy="300" r="300" fill="url(#nf-sun)" />
      <circle cx="1010" cy="300" r="74" fill="#ffedcb" opacity=".88" />
      <path d="M0 618 C 190 585 330 668 560 640 C 800 610 1010 548 1250 600 C 1330 618 1390 628 1440 620 L1440 900 L0 900 Z" fill="#3a2616" opacity=".85" />
      <path d="M0 706 C 230 676 430 760 690 720 C 930 684 1130 654 1440 706 L1440 900 L0 900 Z" fill="#1d120a" />
      <path d="M0 792 C 300 760 520 828 800 796 C 1080 766 1240 754 1440 792 L1440 900 L0 900 Z" fill="#0a0604" />
      <rect width="1440" height="900" filter="url(#nf-grain)" opacity=".22" style={{ mixBlendMode: 'overlay' }} />
    </svg>
  );
}

export default async function NotFound() {
  const lang = await loadLang();
  const t = (key: string) => getTranslation(lang, key);

  let rail: { id: string; label: string; url: string; parentId: string | null }[] = [];
  let suggestions: { id: string; slug: string; title: string }[] = [];
  try {
    [rail, suggestions] = await Promise.all([
      prisma.menuItem.findMany({ orderBy: { order: 'asc' }, select: { id: true, label: true, url: true, parentId: true } }),
      prisma.post.findMany({ where: { status: 'PUBLISHED' }, orderBy: { viewCount: 'desc' }, take: 3, select: { id: true, slug: true, title: true } }),
    ]);
  } catch {
    // no suggestions or rail when the database is unreachable — the page still works
  }

  return (
    <section className="notfound">
      <Scene />
      <div className="notfound-layout">
        <nav className="notfound-rail" aria-label={t('menu')}>
          {rail.map((item) => (
            <Link key={item.id} className={item.parentId ? 'is-sub' : undefined} href={item.url}>{item.label}</Link>
          ))}
          <Link href="/#search">{t('notFoundSearch')}</Link>
        </nav>
        <div className="notfound-body">
          <p className="notfound-code">404</p>
          <h1 className="notfound-title">{t('notFoundTitle')}</h1>
          <p className="notfound-copy">{t('notFoundBody')}</p>
          <div className="notfound-actions">
            <Link className="button" href="/">{t('notFoundHome')}</Link>
          </div>
          {suggestions.length > 0 && (
            <div className="notfound-suggest">
              <p className="notfound-suggest-label">{t('notFoundSuggest')}</p>
              <ul>
                {suggestions.map((post) => (
                  <li key={post.id}><Link href={`/${post.slug}`}>{post.title}</Link></li>
                ))}
              </ul>
            </div>
          )}
          <p className="notfound-note">{t('notFoundNote')}</p>
        </div>
      </div>
    </section>
  );
}
