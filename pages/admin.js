// pages/admin.js — website admin (photos). Only accounts listed in
// admin_users (supabase/photos.sql) can change anything.
import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { supabase } from '../lib/supabase';
import PhotosPanel from '../components/admin/PhotosPanel';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) setError(error.message === 'Invalid login credentials' ? '登录失败：邮箱或密码不对' : '登录失败：' + error.message);
    setBusy(false);
  };

  return (
    <form className="admin-login" onSubmit={submit}>
      <h1>网站管理</h1>
      <label>
        邮箱
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
      </label>
      <label>
        密码
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
      </label>
      <button className="primary" disabled={busy}>{busy ? '登录中…' : '登录'}</button>
      {error && <p className="admin-error">{error}</p>}
    </form>
  );
}

export default function AdminPage() {
  const [session, setSession] = useState(undefined); // undefined = still checking
  const [isAdmin, setIsAdmin] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user?.id;
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    supabase.rpc('is_admin').then(({ data, error }) => {
      if (!cancelled) setIsAdmin(!error && data === true);
    });
    return () => { cancelled = true; };
  }, [userId]);

  const signOut = () => {
    setIsAdmin(null);
    supabase.auth.signOut();
  };

  return (
    <div className="admin">
      <Head>
        <title>网站管理 · Kenzo Tong</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      {session === undefined && <p className="admin-main">…</p>}
      {session === null && <Login />}
      {session && (
        <>
          <header className="admin-header">
            <strong>网站管理 · 照片</strong>
            <span className="admin-user">
              <span className="hint">{session.user.email}</span>
              <a href="/" target="_blank" rel="noreferrer">查看网站 ↗</a>
              <button onClick={signOut}>退出</button>
            </span>
          </header>
          {isAdmin === false && (
            <p className="admin-error admin-banner">
              这个账号还没有管理员权限，修改会被拒绝。请在 Supabase 的 SQL Editor 里运行 supabase/photos.sql（最后一段换成这个邮箱）。
            </p>
          )}
          <main className="admin-main">
            <PhotosPanel />
          </main>
        </>
      )}
    </div>
  );
}
