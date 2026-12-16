// components/AboutPage.js — About and contact on one page.
// Left half: experience, skills, résumé. Right half: portrait, bio, where to
// find me. All of it is edited in /admin → 关于页 (see lib/about.js); the
// language switch in the navigation picks English or Chinese.
import React, { useState } from 'react';
import { useLanguage } from '../lib/language';
import { useAbout, parseLinks, portraitImage, resumeUrl } from '../lib/about';
import { useReveal } from '../lib/reveal';

const linkClass = 'text-black underline underline-offset-2 hover:text-neutral-500';

function RichText({ text }) {
  return (
    <p>
      {parseLinks(text).map((part, i) =>
        typeof part === 'string' ? (
          <React.Fragment key={i}>{part}</React.Fragment>
        ) : (
          <a
            key={i}
            href={part.href}
            className={linkClass}
            {...(part.href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noreferrer' })}
          >
            {part.label}
          </a>
        )
      )}
    </p>
  );
}

function Portrait({ about }) {
  const img = portraitImage(about);
  const [failed, setFailed] = useState(false);
  const reveal = useReveal();
  return (
    <img
      {...reveal}
      src={failed ? img.fallback : img.src}
      srcSet={failed ? undefined : img.srcSet}
      sizes="380px"
      onError={() => img.fallback && !failed && setFailed(true)}
      alt="Kenzo Tong (Kezhou Tong, 童柯舟), photographer"
      className="photo-reveal block w-full max-w-[380px] h-auto"
    />
  );
}

function Heading({ children }) {
  return <h2 className="text-[13px] font-medium tracking-[0.06em] uppercase text-black mb-3">{children}</h2>;
}

export default function AboutPageContent({ initial }) {
  const { about, status } = useAbout(initial);
  const { t } = useLanguage();
  if (status === 'loading') return null;
  const tr = (p) => t(p?.en || '', p?.zh);

  return (
    <>
    <h1 className="sr-only">{t('About Kenzo Tong — photographer in Germany', '关于童柯舟 — 旅居德国的摄影师')}</h1>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 text-[15px] leading-normal text-neutral-800">
      {/* Right half on large screens; first on phones. */}
      <div className="lg:order-2">
        <Portrait about={about} />
        <div className="max-w-[380px] mt-6 space-y-4">
          <p>{tr(about.bio)}</p>
          <RichText text={tr(about.contact)} />
        </div>
      </div>

      <div className="lg:order-1">
        <section>
          <Heading>{tr(about.experience_title)}</Heading>
          <ul className="space-y-1">
            {about.experience.map((item, i) => <li key={i}>{tr(item)}</li>)}
          </ul>
        </section>
        <section className="mt-10">
          <Heading>{tr(about.skills_title)}</Heading>
          <ul className="space-y-1">
            {about.skills.map((item, i) => <li key={i}>{tr(item)}</li>)}
          </ul>
        </section>
        <a href={resumeUrl(about)} target="_blank" rel="noreferrer" className={`inline-block mt-10 ${linkClass}`}>
          {tr(about.resume_label)}
        </a>
      </div>
    </div>
    </>
  );
}
