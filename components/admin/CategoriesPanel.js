// The category manager in /admin: the list in the website's navigation.
import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { RESERVED_SLUGS, SLUG_PATTERN } from '../../lib/categories';
import { useNotice } from './helpers';

function check({ data, error }) {
  if (error) throw error;
  return data;
}

function slugProblem(slug, categories) {
  if (!slug) return '请填写网址名';
  if (!SLUG_PATTERN.test(slug)) return '网址名只能用小写英文字母、数字和中间的连字符 -，例如 street-photo';
  if (RESERVED_SLUGS.includes(slug)) return `「${slug}」是网站自己用的地址，请换一个`;
  if (categories.some((c) => c.slug === slug)) return '这个网址名已经有了';
  return null;
}

// categories: rows of the categories table, in menu order.
// photoCounts: { slug: number of photos }.
export default function CategoriesPanel({ categories, photoCounts, onChange }) {
  const [busy, setBusy] = useState(false);
  const notice = useNotice();

  const run = async (fn, okText) => {
    setBusy(true);
    try {
      await fn();
      if (okText) notice.ok(okText);
    } catch (e) {
      notice.fail(e);
    }
    await onChange();
    setBusy(false);
  };

  const move = (i, delta) => {
    const list = [...categories];
    [list[i], list[i + delta]] = [list[i + delta], list[i]];
    run(async () => {
      for (const [n, c] of list.entries()) {
        if (c.display_order !== n + 1) {
          check(await supabase.from('categories').update({ display_order: n + 1 }).eq('slug', c.slug));
        }
      }
    }, '顺序已保存');
  };

  return (
    <div>
      {notice.view}
      <AddCategory categories={categories} busy={busy} run={run} />
      <section className="admin-card">
        <h3>分类（{categories.length}）</h3>
        <p className="hint">
          网站左边导航栏里 Work 下面的分类，顺序和这里一样。新分类保存后马上出现在网站上；只有没有照片的分类才能删除。
        </p>
        {categories.length === 0 && <p className="hint">（还没有分类）</p>}
        {categories.map((c, i) => (
          <CategoryRow
            key={c.slug}
            category={c}
            count={photoCounts[c.slug] || 0}
            index={i}
            length={categories.length}
            busy={busy}
            onMove={move}
            run={run}
          />
        ))}
      </section>
    </div>
  );
}

function AddCategory({ categories, busy, run }) {
  const [nameEn, setNameEn] = useState('');
  const [nameZh, setNameZh] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);

  const autoSlug = (en) =>
    en.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const finalSlug = slugTouched ? slug : autoSlug(nameEn);
  const problem = nameEn.trim() ? slugProblem(finalSlug, categories) : null;

  const submit = (e) => {
    e.preventDefault();
    if (!nameEn.trim() || problem) return;
    const order = Math.max(0, ...categories.map((c) => c.display_order)) + 1;
    run(async () => {
      check(
        await supabase.from('categories').insert({
          slug: finalSlug,
          name_en: nameEn.trim(),
          name_zh: nameZh.trim(),
          display_order: order,
        })
      );
      setNameEn('');
      setNameZh('');
      setSlug('');
      setSlugTouched(false);
    }, `已添加「${nameEn.trim()}」`);
  };

  return (
    <form className="admin-card" onSubmit={submit}>
      <h3>添加分类</h3>
      <div className="row category-fields">
        <label>
          英文名
          <input value={nameEn} onChange={(e) => setNameEn(e.target.value)} placeholder="例如：Street" required />
        </label>
        <label>
          中文名（可以不填）
          <input value={nameZh} onChange={(e) => setNameZh(e.target.value)} placeholder="例如：街头" />
        </label>
        <label>
          网址名
          <input
            value={finalSlug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value.trim().toLowerCase());
            }}
            placeholder="street"
          />
        </label>
        <button className="primary" disabled={busy || !nameEn.trim() || !!problem}>添加</button>
      </div>
      <p className={problem ? 'admin-error hint' : 'hint'}>
        {problem || `网页地址会是 www.tongkezhou.com/${finalSlug || '…'}（添加以后不能再改）。`}
      </p>
    </form>
  );
}

function CategoryRow({ category, count, index, length, busy, onMove, run }) {
  const [nameEn, setNameEn] = useState(category.name_en);
  const [nameZh, setNameZh] = useState(category.name_zh || '');
  const dirty = nameEn !== category.name_en || nameZh !== (category.name_zh || '');

  const save = () =>
    run(async () => {
      check(
        await supabase
          .from('categories')
          .update({ name_en: nameEn.trim(), name_zh: nameZh.trim() })
          .eq('slug', category.slug)
      );
    }, '已保存');

  const remove = () => {
    if (!window.confirm(`确定删除分类「${category.name_en}」吗？`)) return;
    run(async () => {
      check(await supabase.from('categories').delete().eq('slug', category.slug));
    }, '已删除');
  };

  return (
    <div className="photo-row">
      <span className="updown">
        <button type="button" title="上移" disabled={busy || index === 0} onClick={() => onMove(index, -1)}>↑</button>
        <button type="button" title="下移" disabled={busy || index === length - 1} onClick={() => onMove(index, 1)}>↓</button>
      </span>
      <div className="photo-fields">
        <div className="row category-fields">
          <label>
            英文名
            <input value={nameEn} onChange={(e) => setNameEn(e.target.value)} />
          </label>
          <label>
            中文名
            <input value={nameZh} onChange={(e) => setNameZh(e.target.value)} />
          </label>
        </div>
        <span className="hint">
          /{category.slug} · {count} 张照片
        </span>
      </div>
      <div className="photo-actions">
        <button className="primary" disabled={busy || !dirty || !nameEn.trim()} onClick={save}>
          {dirty ? '保存' : '已保存'}
        </button>
        <button
          className="danger"
          disabled={busy || count > 0}
          title={count > 0 ? '先把这个分类的照片删掉或移到别的分类' : ''}
          onClick={remove}
        >
          删除
        </button>
      </div>
    </div>
  );
}
