import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';

const HOLD_MS = 1400;

export function Preloader() {
  const reduceMotion = useReducedMotion();
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (reduceMotion) {
      setDone(true);
      return;
    }
    const timer = setTimeout(() => setDone(true), HOLD_MS);
    return () => clearTimeout(timer);
  }, [reduceMotion]);

  if (done) return null;

  return (
    <div className="preloader" aria-hidden="true">
      <div className="preloader-inner">
        <motion.span
          className="preloader-label"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          AI Note Tracker
        </motion.span>
        <div className="preloader-bar">
          <motion.span
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.9, ease: 'easeInOut' }}
          />
        </div>
        <span className="preloader-meta">loading notes · 24 languages</span>
      </div>
    </div>
  );
}
