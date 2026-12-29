type ShareTarget = [name: string, href: string];

import React from 'react';

export function ShareButtons({ url, title, label }: { url: string; title: string; label: string }) {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const targets: ShareTarget[] = [
    ['WhatsApp', `https://wa.me/?text=${t}%20${u}`],
    ['Facebook', `https://www.facebook.com/sharer/sharer.php?u=${u}`],
    ['X', `https://twitter.com/intent/tweet?text=${t}&url=${u}`],
    ['Telegram', `https://t.me/share/url?url=${u}&text=${t}`],
    ['LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${u}`],
    ['Email', `mailto:?subject=${t}&body=${u}`],
  ];
  return (
    <div className="share-buttons" aria-label={label}>
      <span className="share-label">{label}</span>
      {targets.map(([name, href]) => (
        <a key={name} href={href} target="_blank" rel="noopener noreferrer">{name}</a>
      ))}
    </div>
  );
}
