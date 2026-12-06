import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { USER_BASE, onOpenAuth } from '../lib/auth';
import { navigate } from '../lib/nav';
import { AuthAside, AuthForm, type EntryStep } from './AuthForm';

/** Quick login/sign-up overlay used on the landing page. The same form lives at /login and /signup. */
export function AuthModal() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<EntryStep>('login');
  const [openCount, setOpenCount] = useState(0);

  useEffect(
    () =>
      onOpenAuth((next) => {
        setMode(next);
        setOpenCount((count) => count + 1); // fresh form every time it opens
        setOpen(true);
      }),
    [],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  const done = () => {
    setOpen(false);
    navigate(USER_BASE);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="auth-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onMouseDown={(event) => event.target === event.currentTarget && setOpen(false)}
        >
          <motion.div
            className="auth-modal"
            role="dialog"
            aria-modal="true"
            aria-label={mode === 'signup' ? 'Create your account' : 'Log in'}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <button type="button" className="auth-close" aria-label="Close" onClick={() => setOpen(false)}>
              <X size={18} />
            </button>
            <AuthAside />
            <section className="auth-panel">
              <AuthForm key={openCount} initialStep={mode} onAuthenticated={done} />
            </section>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
