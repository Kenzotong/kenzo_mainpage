// lib/language.js — the site shows one language at a time (English or
// Chinese). The visitor switches with the button at the bottom left; the
// choice is remembered in this browser. First visit: Chinese if the
// browser prefers Chinese, otherwise English.
import { createContext, createElement, useCallback, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'site.language';
const LanguageContext = createContext({ lang: 'en', setLang: () => {} });

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState('en');

  useEffect(() => {
    let saved = null;
    try { saved = window.localStorage.getItem(STORAGE_KEY); } catch {}
    const initial = saved || (/^zh\b/i.test(navigator.language || '') ? 'zh' : 'en');
    setLangState(initial === 'zh' ? 'zh' : 'en');
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  }, [lang]);

  const setLang = useCallback((next) => {
    setLangState(next);
    try { window.localStorage.setItem(STORAGE_KEY, next); } catch {}
  }, []);

  return createElement(LanguageContext.Provider, { value: { lang, setLang } }, children);
}

// const { lang, setLang, t } = useLanguage();  t('About', '关于') → the text in the current language.
export function useLanguage() {
  const { lang, setLang } = useContext(LanguageContext);
  const t = (en, zh) => (lang === 'zh' && zh ? zh : en);
  return { lang, setLang, t };
}
