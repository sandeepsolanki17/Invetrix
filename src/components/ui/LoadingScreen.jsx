import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function LoadingScreen({ onFinished }) {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(timer);
          setTimeout(() => {
            setExiting(true);
            // Give time for the dramatic opening exit animation to finish
            setTimeout(onFinished, 1200);
          }, 400);
          return 100;
        }
        return p + 2;
      });
    }, 35);
    return () => clearInterval(timer);
  }, [onFinished]);

  return (
    <AnimatePresence>
      {!exiting ? (
        <motion.div
          key="loader"
          exit={{ opacity: 0, transition: { duration: 0.8, delay: 0.4 } }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-brand-surface"
        >
          {/* Logo with "Opening/Closing" 3D Effect */}
          <motion.div
            initial={{ rotateX: 90, scale: 0.5, opacity: 0 }}
            animate={{ rotateX: 0, scale: 1, opacity: 1 }}
            exit={{ rotateX: -90, scale: 0.5, opacity: 0, transition: { duration: 0.4 } }}
            transition={{ type: 'spring', damping: 12, stiffness: 100 }}
            className="mb-8 relative perspective-1000"
            style={{ perspective: 1000 }}
          >
            <div className="w-24 h-24 bg-white rounded-2xl shadow-2xl flex items-center justify-center p-4">
              <img src="/logo.png" alt="INVENTRIX" className="w-full h-full object-contain" />
            </div>
          </motion.div>

          {/* Wordmark */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10, transition: { duration: 0.3 } }}
            transition={{ delay: 0.3, duration: 0.4 }}
            className="flex gap-[4px] mb-3"
          >
            {'INVENTRIX'.split('').map((char, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + i * 0.05, duration: 0.3 }}
                className="text-3xl font-bold font-heading text-text-primary tracking-[0.2em]"
              >
                {char}
              </motion.span>
            ))}
          </motion.div>

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            transition={{ delay: 0.9, duration: 0.3 }}
            className="text-sm font-medium text-text-muted italic mb-10 tracking-wide"
          >
            Every stock move, mastered.
          </motion.p>

          {/* Progress bar */}
          <motion.div
            exit={{ opacity: 0, scaleX: 0, transition: { duration: 0.3 } }}
            className="w-64 h-1.5 bg-brand-surface2 rounded-full overflow-hidden shadow-inner"
          >
            <motion.div
              className="h-full bg-accent rounded-full relative"
              style={{ width: `${progress}%` }}
              transition={{ duration: 0.1 }}
            >
              <div className="absolute inset-0 bg-white/30 w-full animate-pulse" />
            </motion.div>
          </motion.div>
        </motion.div>
      ) : (
        /* Dramatic Opening Curtains Effect */
        <div key="curtains" className="fixed inset-0 z-[9998] pointer-events-none flex flex-col">
          <motion.div
            initial={{ y: 0 }}
            animate={{ y: '-100%' }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
            className="flex-1 bg-brand-surface border-b border-brand-border/20"
          />
          <motion.div
            initial={{ y: 0 }}
            animate={{ y: '100%' }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
            className="flex-1 bg-brand-surface border-t border-brand-border/20"
          />
        </div>
      )}
    </AnimatePresence>
  );
}
