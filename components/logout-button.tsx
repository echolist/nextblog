'use client';
import { useRouter } from 'next/navigation'; import { useState } from 'react'; import { useLanguage } from '@/lib/language-provider';
export function LogoutButton() { const router = useRouter(); const { t } = useLanguage(); const [error, setError] = useState('');
  async function logout() { try { const res = await fetch('/api/auth/logout', { method: 'POST' }); if (!res.ok) throw new Error(); setError(''); router.replace('/login'); router.refresh(); } catch { setError(t('logoutFailed')); } }
  return <><button type="button" className="secondary" onClick={logout}>{t('logout')}</button>{error && <span style={{ color: 'red', fontSize: '0.8em' }}>{error}</span>}</>; }
