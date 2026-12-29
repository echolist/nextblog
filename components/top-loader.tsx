'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

export function TopLoader() {
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);

  // finish when the route actually changes
  useEffect(() => { setLoading(false); }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest('a');
      const href = anchor?.getAttribute('href');
      if (!anchor || !href || anchor.target === '_blank' || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || anchor.hasAttribute('download')) return;
      const next = new URL(href, location.href);
      if (next.origin !== location.origin) return;
      if (next.pathname === location.pathname && next.search === location.search) return;
      setLoading(true);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return <div className={`top-loader${loading ? ' is-loading' : ''}`} role="progressbar" aria-hidden={!loading} aria-label="Loading"><span /></div>;
}
