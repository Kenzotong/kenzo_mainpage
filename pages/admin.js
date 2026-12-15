// pages/admin.js — website admin (photos). Only accounts listed in
// admin_users (supabase/photos.sql) can change anything.
import React, { useCallback, useEffect, useState } from 'react';
import Head from 'next/head';
import { supabase } from '../lib/supabase';
import PhotosPanel from '../components/admin/PhotosPanel';
import CategoriesPanel from '../components/admin/CategoriesPanel';
import AboutPanel from '../components/admin/AboutPanel';
import { DEFAULT_CATEGORIES, getCategories } from '../lib/categories';

// The category list and how many photos each has. If the categories table
// does not exist yet (categories.sql not run), falls back to the defaults.
function useCategoryData() {
  const [data, setData] = useState({ categories: null, counts: {}, missingTable: false });
  const reload = useCallback(async () => {
    let categories;
    let missingTable = false;
    try {
      categories = await getCategories();
    } catch (e) {
      console.warn(e);
      categories = DEFAULT_CATEGORIES;
      missingTable = true;
    }
    const { data: rows } = await supabase.from('photos').select('category');
    const counts = {};
    for (const r of rows || []) counts[r.category] = (counts[r.category] || 0) + 1;
    setData({ categories, counts, missingTable });
  }, []);
  return { ...data, reload };
}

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
  const [tab, setTab] = useState('photos');
  const cats = useCategoryData();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user?.id;
  const reloadCategories = cats.reload;
  useEffect(() => {
    if (userId) reloadCategories();
  }, [userId, reloadCategories]);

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
            <span className="row">
              <strong>网站管理</strong>
              <button className={tab === 'photos' ? 'tab active' : 'tab'} onClick={() => setTab('photos')}>照片</button>
              <button className={tab === 'categories' ? 'tab active' : 'tab'} onClick={() => setTab('categories')}>分类</button>
              <button className={tab === 'about' ? 'tab active' : 'tab'} onClick={() => setTab('about')}>关于页</button>
            </span>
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
          {cats.missingTable && (
            <p className="admin-error admin-banner">
              数据库里还没有分类表：请在 Supabase 的 SQL Editor 里运行 supabase/categories.sql。运行之前只能用展会和体育两个分类。
            </p>
          )}
          <main className="admin-main">
            {!cats.categories && <p>加载中…</p>}
            {cats.categories && tab === 'photos' && (
              <PhotosPanel categories={cats.categories} onChange={cats.reload} />
            )}
            {tab === 'about' && <AboutPanel />}
            {cats.categories && tab === 'categories' && (
              <CategoriesPanel categories={cats.categories} photoCounts={cats.counts} onChange={cats.reload} />
            )}
          </main>
        </>
      )}
    </div>
  );
}
