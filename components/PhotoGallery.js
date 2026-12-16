// components/PhotoGallery.js — masonry grid: photos keep their own shape and
// fill the columns left to right, each going into the shortest column.
import React, { useEffect, useState } from 'react';
import { useLanguage } from '../lib/language';
import { useReveal } from '../lib/reveal';

// How many columns, by browser window width (CSS pixels). The first row
// whose maxWidth is larger than the window wins.
// A 13"/14" MacBook Pro is 1280–1512 wide by default, so it gets 3.
export const COLUMN_BREAKPOINTS = [
  { maxWidth: 640, columns: 1 },
  { maxWidth: 1024, columns: 2 },
  { maxWidth: 1800, columns: 3 },
  { maxWidth: 2400, columns: 4 },
  { maxWidth: Infinity, columns: 5 },
];

// Space between photos, in pixels (same horizontally and vertically).
const GAP = 24;

function columnsFor(width) {
  return COLUMN_BREAKPOINTS.find((b) => width < b.maxWidth).columns;
}

function useColumnCount() {
  const [count, setCount] = useState(3);
  useEffect(() => {
    const update = () => setCount(columnsFor(window.innerWidth));
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return count;
}

// Put each photo into the column that is currently shortest, using the
// stored width/height (3:2 when unknown), so the columns end up even and
// the order still reads left to right, top to bottom.
function splitIntoColumns(photos, count) {
  const columns = Array.from({ length: count }, () => []);
  const heights = new Array(count).fill(0);
  for (const photo of photos) {
    const ratio = photo.width && photo.height ? photo.height / photo.width : 2 / 3;
    const i = heights.indexOf(Math.min(...heights));
    columns[i].push(photo);
    heights[i] += ratio;
  }
  return columns;
}

// Uses the resized copies; if they are not made yet (a brand-new upload),
// falls back to the original file so the page never shows a broken image.
// Photos in the same row start their entrance a beat apart (`delay`).
function Photo({ photo, sizes, delay, alt }) {
  const [useOriginal, setUseOriginal] = useState(false);
  const reveal = useReveal(delay);
  return (
    <img
      {...reveal}
      src={useOriginal ? photo.original : photo.thumb}
      srcSet={useOriginal ? undefined : `${photo.thumb} 800w, ${photo.large} 2400w`}
      sizes={useOriginal ? undefined : sizes}
      alt={photo.title || alt || ''}
      width={photo.width || undefined}
      height={photo.height || undefined}
      onError={() => !useOriginal && setUseOriginal(true)}
      className="photo-reveal block w-full h-auto"
      loading="lazy"
      decoding="async"
    />
  );
}

const Message = ({ children }) => (
  <p className="text-[15px] text-neutral-500 py-10">{children}</p>
);

// alt: text for photos without their own caption.
const PhotoGallery = ({ photos, status = 'ready', alt }) => {
  const count = useColumnCount();
  const { t } = useLanguage();

  // While the list is on its way, show nothing: the photos fade in instead.
  if (status === 'loading') return null;
  if (status === 'error') return <Message>{t('Photos could not be loaded. Please try again later.', '照片加载失败，请稍后再试。')}</Message>;
  if (!photos || photos.length === 0) return <Message>{t('No photos yet.', '还没有照片。')}</Message>;

  const sizes = `${Math.ceil(100 / count)}vw`;
  return (
    <div className="flex items-start" style={{ gap: GAP }}>
      {splitIntoColumns(photos, count).map((column, i) => (
        <div key={i} className="flex flex-1 min-w-0 flex-col" style={{ gap: GAP }}>
          {column.map((photo) => (
            <Photo key={photo.id} photo={photo} sizes={sizes} delay={i * 90} alt={alt} />
          ))}
        </div>
      ))}
    </div>
  );
};

export default PhotoGallery;
