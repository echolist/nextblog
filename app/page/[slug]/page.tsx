import {notFound} from 'next/navigation'; import {prisma} from '@/lib/prisma'; import type {Metadata} from 'next'; import {getTranslation,type Language} from '@/lib/i18n'; import {renderMarkdown} from '@/lib/markdown';

export const revalidate = 60;

export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params,page=await prisma.page.findUnique({where:{slug}});return {title:page?.ogTitle||page?.title,description:page?.ogDescription||page?.metaDescription,keywords:page?.keywords,alternates:page?.canonicalUrl?{canonical:page.canonicalUrl}:undefined,openGraph:{title:page?.ogTitle||page?.title,description:page?.ogDescription||page?.metaDescription||undefined,images:page?.ogImage?[page.ogImage]:undefined}}}
export default async function StaticPage({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params;
  const [page,settings]=await Promise.all([prisma.page.findUnique({where:{slug}}),prisma.settings.findUnique({where:{id:'default'}})]);
  if(!page)notFound();
  const lang:Language=settings?.siteLanguage==='id'?'id':'en';
  return <div className="container section-pad">
    <article className="post-single">
      <h1>{page.title}</h1>
      <div className="post-content markdown-body" dangerouslySetInnerHTML={{__html:renderMarkdown(page.content)}}/>
      <aside aria-label={getTranslation(lang,'advertisement')} dangerouslySetInnerHTML={{__html:settings?.adsenseCode||''}}/>
    </article>
  </div>;
}
