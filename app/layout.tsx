export const dynamic = 'force-dynamic';
import './globals.css'; import Link from 'next/link'; import type { Metadata } from 'next'; import { PublicNav } from '@/components/public-nav'; import { TopLoader } from '@/components/top-loader'; import { prisma } from '@/lib/prisma'; import { getTranslation, type Language } from '@/lib/i18n'; import { LanguageProvider } from '@/lib/language-provider';
export async function generateMetadata(): Promise<Metadata> { const s = await prisma.settings.findUnique({ where: { id: 'default' } }); const title = s?.siteOgTitle || s?.siteTitle || 'Next Blog'; return { title: { default: title, template: `%s | ${title}` }, description: s?.siteOgDescription || s?.siteDescription, keywords: s?.siteKeywords, alternates: s?.siteCanonical ? { canonical: s.siteCanonical } : undefined, openGraph: { title, description: s?.siteOgDescription || s?.siteDescription, images: s?.siteOgImage ? [s.siteOgImage] : undefined } }; }
function MenuTree({ items, parentId }: { items: { id:string; label:string; url:string; parentId:string|null }[]; parentId: string | null }) { const children=items.filter(i=>i.parentId===parentId); return children.length ? <>{children.map(item=><div key={item.id}><Link href={item.url}>{item.label}</Link>{items.some(i=>i.parentId===item.id)&&<div className="menu-submenu"><MenuTree items={items} parentId={item.id}/></div>}</div>)}</> : null; }
export default async function Layout({ children }: { children: React.ReactNode }) {
  const [settings, menu] = await Promise.all([
    prisma.settings.findUnique({ where: { id: 'default' } }),
    prisma.menuItem.findMany({ orderBy: { order: 'asc' }, select: { id: true, label: true, url: true, parentId: true } })
  ]);
  const lang: Language = settings?.siteLanguage === 'id' ? 'id' : 'en';
  const t = (key: string) => getTranslation(lang, key);
  const brand = settings?.siteTitle || 'Next Blog';
  const year = new Date().getFullYear();
  const headerHtml = settings?.headerText || '';
  const footerHtml = (settings?.footerText || `© ${year} ${brand}`)
    .replace(/{year}/g, String(year))
    .replace(/{siteTitle}/g, brand);

  return (
    <html lang={lang}>
      <body style={{ '--primary': settings?.primaryColor, '--secondary': settings?.secondaryColor } as React.CSSProperties}>
        <LanguageProvider initialLang={lang}>
          <TopLoader />
          <header className={settings?.headerStyle === 'compact' ? 'compact' : ''}>
            {headerHtml && <div className="container" dangerouslySetInnerHTML={{ __html: headerHtml }} />}
            <nav className="container">
              <Link className="brand" href="/" title={settings?.siteDescription}>{brand}</Link>
              <PublicNav
                items={menu}
                menuLabel={t('menu')}
                closeLabel={t('closeMenu')}
                toggleLabel={t('toggleSubmenu')}
              />
            </nav>
          </header>
          <main className="site-main">{children}</main>
          <footer>
            <div className="container" dangerouslySetInnerHTML={{ __html: footerHtml }} />
          </footer>
        </LanguageProvider>
      </body>
    </html>
  );
}
