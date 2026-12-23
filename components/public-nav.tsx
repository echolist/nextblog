'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';

type MenuItem = { id: string; label: string; url: string; parentId: string | null };

type PublicNavProps = {
  items: MenuItem[];
  dashboardLabel: string;
  menuLabel: string;
  closeLabel: string;
  toggleLabel: string;
};

function MenuItemNode({ item, items, toggleLabel }: { item: MenuItem; items: MenuItem[]; toggleLabel: string }) {
  const hasChildren = items.some(i => i.parentId === item.id);
  const [open, setOpen] = useState(false);
  useEffect(() => { const close = () => setOpen(false); window.addEventListener('public-nav-close-submenus', close); return () => window.removeEventListener('public-nav-close-submenus', close); }, []);
  return <div className="menu-item-group"><div className="menu-item-row"><Link href={item.url}>{item.label}</Link>{hasChildren && <button type="button" aria-expanded={open} aria-controls={`submenu-${item.id}`} className="menu-toggle" aria-label={toggleLabel.replace('{label}', item.label)} onClick={() => setOpen(value => !value)}>▾</button>}</div>{hasChildren && <div id={`submenu-${item.id}`} className={`menu-submenu${open ? ' is-open' : ''}`}><MenuTree items={items} parentId={item.id} toggleLabel={toggleLabel} /></div>}</div>;
}
export function MenuTree({ items, parentId, toggleLabel }: { items: MenuItem[]; parentId: string | null; toggleLabel: string }) {
  const children = items.filter(i => i.parentId === parentId);
  return children.length ? <div className="menu-level">{children.map(item => <MenuItemNode key={item.id} item={item} items={items} toggleLabel={toggleLabel} />)}</div> : null;
}
export function PublicNav({ items, dashboardLabel, menuLabel, closeLabel, toggleLabel }: PublicNavProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  useEffect(() => { const close = (event: KeyboardEvent) => { if (event.key === 'Escape') { setDrawerOpen(false); window.dispatchEvent(new Event('public-nav-close-submenus')); } }; document.addEventListener('keydown', close); return () => document.removeEventListener('keydown', close); }, []);
  return <><button type="button" className="nav-menu-button" aria-expanded={drawerOpen} aria-controls="public-navigation" onClick={() => setDrawerOpen(value => !value)}>{menuLabel}</button><div className={`nav-drawer${drawerOpen ? ' is-open' : ''}`} id="public-navigation"><button type="button" className="nav-close" aria-label={closeLabel} onClick={() => setDrawerOpen(false)}>×</button><div className="menu"><MenuTree items={items} parentId={null} toggleLabel={toggleLabel} /><Link href="/dashboard">{dashboardLabel}</Link></div></div>{drawerOpen && <button type="button" className="nav-overlay" aria-label={closeLabel} onClick={() => setDrawerOpen(false)} />}</>;
}
