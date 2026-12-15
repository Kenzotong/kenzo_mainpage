// components/AboutPage.js — portrait, short bio, experience and skills,
// in the language chosen with the switch in the navigation.
import React from 'react';
import { useLanguage } from '../lib/language';

const BIO = {
  en: 'A photographer based in Germany. In seven years of living here I have focused on photography, hoping to capture precious moments through the lens — whether a decisive moment happening around me or the wonders of nature.',
  zh: '一名旅居德国摄影师，在德国生活七年一直专注于摄影创作。无论是身边发生的决定性瞬间，还是大自然的鬼斧神工，我都希望通过镜头把这些珍贵的画面记录下来。',
};

// [English, Chinese]
const EXPERIENCE = [
  ['2019 BWF World Tour · YONEX German Open', '2019 BWF 世界羽联世界巡回赛 YONEX 德国公开赛'],
  ['2022 Eurobike, Frankfurt', '2022 Eurobike 法兰克福自行车展'],
  ['2022 InnoTrans, Berlin', '2022 InnoTrans 柏林轨道交通展览会'],
  ['2023 BWF World Tour · YONEX German Open', '2023 BWF 世界羽联世界巡回赛 YONEX 德国公开赛'],
  ['2023 Hannover Messe', '2023 Hannover Messe 汉诺威工业展'],
  ['2023 Intersolar, Munich', '2023 Intersolar 慕尼黑光伏展'],
  ['2023 Gamescom, Cologne', '2023 Gamescom 科隆游戏展'],
  ['2023 IFA, Berlin', '2023 IFA 柏林国际电子消费品展览会'],
  ['2024 BWF World Tour · YONEX German Open', '2024 BWF 世界羽联世界巡回赛 YONEX 德国公开赛'],
  ['2024 Hannover Messe', '2024 Hannover Messe 汉诺威工业展'],
  ['2024 IFA, Berlin', '2024 IFA 柏林国际电子消费品展览会'],
  ['2024 InterTabac, Dortmund', '2024 InterTabac 多特蒙德烟草展'],
  ['2024 SPIEL ESSEN', '2024 SPIEL ESSEN 埃森桌游展'],
  ['2024 Roborock product launch film', '2024 Roborock 石头科技新品发布会宣传片'],
  ['2025 BWF World Tour · YONEX German Open', '2025 BWF 世界羽联世界巡回赛 YONEX 德国公开赛'],
  ['2025 Hannover Messe', '2025 Hannover Messe 汉诺威工业展'],
  ['2025 Intersolar, Munich', '2025 Intersolar 慕尼黑光伏展'],
  ['2025 "Invest in Fujian" trade exchange / "Fresh Fujian" tourism promotion', '2025 “投资福建”经贸交流会/“清新福建”文旅推介会'],
  ['2025 "Tianfu Granary" premium brands promotion', '2025 “天府粮仓”精品品牌推介会'],
  ['2025 Tongyu Heavy Industry European subsidiary opening ceremony', '2025 通裕重工欧洲子公司揭牌仪式'],
];

const SKILLS = ['Adobe Photoshop', 'Adobe Lightroom', 'Adobe Premiere', 'Final Cut Pro'];

export default function AboutPageContent() {
  const { lang, t } = useLanguage();
  return (
    <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 text-[15px] leading-relaxed text-neutral-800">
      <div className="lg:w-[280px] shrink-0">
        <img src="/images/Kenzo.jpg" alt="Kenzo Tong" className="w-full max-w-[280px] h-auto object-cover mb-6" />
        <p>{BIO[lang] || BIO.en}</p>
      </div>

      <div className="flex-1 max-w-[640px]">
        <section className="mb-10">
          <h2 className="text-[16px] font-semibold text-black mb-4">{t('Experience', '活动经验')}</h2>
          <ul className="space-y-1.5">
            {EXPERIENCE.map(([en, zh]) => <li key={en}>{t(en, zh)}</li>)}
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-[16px] font-semibold text-black mb-4">{t('Skills', '技能')}</h2>
          <ul className="space-y-1.5">
            {SKILLS.map((s) => <li key={s}>{s}</li>)}
          </ul>
        </section>

        <a href="/files/Resume.pdf" download className="text-black underline underline-offset-4 hover:text-neutral-500">
          {t('Download résumé', '下载简历')}
        </a>
      </div>
    </div>
  );
}
