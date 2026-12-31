import Link from 'next/link';
import { redirect } from 'next/navigation';
import { LogoutButton } from '@/components/logout-button';
import { getAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getTranslation } from '@/lib/i18n';
import { LanguageProvider } from '@/lib/language-provider';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuth();
  if (!user) redirect('/login');
  const settings = await prisma.settings.findUnique({ where: { id: 'default' } });
  const lang = (settings?.siteLanguage || 'en') as 'en' | 'id';
  const t = (key: string) => getTranslation(lang, key);

  return (
    <LanguageProvider initialLang={lang}>
      <nav className="dashboard-nav" aria-label="Dashboard navigation">
        <Link href="/dashboard">{t('dashboard')}</Link>
        <Link href="/dashboard/posts/new">{t('newPost')}</Link>
        {user.role !== 'AUTHOR' && <Link href="/dashboard/categories">{t('categories')}</Link>}
        {user.role !== 'AUTHOR' && <Link href="/dashboard/comments">{t('comments')}</Link>}
        {user.role === 'ADMIN' && <><Link href="/dashboard/menu">{t('menu')}</Link><Link href="/dashboard/settings">{t('settings')}</Link></>}
        <LogoutButton />
      </nav>
      <div className="container dashboard-container">{children}</div>
    </LanguageProvider>
  );
}
