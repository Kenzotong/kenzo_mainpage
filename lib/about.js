// lib/about.js — the About page's content. It is stored as one JSON value
// in the Supabase table site_pages (row "about", see supabase/about.sql)
// and edited in /admin → 关于页. Until that row exists the page shows
// DEFAULT_ABOUT.
//
// Texts in contact may contain links written as [label](https://…);
// email addresses become mailto links by themselves.
import { useEffect, useState } from 'react';
import { supabase, SUPABASE_URL } from './supabase';
import { photoUrl, publicUrl } from './imageVariants';

export const FILES_BUCKET = 'files';

const pair = (en, zh) => ({ en, zh });

export const DEFAULT_ABOUT = {
  bio: pair(
    'A photographer living in Germany. Over seven years here I have devoted myself to photography. Whether it is a decisive moment unfolding around me or the wonders of nature, I hope to capture these precious scenes through my lens.',
    '一名旅居德国摄影师，在德国生活七年一直专注于摄影创作。无论是身边发生的决定性瞬间，还是大自然的鬼斧神工，我都希望通过镜头把这些珍贵的画面记录下来。'
  ),
  contact: pair(
    'You can find me on Instagram [@kenzo_tong](https://www.instagram.com/kenzo_tong/) / Xiaohongshu, or email me at kezhou.tong@gmail.com.',
    '可以在 Instagram [@kenzo_tong](https://www.instagram.com/kenzo_tong/) / 小红书找到我，或者发邮件到 kezhou.tong@gmail.com。'
  ),
  experience_title: pair('Experience', '活动经验'),
  experience: [
    pair('2019 BWF World Tour · YONEX German Open', '2019 BWF 世界羽联世界巡回赛 YONEX 德国公开赛'),
    pair('2022 Eurobike, Frankfurt', '2022 Eurobike 法兰克福自行车展'),
    pair('2022 InnoTrans, Berlin', '2022 InnoTrans 柏林轨道交通展览会'),
    pair('2023 BWF World Tour · YONEX German Open', '2023 BWF 世界羽联世界巡回赛 YONEX 德国公开赛'),
    pair('2023 Hannover Messe', '2023 Hannover Messe 汉诺威工业展'),
    pair('2023 Intersolar Europe, Munich', '2023 Intersolar 慕尼黑光伏展'),
    pair('2023 Gamescom, Cologne', '2023 Gamescom 科隆游戏展'),
    pair('2023 IFA, Berlin', '2023 IFA 柏林国际电子消费品展览会'),
    pair('2024 BWF World Tour · YONEX German Open', '2024 BWF 世界羽联世界巡回赛 YONEX 德国公开赛'),
    pair('2024 Hannover Messe', '2024 Hannover Messe 汉诺威工业展'),
    pair('2024 IFA, Berlin', '2024 IFA 柏林国际电子消费品展览会'),
    pair('2024 InterTabac, Dortmund', '2024 InterTabac 多特蒙德烟草展'),
    pair('2024 SPIEL Essen', '2024 SPIEL ESSEN 埃森桌游展'),
    pair('2024 Roborock product launch promotional film', '2024 Roborock 石头科技新品发布会宣传片'),
    pair('2025 BWF World Tour · YONEX German Open', '2025 BWF 世界羽联世界巡回赛 YONEX 德国公开赛'),
    pair('2025 Hannover Messe', '2025 Hannover Messe 汉诺威工业展'),
    pair('2025 Intersolar Europe, Munich', '2025 Intersolar 慕尼黑光伏展'),
    pair('2025 “Invest in Fujian” Trade Exchange / “Fresh Fujian” Tourism Promotion', '2025 “投资福建”经贸交流会/“清新福建”文旅推介会'),
    pair('2025 “Tianfu Granary” Premium Brands Promotion', '2025 “天府粮仓”精品品牌推介会'),
    pair('2025 Tongyu Heavy Industries European subsidiary opening ceremony', '2025 通裕重工欧洲子公司揭牌仪式'),
  ],
  skills_title: pair('Skills', '技能'),
  skills: ['Adobe Photoshop', 'Adobe Lightroom', 'Adobe Premiere', 'Final Cut Pro'].map((s) => pair(s, s)),
  resume_label: pair('Download résumé', '下载简历'),
  portrait_path: null, // path in the "photos" bucket; null = /images/Kenzo.jpg
  resume_path: null,   // path in the "files" bucket; null = /files/Resume.pdf
};

// Fills anything missing (e.g. a field added to the page later) from the defaults.
export function withDefaults(content) {
  return { ...DEFAULT_ABOUT, ...(content || {}) };
}

export async function getAbout() {
  const { data, error } = await supabase.from('site_pages').select('content').eq('slug', 'about').maybeSingle();
  if (error) throw error;
  return withDefaults(data?.content);
}

export async function saveAbout(content) {
  const { error } = await supabase
    .from('site_pages')
    .upsert({ slug: 'about', content, updated_at: new Date().toISOString() });
  if (error) throw error;
}

// Returns { about, status } where status is 'loading' | 'ready'.
// If Supabase cannot be read, the defaults are shown.
// `initial`: the content read at build time, shown until the fresh copy arrives.
export function useAbout(initial) {
  const [state, setState] = useState(
    initial ? { about: withDefaults(initial), status: 'ready' } : { about: null, status: 'loading' }
  );
  useEffect(() => {
    let live = true;
    getAbout()
      .catch((err) => {
        console.warn('About page content could not be loaded; using the defaults.', err);
        return DEFAULT_ABOUT;
      })
      .then((about) => live && setState({ about, status: 'ready' }));
    return () => { live = false; };
  }, []);
  return state;
}

// { src, srcSet, fallback } for the portrait.
export function portraitImage(about) {
  if (!about.portrait_path) return { src: '/images/Kenzo.jpg' };
  const thumb = photoUrl(SUPABASE_URL, about.portrait_path, 'thumb');
  const large = photoUrl(SUPABASE_URL, about.portrait_path, 'large');
  return {
    src: thumb,
    srcSet: `${thumb} 800w, ${large} 2400w`,
    fallback: photoUrl(SUPABASE_URL, about.portrait_path),
  };
}

export function resumeUrl(about) {
  if (!about.resume_path) return '/files/Resume.pdf';
  return publicUrl(SUPABASE_URL, about.resume_path, FILES_BUCKET);
}

// Splits a text into plain strings and links:
//   [label](https://…)  → link    name@example.com → mailto link
// Only http(s) and mailto links are kept; anything else stays text.
export function parseLinks(text) {
  const parts = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)|([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g;
  let last = 0;
  let m;
  while ((m = re.exec(text || ''))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    if (m[3]) {
      parts.push({ label: m[3], href: `mailto:${m[3]}` });
    } else if (/^(https?:|mailto:)/i.test(m[2])) {
      parts.push({ label: m[1], href: m[2] });
    } else {
      parts.push(m[0]);
    }
    last = re.lastIndex;
  }
  if (last < (text || '').length) parts.push(text.slice(last));
  return parts;
}
