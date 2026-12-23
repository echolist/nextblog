'use client';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useLanguage } from '@/lib/language-provider';
export function SeoFields() { const { t } = useLanguage(); return <fieldset><legend>{t('seo')}</legend>
  <label>{t('metaDescription')}<Textarea name="metaDescription" maxLength={160} rows={3} placeholder={t('metaDescriptionHint')} /></label>
  <label>{t('keywordsLabel')}<Input name="keywords" placeholder={t('keywordsPlaceholder')} /></label>
  <label>{t('canonicalUrl')}<Input name="canonicalUrl" type="url" placeholder={t('canonicalUrlPlaceholder')} /></label>
  <label>{t('ogTitle')}<Input name="ogTitle" /></label><label>{t('ogDescription')}<Textarea name="ogDescription" maxLength={200} rows={3} /></label>
  <label>{t('ogImage')}<Input name="ogImage" type="url" placeholder={t('ogImagePlaceholder')} /></label><p className="muted">{t('previewHelper')}</p>
</fieldset>; }
