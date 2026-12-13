import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

// The curtain shows once per visit, then fades away.
const SHOW_FOR_MS = 1800;
const SEEN_KEY = 'bolaIntroSeen';

const alreadySeen = () => {
  try {
    return Boolean(window.sessionStorage.getItem(SEEN_KEY));
  } catch {
    return false;
  }
};

export default function LoadingScreen() {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(() => !alreadySeen());

  useEffect(() => {
    if (!visible) return undefined;
    const timer = setTimeout(
      () => setVisible(false),
      prefersReducedMotion ? 350 : SHOW_FOR_MS
    );
    return () => clearTimeout(timer);
  }, [prefersReducedMotion, visible]);

  // Remember the visit so the same person goes straight in next time.
  useEffect(() => {
    if (visible) return;
    try {
      window.sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      // Private mode can block this.
    }
  }, [visible]);

  // Stop the page from scrolling under the curtain.
  useEffect(() => {
    if (!visible) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center overflow-hidden bg-[#0e0a09] text-[#faf7f2]"
        >
          <div
            className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#d4a24c]/25 blur-[90px]"
            aria-hidden="true"
          />

          {/* Gold sunburst, built from repeated diamonds like kente cloth. */}
          <motion.svg
            viewBox="0 0 400 400"
            aria-hidden="true"
            className="pointer-events-none absolute h-[380px] w-[380px] text-[#d4a24c]"
            animate={prefersReducedMotion ? undefined : { rotate: 360 }}
            transition={{ duration: 44, repeat: Infinity, ease: 'linear' }}
          >
            <g fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.4">
              <circle cx="200" cy="200" r="186" strokeDasharray="2 12" />
              <circle cx="200" cy="200" r="132" />
              <circle cx="200" cy="200" r="96" strokeDasharray="6 8" />
              {Array.from({ length: 16 }, (_, i) => (
                <rect
                  key={`bead-${i}`}
                  x="188"
                  y="14"
                  width="24"
                  height="24"
                  transform={`rotate(${i * 22.5} 200 200)`}
                />
              ))}
              {Array.from({ length: 8 }, (_, i) => (
                <path
                  key={`chev-${i}`}
                  d="M200 54 L214 76 L200 98 L186 76 Z"
                  transform={`rotate(${i * 45} 200 200)`}
                />
              ))}
            </g>
          </motion.svg>

          <div className="relative flex flex-col items-center gap-3 px-6 text-center">
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-[10px] uppercase tracking-[0.4em] text-[#d4a24c]/85"
            >
              Toronto • Braiding
            </motion.p>

            <h1 className="gold-shimmer font-display text-6xl font-semibold tracking-[0.14em]">
              BOLA
            </h1>

            <motion.span
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              className="h-px w-40 origin-center bg-[#d4a24c]/70"
              aria-hidden="true"
            />

            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-[9px] uppercase tracking-[0.34em] text-[#faf7f2]/60"
            >
              Braids • Locs • Sew-Ins
            </motion.p>
          </div>

          <div className="absolute inset-x-0 bottom-16 mx-auto w-52 px-1">
            <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#faf7f2]/10">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{
                  duration: prefersReducedMotion ? 0.2 : 1.7,
                  ease: 'easeInOut',
                }}
                className="h-full rounded-full bg-gradient-to-r from-[#9e7022] via-[#e5be75] to-[#d4a24c]"
              />
            </div>
            <p className="mt-3 text-center text-[9px] uppercase tracking-[0.3em] text-[#faf7f2]/50">
              Preparing your chair
            </p>
          </div>

          <div className="kente-band absolute inset-x-0 bottom-0 h-2" aria-hidden="true" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
