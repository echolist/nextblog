'use client';
import { useEffect, useRef, useState } from 'react';

type Reply = { id: string; author: string; content: string; date: string };
type Row = { id: string; author: string; content: string; date: string; replies: Reply[] };
type Labels = Record<string, string>;

declare global {
  interface Window {
    turnstile?: { render: (el: HTMLElement, opts: Record<string, unknown>) => string; reset: (id?: string) => void };
  }
}

const fields = ['author', 'email', 'content'] as const;


// One level of replies: the form posts a parentId when a "Reply" button was pressed.
export function CommentSection({ postId, csrfToken, siteKey, comments, labels, errorLabels }: { postId: string; csrfToken: string; siteKey: string; comments: Row[]; labels: Labels; errorLabels: Labels }) {
  const [token, setToken] = useState(csrfToken);
  const [parent, setParent] = useState<{ id: string; author: string } | null>(null);
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [captchaReady, setCaptchaReady] = useState(false);
  const [captchaToken, setCaptchaToken] = useState('');
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!siteKey || !box.current) return;
    const render = () => {
      if (!window.turnstile || !box.current || widget.current) return;
      widget.current = window.turnstile.render(box.current, {
        sitekey: siteKey,
        callback: (t: string) => { setCaptchaToken(t); setCaptchaReady(true); },
        'expired-callback': () => { setCaptchaToken(''); setCaptchaReady(false); },
        'error-callback': () => { setCaptchaToken(''); setCaptchaReady(false); },
      });
    };
    if (window.turnstile) return render();
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.onload = render;
    document.head.appendChild(script);
  }, [siteKey]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const data = new FormData(e.currentTarget);
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId, parentId: parent?.id || null,
          author: data.get('author'), email: data.get('email'), content: data.get('content'),
          website: data.get('website'), // honeypot: hidden from humans
          captcha: captchaToken || data.get('cf-turnstile-response'), // Turnstile's own hidden input in this form
          csrfToken: token,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        setMessage({ kind: 'ok', text: labels.pending });
        form.current?.reset();
        setParent(null);
        if (json.csrfToken) setToken(json.csrfToken);
        window.turnstile?.reset(widget.current || undefined);
        setCaptchaToken('');
        setCaptchaReady(false);
      } else {
        setMessage({ kind: 'error', text: errorLabels[json.error] || errorLabels.error || labels.error });
      }
    } catch {
      setMessage({ kind: 'error', text: errorLabels.error || labels.error });
    } finally {
      setBusy(false);
    }
  }

  return <section className="comments" id="comments" aria-label={labels.title}>
    <h2>{labels.title} <span className="comments-count">{comments.reduce((n, c) => n + 1 + c.replies.length, 0)}</span></h2>
    {!comments.length && <p className="muted">{labels.empty}</p>}
    <ol className="comment-list">
      {comments.map(c => <li key={c.id} className="comment-item">
        <div className="comment-head"><b>{c.author}</b><time>{c.date}</time></div>
        <p className="comment-body">{c.content}</p>
        <button type="button" className="comment-reply-btn" onClick={() => { setParent({ id: c.id, author: c.author }); document.getElementById('comment-form')?.scrollIntoView({ behavior: 'smooth' }); }}>{labels.reply}</button>
        {c.replies.length > 0 && <ol className="comment-replies">
          {c.replies.map(r => <li key={r.id} className="comment-item">
            <div className="comment-head"><b>{r.author}</b><time>{r.date}</time></div>
            <p className="comment-body">{r.content}</p>
          </li>)}
        </ol>}
      </li>)}
    </ol>

    <form id="comment-form" ref={form} className="comment-form" onSubmit={submit}>
      <h3>{labels.formTitle}</h3>
      {parent && <p className="comment-replying">{labels.replyingTo.replace('{name}', parent.author)} <button type="button" onClick={() => setParent(null)}>{labels.cancel}</button></p>}
      <div className="form-grid">
        <label className="field">{labels.name}<input name="author" required minLength={2} maxLength={80} autoComplete="name" /></label>
        <label className="field">{labels.email}<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
      </div>
      <label className="field">{labels.content}<textarea name="content" required minLength={2} maxLength={2000} rows={5} /></label>
      <input className="comment-hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div ref={box} className="comment-captcha" />
      <div className="comment-actions">
        <button type="submit" className="button" disabled={busy || (!!siteKey && !captchaReady)}>{busy ? labels.sending : labels.submit}</button>
        <span className="muted comment-hint">{labels.hint}</span>
      </div>
      {message && <p role={message.kind === 'error' ? 'alert' : 'status'} className={`comment-msg ${message.kind}`}>{message.text}</p>}
    </form>
  </section>;
}
