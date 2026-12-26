'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/lib/language-provider';

export default function Login(){
  const [error,setError]=useState('');
  const router=useRouter();
  const {t}=useLanguage();
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    const f=new FormData(e.currentTarget);
    const r=await fetch('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:f.get('email'),password:f.get('password')})});
    if(r.ok){
      const returnTo=new URLSearchParams(window.location.search).get('returnTo')||'';
      const target=returnTo.startsWith('/')&&!returnTo.startsWith('//')?returnTo:'/dashboard';
      router.push(target);
    }
    else setError(t('invalidCredentials'));
  }
  return <div className="container section-pad">
    <div className="card auth-card">
      <h1>{t('loginAdmin')}</h1>
      <form onSubmit={submit}>
        <label>{t('email')}<input required name="email" type="email" autoComplete="email"/></label>
        <label>{t('password')}<input required name="password" type="password" autoComplete="current-password"/></label>
        {error&&<p className="muted">{error}</p>}
        <button type="submit">{t('login')}</button>
      </form>
    </div>
  </div>;
}
