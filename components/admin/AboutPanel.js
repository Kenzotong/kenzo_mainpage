// The About page editor in /admin: every text (English + Chinese), the
// portrait and the résumé PDF. Changes go live when 保存 is clicked.
import React, { useEffect, useState } from 'react';
import { DEFAULT_ABOUT, getAbout, saveAbout, portraitImage, resumeUrl } from '../../lib/about';
import { uploadPhoto, uploadPdf } from '../../lib/upload';
import { useNotice } from './helpers';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function PairFields({ label, value, onChange, multiline, hint }) {
  const Input = multiline ? 'textarea' : 'input';
  return (
    <div className="about-pair">
      <span className="about-label">{label}</span>
      <div className="about-pair-inputs">
        <label>
          English
          <Input rows={multiline ? 4 : undefined} value={value?.en || ''} onChange={(e) => onChange({ ...value, en: e.target.value })} />
        </label>
        <label>
          中文
          <Input rows={multiline ? 4 : undefined} value={value?.zh || ''} onChange={(e) => onChange({ ...value, zh: e.target.value })} />
        </label>
      </div>
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}

// A list of { en, zh } rows: edit, reorder, add, delete.
function PairList({ items, onChange, addLabel }) {
  const set = (i, patch) => onChange(items.map((it, j) => (j === i ? { ...it, ...patch } : it)));
  const move = (i, d) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <div>
      <div className="about-list-head">
        <span />
        <span>English</span>
        <span>中文</span>
        <span />
      </div>
      {items.map((it, i) => (
        <div className="about-list-row" key={i}>
          <span className="updown">
            <button type="button" title="上移" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
            <button type="button" title="下移" disabled={i === items.length - 1} onClick={() => move(i, 1)}>↓</button>
          </span>
          <input value={it.en || ''} onChange={(e) => set(i, { en: e.target.value })} />
          <input value={it.zh || ''} onChange={(e) => set(i, { zh: e.target.value })} />
          <button type="button" className="danger" onClick={() => onChange(items.filter((_, j) => j !== i))}>删除</button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...items, { en: '', zh: '' }])}>+ {addLabel}</button>
    </div>
  );
}

export default function AboutPanel() {
  const [saved, setSaved] = useState(null);
  const [draft, setDraft] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [busy, setBusy] = useState('');
  const notice = useNotice();

  useEffect(() => {
    getAbout()
      .then((a) => { setSaved(a); setDraft(a); })
      .catch((e) => {
        // Table not created yet: edit the defaults; saving explains what to do.
        setLoadError(e);
        setSaved(DEFAULT_ABOUT);
        setDraft(DEFAULT_ABOUT);
      });
  }, []);

  if (!draft) return <p>加载中…</p>;
  const set = (key) => (value) => setDraft((d) => ({ ...d, [key]: value }));
  const dirty = !same(draft, saved);

  const save = async () => {
    setBusy('保存中…');
    try {
      // Drop empty rows before saving.
      const clean = {
        ...draft,
        experience: draft.experience.filter((x) => (x.en || '').trim() || (x.zh || '').trim()),
        skills: draft.skills.filter((x) => (x.en || '').trim() || (x.zh || '').trim()),
      };
      await saveAbout(clean);
      setSaved(clean);
      setDraft(clean);
      setLoadError(null);
      notice.ok('已保存，网站上马上生效');
    } catch (e) {
      notice.fail(e);
    }
    setBusy('');
  };

  const onPortrait = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setBusy('上传照片…');
    try {
      const { path } = await uploadPhoto(file, 'about', (step) => setBusy(step));
      set('portrait_path')(path);
      notice.ok('照片已上传，点「保存」后生效');
    } catch (err) {
      notice.fail(err);
    }
    setBusy('');
  };

  const onResume = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setBusy('上传简历…');
    try {
      set('resume_path')(await uploadPdf(file));
      notice.ok('简历已上传，点「保存」后生效');
    } catch (err) {
      notice.fail(err);
    }
    setBusy('');
  };

  const portrait = portraitImage(draft);

  return (
    <div className="about-editor">
      {notice.view}
      {loadError && (
        <p className="admin-error">
          读取失败：{loadError.message}。如果是第一次使用，请先在 Supabase 的 SQL Editor 里运行 supabase/about.sql。下面显示的是网站当前的默认内容。
        </p>
      )}

      <section className="admin-card">
        <h3>右边：照片、简介、联系方式</h3>
        <div className="row about-portrait">
          <img src={portrait.src} alt="" className="photo-thumb" onError={(e) => portrait.fallback && (e.currentTarget.src = portrait.fallback)} />
          <label>
            换一张照片
            <input type="file" accept="image/*" disabled={!!busy} onChange={onPortrait} />
          </label>
        </div>
        <PairFields label="个人简介" value={draft.bio} onChange={set('bio')} multiline />
        <PairFields
          label="联系方式"
          value={draft.contact}
          onChange={set('contact')}
          multiline
          hint="链接这样写：[显示的文字](https://网址)，例如 [@kenzo_tong](https://www.instagram.com/kenzo_tong/)。邮箱地址会自动变成可以点的链接。"
        />
      </section>

      <section className="admin-card">
        <h3>左边：活动经验</h3>
        <PairFields label="标题" value={draft.experience_title} onChange={set('experience_title')} />
        <PairList items={draft.experience} onChange={set('experience')} addLabel="添加一条经历" />
      </section>

      <section className="admin-card">
        <h3>左边：技能</h3>
        <PairFields label="标题" value={draft.skills_title} onChange={set('skills_title')} />
        <PairList items={draft.skills} onChange={set('skills')} addLabel="添加一项技能" />
      </section>

      <section className="admin-card">
        <h3>左边最下面：下载简历</h3>
        <PairFields label="链接文字" value={draft.resume_label} onChange={set('resume_label')} />
        <div className="row">
          <a href={resumeUrl(draft)} target="_blank" rel="noreferrer">查看当前简历 ↗</a>
          <label>
            上传新的简历（PDF）
            <input type="file" accept="application/pdf" disabled={!!busy} onChange={onResume} />
          </label>
        </div>
      </section>

      <div className="about-savebar">
        <span className="hint">{busy || (dirty ? '有还没保存的修改' : '所有修改都已保存')}</span>
        <button type="button" disabled={!!busy || !dirty} onClick={() => setDraft(saved)}>撤销修改</button>
        <button type="button" className="primary" disabled={!!busy || !dirty} onClick={save}>保存</button>
      </div>
    </div>
  );
}
