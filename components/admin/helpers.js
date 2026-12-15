import { createElement, useEffect, useState } from 'react';

// Short "saved" / "error" message that fades after a few seconds.
export function useNotice() {
  const [notice, setNotice] = useState(null);
  useEffect(() => {
    if (!notice || notice.sticky) return;
    const t = setTimeout(() => setNotice(null), 3500);
    return () => clearTimeout(t);
  }, [notice]);
  const ok = (text) => setNotice({ text, kind: 'ok' });
  const fail = (e) => {
    console.error(e);
    setNotice({ text: '出错了：' + explain(e), kind: 'error', sticky: true });
  };
  const view =
    notice &&
    createElement(
      'div',
      { className: `admin-notice ${notice.kind}`, onClick: () => setNotice(null) },
      notice.text
    );
  return { ok, fail, view };
}

export function explain(e) {
  const msg = e?.message || String(e);
  if (/row-level security|violates row-level|permission denied|Unauthorized|403/i.test(msg)) {
    return '没有权限（这个账号还不是管理员，或者登录已过期，请重新登录）';
  }
  if (/categories_pkey/i.test(msg)) return '这个网址名已经有了';
  if (/duplicate key/i.test(msg)) return '这个文件已经存在';
  if (/photos_category_fkey/i.test(msg)) return '这个分类下还有照片，先把照片删掉或移到别的分类';
  if (/categories_slug_check/i.test(msg)) return '网址名不能用（只能用小写英文字母、数字和 -，也不能和网站自己的地址重名）';
  if (/site_pages/i.test(msg) && /does not exist|Could not find the table/i.test(msg)) return '数据库里还没有页面内容表，请先在 Supabase 运行 supabase/about.sql';
  if (/Bucket not found/i.test(msg)) return '还没有存放简历的 files 空间，请先在 Supabase 运行 supabase/about.sql';
  if (/mime type .* is not supported/i.test(msg)) return '这种文件类型不能上传';
  if (/relation .*categories.* does not exist|Could not find the table/i.test(msg)) return '数据库里还没有分类表，请先在 Supabase 运行 supabase/categories.sql';
  if (/Failed to fetch|NetworkError|Load failed/i.test(msg)) return '网络连接失败，请再试一次';
  if (/exceeded the maximum allowed size|Payload too large/i.test(msg)) return '文件太大（最大 50MB）';
  return msg;
}
