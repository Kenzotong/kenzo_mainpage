// components/AboutPage.js — About and contact on one page.
// Left half: experience and skills. Right half: portrait, bio, where to
// find me. Every text has an English and a Chinese version; the language
// switch in the navigation picks one.
import React from 'react';
import { useLanguage } from '../lib/language';

const EMAIL = 'kezhou.tong@gmail.com';
const INSTAGRAM = 'https://www.instagram.com/kenzo_tong/';

const BIO = {
  en: 'A photographer living in Germany. Over seven years here I have devoted myself to photography. Whether it is a decisive moment unfolding around me or the wonders of nature, I hope to capture these precious scenes through my lens.',
  zh: '一名旅居德国摄影师，在德国生活七年一直专注于摄影创作。无论是身边发生的决定性瞬间，还是大自然的鬼斧神工，我都希望通过镜头把这些珍贵的画面记录下来。',
};

// [English, Chinese]
const EXPERIENCE = [
  ['2019 BWF World Tour · YONEX German Open', '2019 BWF 世界羽联世界巡回赛 YONEX 德国公开赛'],
  ['2022 Eurobike, Frankfurt', '2022 Eurobike 法兰克福自行车展'],
  ['2022 InnoTrans, Berlin', '2022 InnoTrans 柏林轨道交通展览会'],
  ['2023 BWF World Tour · YONEX German Open', '2023 BWF 世界羽联世界巡回赛 YONEX 德国公开赛'],
  ['2023 Hannover Messe', '2023 Hannover Messe 汉诺威工业展'],
  ['2023 Intersolar Europe, Munich', '2023 Intersolar 慕尼黑光伏展'],
  ['2023 Gamescom, Cologne', '2023 Gamescom 科隆游戏展'],
  ['2023 IFA, Berlin', '2023 IFA 柏林国际电子消费品展览会'],
  ['2024 BWF World Tour · YONEX German Open', '2024 BWF 世界羽联世界巡回赛 YONEX 德国公开赛'],
  ['2024 Hannover Messe', '2024 Hannover Messe 汉诺威工业展'],
  ['2024 IFA, Berlin', '2024 IFA 柏林国际电子消费品展览会'],
  ['2024 InterTabac, Dortmund', '2024 InterTabac 多特蒙德烟草展'],
  ['2024 SPIEL Essen', '2024 SPIEL ESSEN 埃森桌游展'],
  ['2024 Roborock product launch promotional film', '2024 Roborock 石头科技新品发布会宣传片'],
  ['2025 BWF World Tour · YONEX German Open', '2025 BWF 世界羽联世界巡回赛 YONEX 德国公开赛'],
  ['2025 Hannover Messe', '2025 Hannover Messe 汉诺威工业展'],
  ['2025 Intersolar Europe, Munich', '2025 Intersolar 慕尼黑光伏展'],
  ['2025 “Invest in Fujian” Trade Exchange / “Fresh Fujian” Tourism Promotion', '2025 “投资福建”经贸交流会/“清新福建”文旅推介会'],
  ['2025 “Tianfu Granary” Premium Brands Promotion', '2025 “天府粮仓”精品品牌推介会'],
  ['2025 Tongyu Heavy Industries European subsidiary opening ceremony', '2025 通裕重工欧洲子公司揭牌仪式'],
];

const SKILLS = ['Adobe Photoshop', 'Adobe Lightroom', 'Adobe Premiere', 'Final Cut Pro'];

const linkClass = 'text-black underline underline-offset-2 hover:text-neutral-500';

function FindMe({ lang }) {
  const ig = <a href={INSTAGRAM} target="_blank" rel="noreferrer" className={linkClass}>@kenzo_tong</a>;
  const mail = <a href={`mailto:${EMAIL}`} className={linkClass}>{EMAIL}</a>;
  return lang === 'zh' ? (
    <p>可以在 Instagram {ig} / 小红书找到我，或者发邮件到 {mail}。</p>
  ) : (
    <p>You can find me on Instagram {ig} / Xiaohongshu, or email me at {mail}.</p>
  );
}

function Heading({ children }) {
  return <h2 className="text-[13px] font-medium tracking-[0.08em] uppercase text-black mb-3">{children}</h2>;
}

export default function AboutPageContent() {
  const { lang, t } = useLanguage();
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 text-[15px] leading-normal text-neutral-800">
      {/* Right half on large screens; first on phones. */}
      <div className="lg:order-2">
        <img src="/images/Kenzo.jpg" alt="Kenzo Tong" className="block w-full max-w-[520px] h-auto" />
        <div className="max-w-[520px] mt-6 space-y-4">
          <p>{BIO[lang] || BIO.en}</p>
          <FindMe lang={lang} />
        </div>
      </div>

      <div className="lg:order-1">
        <section>
          <Heading>{t('Experience', '活动经验')}</Heading>
          <ul className="space-y-1">
            {EXPERIENCE.map(([en, zh], i) => <li key={i}>{t(en, zh)}</li>)}
          </ul>
        </section>
        <section className="mt-10">
          <Heading>{t('Skills', '技能')}</Heading>
          <ul className="space-y-1">
            {SKILLS.map((s) => <li key={s}>{s}</li>)}
          </ul>
        </section>
      </div>
    </div>
  );
}
