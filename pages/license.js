// pages/license.js — the terms for the photos on this site, and how to
// license one. Every photo's structured data points here (license and
// acquireLicensePage in pages/[category].js), as Google Images asks.
import React from 'react';
import Link from 'next/link';
import Seo from '../components/Seo';
import { useLanguage } from '../lib/language';
import { buildCategories, SITE_URL } from '../lib/seo';

const linkClass = 'text-black underline underline-offset-2 hover:text-neutral-500';

function Heading({ children, id }) {
  return <h2 id={id} className="text-[13px] font-medium tracking-[0.06em] uppercase text-black mb-3">{children}</h2>;
}

export default function LicensePage() {
  const { t } = useLanguage();
  return (
    <>
      <Seo
        title={t('Photo licensing', '图片授权')}
        description="Licensing terms for the photos of Kenzo Tong (Kezhou Tong, 童柯舟): all rights reserved; how to license a photo. 童柯舟摄影作品版权及授权说明。"
        path="/license"
        jsonLd={[{ '@type': 'WebPage', '@id': `${SITE_URL}/license#page`, url: `${SITE_URL}/license`, name: 'Photo licensing · Kenzo Tong', isPartOf: { '@id': `${SITE_URL}/#website` } }]}
      />
      <div className="max-w-[560px] text-[15px] leading-normal text-neutral-800 space-y-10">
        <h1 className="text-[13px] font-medium tracking-[0.06em] uppercase text-black">{t('Photo licensing', '图片授权')}</h1>
        <section>
          <Heading>{t('Copyright', '版权')}</Heading>
          <p>
            {t(
              'All photos on this website are © Kenzo Tong (Kezhou Tong). All rights reserved. They may not be copied, published, edited or used commercially without written permission.',
              '本网站所有照片版权归童柯舟（Kenzo Tong）所有，保留所有权利。未经书面许可，不得复制、发布、修改或用于商业用途。'
            )}
          </p>
        </section>
        <section>
          <Heading id="licensing">{t('How to license a photo', '如何获得授权')}</Heading>
          <p>
            {t('To use a photo, please get in touch with the photo and the intended use. The contact details are on the ', '如需使用照片，请注明照片和用途与我联系，联系方式见')}
            <Link href="/about" className={linkClass}>{t('About page', '关于页面')}</Link>
            {t('.', '。')}
          </p>
        </section>
      </div>
    </>
  );
}

export async function getStaticProps() {
  return { props: { categories: await buildCategories() } };
}
