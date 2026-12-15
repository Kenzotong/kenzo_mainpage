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
  if (/duplicate key/i.test(msg)) return '这个文件已经存在';
  if (/Failed to fetch|NetworkError|Load failed/i.test(msg)) return '网络连接失败，请再试一次';
  if (/exceeded the maximum allowed size|Payload too large/i.test(msg)) return '文件太大（最大 50MB）';
  return msg;
}
