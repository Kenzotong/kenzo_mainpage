// lib/reveal.js — the photo entrance used across the site: a photo fades in
// and drifts up a few pixels once it has loaded and scrolled into view.
// Spread the result onto an <img>: <img {...reveal} src=… />.
// The class "photo-reveal" lets styles/globals.css turn the motion down for
// visitors who ask their system for reduced motion.
import { useEffect, useRef, useState } from 'react';

const REVEAL_MS = 1100;
const REVEAL_EASE = 'cubic-bezier(0.16, 1, 0.3, 1)'; // fast start, long soft landing

// delay: milliseconds to wait before starting, to stagger photos in a row.
export function useReveal(delay = 0) {
  const ref = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth) setLoaded(true);
    if (!img || typeof IntersectionObserver === 'undefined') return setInView(true);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px' }
    );
    io.observe(img);
    return () => io.disconnect();
  }, []);

  const shown = loaded && inView;
  return {
    ref,
    onLoad: () => setLoaded(true),
    style: {
      opacity: shown ? 1 : 0,
      transform: shown ? 'none' : 'translateY(24px)',
      transition: `opacity ${REVEAL_MS}ms ${REVEAL_EASE} ${delay}ms, transform ${REVEAL_MS}ms ${REVEAL_EASE} ${delay}ms`,
    },
  };
}
