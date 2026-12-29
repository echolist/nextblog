'use client';
import { useEffect, useState, useCallback } from 'react';
import { useLanguage } from '@/lib/language-provider';

type Comment = {
  id: string; parentId: string | null; author: string; email: string; content: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED'; createdAt: string;
  post: { id: string; title: string; slug: string };
  parent: { author: string } | null;
};
type Counts = Record<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED', number>;

const TABS = ['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const;

export default function CommentsAdminPage() {
  const { t } = useLanguage();
  const [tab, setTab] = useState<(typeof TABS)[number]>('PENDING');
  const [comments, setComments] = useState<Comment[]>([]);
  const [counts, setCounts] = useState<Counts>({ ALL: 0, PENDING: 0, APPROVED: 0, REJECTED: 0 });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (status: string) => {
    setLoading(true);
    const res = await fetch(`/api/comments/moderate${status === 'ALL' ? '' : `?status=${status}`}`);
    if (res.ok) {
      const data = await res.json();
      setComments(data.comments);
      setCounts(data.counts);
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(tab); }, [tab, load]);

  async function setStatus(id: string, status: 'APPROVED' | 'REJECTED') {
    const res = await fetch('/api/comments/moderate', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) });
    setMessage(res.ok ? t('commentSaved') : t('unableToSave'));
    if (res.ok) load(tab);
  }

  async function remove(id: string) {
    if (!confirm(t('deleteCommentConfirm'))) return;
    const res = await fetch('/api/comments/moderate', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    setMessage(res.ok ? t('commentDeleted') : t('unableToDelete'));
    if (res.ok) load(tab);
  }

  return <section className="card admin-comments">
    <div className="admin-posts-header">
      <div>
        <h1>{t('moderation')}</h1>
        <p className="muted">{t('commentHint')}</p>
      </div>
    </div>

    <div className="comment-tabs" role="tablist">
      {TABS.map(s => <button key={s} type="button" role="tab" aria-selected={tab === s} className={`comment-tab${tab === s ? ' is-active' : ''}`} onClick={() => setTab(s)}>
        {s === 'ALL' ? t('allComments') : t(s.toLowerCase() as 'pending' | 'approved' | 'rejected')}
        <span className="comment-tab-count">{counts[s]}</span>
      </button>)}
    </div>

    <p aria-live="polite" className="muted">{message}</p>

    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>{t('author')}</th>
            <th>{t('comment')}</th>
            <th>{t('post')}</th>
            <th>{t('status')}</th>
            <th>{t('date')}</th>
            <th>{t('actions')}</th>
          </tr>
        </thead>
        <tbody>
          {comments.map(c => <tr key={c.id}>
            <td data-label={t('author')}>
              <b>{c.author}</b>
              <small className="post-slug">{c.email}</small>
            </td>
            <td data-label={t('comment')} className="comment-cell">
              {c.parent && <small className="comment-parent">↪ {t('commentReply')} {c.parent.author}</small>}
              <span className="comment-text">{c.content}</span>
            </td>
            <td data-label={t('post')}><a href={`/${c.post.slug}`} target="_blank" rel="noopener noreferrer">{c.post.title}</a></td>
            <td data-label={t('status')}><span className={`status-badge status-${c.status.toLowerCase()}`}>{t(c.status.toLowerCase() as 'pending' | 'approved' | 'rejected')}</span></td>
            <td data-label={t('date')}>{new Date(c.createdAt).toLocaleString()}</td>
            <td data-label={t('actions')}>
              <div className="row-actions">
                {c.status !== 'APPROVED' && <button type="button" className="button" onClick={() => setStatus(c.id, 'APPROVED')}>{t('approve')}</button>}
                {c.status !== 'REJECTED' && <button type="button" className="button secondary" onClick={() => setStatus(c.id, 'REJECTED')}>{t('reject')}</button>}
                <button type="button" className="button danger" onClick={() => remove(c.id)}>{t('delete')}</button>
              </div>
            </td>
          </tr>)}
          {!comments.length && <tr><td className="empty-row" colSpan={6}>{loading ? '…' : t('noComments')}</td></tr>}
        </tbody>
      </table>
    </div>
  </section>;
}
