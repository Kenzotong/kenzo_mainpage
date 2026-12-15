// The photo manager in /admin: upload, order, edit and delete photos.
import React, { useCallback, useEffect, useState } from 'react';
import { supabase, SUPABASE_URL } from '../../lib/supabase';
import { photoUrl } from '../../lib/imageVariants';
import { uploadPhoto, removePhotoFiles } from '../../lib/upload';
import { useNotice } from './helpers';

// categories (rows of the categories table) → [[slug, label], …]
const labelOf = (c) => (c.name_zh ? `${c.name_zh} ${c.name_en}` : c.name_en);

const visibleIn = (filter) => (p) =>
  filter === 'all' || (filter === 'home' ? p.on_home : p.category === filter);

function check({ data, error }) {
  if (error) throw error;
  return data;
}

async function listPhotos() {
  return check(
    await supabase
      .from('photos')
      .select('*')
      .order('display_order', { ascending: true })
      .order('id', { ascending: true })
  );
}

// Give rows display_order 1, 2, 3… in the order of the array (only the rows
// whose number changes are written).
async function saveOrder(rows) {
  for (const [i, r] of rows.entries()) {
    if (r.display_order !== i + 1) {
      check(await supabase.from('photos').update({ display_order: i + 1 }).eq('id', r.id));
    }
  }
}

export default function PhotosPanel({ categories, onChange }) {
  const CATEGORIES = categories.map((c) => [c.slug, labelOf(c)]);
  const FILTERS = [['all', '全部'], ['home', '首页'], ...categories.map((c) => [c.slug, c.name_zh || c.name_en])];
  const [photos, setPhotos] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [busy, setBusy] = useState(false);
  const notice = useNotice();

  const reload = useCallback(async () => {
    try {
      setPhotos(await listPhotos());
      setLoadError(null);
      onChange?.();
    } catch (e) {
      setLoadError(e);
    }
  }, [onChange]);
  useEffect(() => { reload(); }, [reload]);

  const run = async (fn, okText) => {
    setBusy(true);
    try {
      await fn();
      if (okText) notice.ok(okText);
    } catch (e) {
      notice.fail(e);
    }
    await reload();
    setBusy(false);
  };

  if (loadError) return <p className="admin-error">读取失败：{loadError.message}</p>;
  if (!photos) return <p>加载中…</p>;

  const shown = photos.filter(visibleIn(filter));

  // Swap a photo with its neighbour in the current view, then renumber all.
  const move = (i, delta) => {
    const a = shown[i];
    const b = shown[i + delta];
    if (!a || !b) return;
    const all = [...photos];
    const ia = all.indexOf(a);
    const ib = all.indexOf(b);
    [all[ia], all[ib]] = [all[ib], all[ia]];
    run(() => saveOrder(all), '顺序已保存');
  };

  return (
    <div>
      {notice.view}
      <UploadCard photos={photos} categories={CATEGORIES} busy={busy} setBusy={setBusy} onDone={reload} />

      <section className="admin-card">
        <div className="row spread">
          <h3>照片（{shown.length}）</h3>
          <div className="row">
            {FILTERS.map(([key, label]) => (
              <button key={key} className={filter === key ? 'tab active' : 'tab'} onClick={() => setFilter(key)}>
                {label} {photos.filter(visibleIn(key)).length}
              </button>
            ))}
          </div>
        </div>
        <p className="hint">
          网站上的顺序就是这里的顺序（从上到下 = 从前到后）。首页显示勾了「首页」的照片，每个分类页面显示各自分类的照片。分类在「分类」页里管理。
        </p>
        {shown.length === 0 && <p className="hint">（这里还没有照片）</p>}
        {shown.map((p, i) => (
          <PhotoRow
            key={p.id}
            photo={p}
            index={i}
            length={shown.length}
            busy={busy}
            onMove={move}
            run={run}
            categories={CATEGORIES}
          />
        ))}
      </section>
    </div>
  );
}

function UploadCard({ photos, categories: CATEGORIES, busy, setBusy, onDone }) {
  const [picked, setCategory] = useState(null);
  const category = CATEGORIES.some(([key]) => key === picked) ? picked : CATEGORIES[0]?.[0];
  const [onHome, setOnHome] = useState(true);
  const [uploads, setUploads] = useState([]); // [{ name, step, done, error }]

  const onFiles = async (e) => {
    const files = [...e.target.files];
    e.target.value = '';
    if (!files.length) return;
    setBusy(true);
    const status = files.map((f) => ({ name: f.name, step: '等待中' }));
    setUploads([...status]);
    const update = (i, patch) => {
      status[i] = { ...status[i], ...patch };
      setUploads([...status]);
    };
    // New photos go to the top, in the order they were picked.
    const first = Math.min(1, ...photos.map((p) => p.display_order)) - files.length;
    for (const [i, file] of files.entries()) {
      try {
        const { path, width, height } = await uploadPhoto(file, category, (step) => update(i, { step }));
        check(
          await supabase.from('photos').insert({
            category,
            on_home: onHome,
            display_order: first + i,
            image_path: path,
            width,
            height,
            title: '',
          })
        );
        update(i, { step: '完成 ✓', done: true });
      } catch (err) {
        console.error(err);
        update(i, { step: '失败：' + (err.message || err), error: true });
      }
    }
    await onDone();
    setBusy(false);
  };

  return (
    <section className="admin-card">
      <h3>上传新照片</h3>
      <div className="row">
        <span>分类：</span>
        {CATEGORIES.map(([key, label]) => (
          <label key={key}>
            <input type="radio" name="category" checked={category === key} onChange={() => setCategory(key)} /> {label}
          </label>
        ))}
        <label>
          <input type="checkbox" checked={onHome} onChange={(e) => setOnHome(e.target.checked)} /> 同时显示在首页
        </label>
      </div>
      <p className="hint">
        可以一次选多张。原图原样保存，同时自动生成缩略图（800px）和大图（2400px）给网站用。新照片排在最前面。
      </p>
      <input type="file" accept="image/*" multiple disabled={busy || !category} onChange={onFiles} />
      {uploads.length > 0 && (
        <ul className="upload-list">
          {uploads.map((u, i) => (
            <li key={i} className={u.error ? 'admin-error' : u.done ? 'ok' : ''}>
              {u.name}：{u.step}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function PhotoRow({ photo, index, length, busy, onMove, run, categories: CATEGORIES }) {
  const CATEGORY_NAME = Object.fromEntries(CATEGORIES);
  const [title, setTitle] = useState(photo.title || '');
  const [thumbFailed, setThumbFailed] = useState(false);
  const dirty = title !== (photo.title || '');
  const original = photoUrl(SUPABASE_URL, photo.image_path);

  const update = (fields, okText) =>
    run(async () => check(await supabase.from('photos').update(fields).eq('id', photo.id)), okText);

  const remove = () => {
    if (!window.confirm('确定删除这张照片吗？网站上会消失，Supabase 里的文件也会一起删除。')) return;
    run(async () => {
      check(await supabase.from('photos').delete().eq('id', photo.id));
      await removePhotoFiles(photo.image_path);
    }, '已删除');
  };

  return (
    <div className="photo-row">
      <span className="updown">
        <button type="button" title="上移" disabled={busy || index === 0} onClick={() => onMove(index, -1)}>↑</button>
        <button type="button" title="下移" disabled={busy || index === length - 1} onClick={() => onMove(index, 1)}>↓</button>
      </span>
      <a href={original} target="_blank" rel="noreferrer" title="打开原图">
        <img
          className="photo-thumb"
          src={thumbFailed ? original : photoUrl(SUPABASE_URL, photo.image_path, 'thumb')}
          onError={() => setThumbFailed(true)}
          alt=""
          loading="lazy"
        />
      </a>
      <div className="photo-fields">
        <label>
          说明文字（显示为图片的替代文字，可以不填）
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="例如：IFA Berlin 2025" />
        </label>
        <div className="row">
          <label>
            分类
            <select
              value={photo.category}
              disabled={busy}
              onChange={(e) => update({ category: e.target.value }, `已移到「${CATEGORY_NAME[e.target.value]}」`)}
            >
              {CATEGORIES.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              {!CATEGORY_NAME[photo.category] && <option value={photo.category}>{photo.category}</option>}
            </select>
          </label>
          <label className="inline">
            <input
              type="checkbox"
              checked={photo.on_home}
              disabled={busy}
              onChange={(e) => update({ on_home: e.target.checked }, e.target.checked ? '已放到首页' : '已从首页移除')}
            />
            首页
          </label>
          {photo.width && <span className="hint">{photo.width}×{photo.height}</span>}
        </div>
      </div>
      <div className="photo-actions">
        <button className="primary" disabled={busy || !dirty} onClick={() => update({ title }, '已保存')}>
          {dirty ? '保存' : '已保存'}
        </button>
        <button className="danger" disabled={busy} onClick={remove}>删除</button>
      </div>
    </div>
  );
}
