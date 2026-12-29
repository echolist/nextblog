'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/lib/language-provider';

export function DeletePostButton({ id, label }: { id: string; label: string }) {
  const { t } = useLanguage();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function remove() {
    if (!confirm(t('deletePostConfirm'))) return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch(`/api/posts/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      router.refresh(); // stays on the current URL; the server re-clamps the page if it emptied
    } catch {
      setError(t('unableToDelete'));
      setBusy(false);
    }
  }
  return <>
    <button type="button" className="danger" onClick={remove} disabled={busy}>{label}</button>
    {error && <span role="alert" className="row-error">{error}</span>}
  </>;
}
