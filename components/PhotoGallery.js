// components/PhotoGallery.js
import React, { useState } from 'react';

// Grid columns are at most about a third of the screen, so the 800px thumb
// is sharp on most screens; big or high-density screens pick the 2400px copy.
const SIZES = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw';

// Uses the resized copies; if they are not made yet (a brand-new upload),
// falls back to the original file so the page never shows a broken image.
function Photo({ photo }) {
  const [useOriginal, setUseOriginal] = useState(false);
  return (
    <img
      src={useOriginal ? photo.original : photo.thumb}
      srcSet={useOriginal ? undefined : `${photo.thumb} 800w, ${photo.large} 2400w`}
      sizes={useOriginal ? undefined : SIZES}
      alt={photo.title || ''}
      width={photo.width || undefined}
      height={photo.height || undefined}
      onError={() => !useOriginal && setUseOriginal(true)}
      className="w-full h-auto object-cover transition-transform duration-300 ease-in-out animate-fadeIn"
      loading="lazy"
      decoding="async"
    />
  );
}

const PhotoGallery = ({ photos, status = 'ready' }) => {
  if (status === 'loading') {
    return <div className="text-center p-10 text-slate-500">Loading…</div>;
  }
  if (status === 'error') {
    return <div className="text-center p-10">Photos could not be loaded. Please try again later.</div>;
  }
  if (!photos || photos.length === 0) {
    return <div className="text-center p-10">No photos found.</div>;
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
        {photos.map(photo => (
          <div
            key={photo.id}
            className="overflow-hidden shadow-md transition-shadow duration-300 ease-in-out break-inside-avoid"
          >
            <Photo photo={photo} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default PhotoGallery;
