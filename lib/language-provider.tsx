'use client';
import { createContext, useContext, type ReactNode } from 'react';
import { getTranslation, type Language, type TranslationKey } from './i18n';

const LanguageContext = createContext<{ lang: Language; t: (key: TranslationKey) => string } | null>(null);
export function LanguageProvider({ children, initialLang = 'en' }: { children: ReactNode; initialLang?: Language }) {
  const lang: Language = initialLang === 'id' ? 'id' : 'en';
  return <LanguageContext.Provider value={{ lang, t: key => getTranslation(lang, key) }}>{children}</LanguageContext.Provider>;
}
export function useLanguage() { const context = useContext(LanguageContext); if (!context) throw new Error('useLanguage must be used within a LanguageProvider'); return context; }
