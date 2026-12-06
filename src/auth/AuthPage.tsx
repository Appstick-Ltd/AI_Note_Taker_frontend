import { motion } from 'motion/react';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { useEffect } from 'react';
import { AUTH_ROUTES, safeNext, userSession, type AuthPageMode } from '../lib/auth';
import { navigate } from '../lib/nav';
import { AuthAside, AuthForm } from './AuthForm';

/** Full-page login, sign-up and password reset at /login, /signup and /forgot-password. */
export function AuthPage({ mode }: { mode: AuthPageMode }) {
  const params = new URLSearchParams(window.location.search);
  const next = safeNext(params.get('next'));

  // Already signed in: skip the form.
  useEffect(() => {
    if (userSession.get()) navigate(next, { replace: true });
  }, [next]);

  // Keep the address bar in step with the form without remounting it (keeps what the user typed).
  const syncUrl = (step: AuthPageMode) => {
    const query = params.get('next') ? `?next=${encodeURIComponent(next)}` : '';
    window.history.replaceState({}, '', `${AUTH_ROUTES[step]}${query}`);
    document.title = pageTitle(step);
  };

  return (
    <div className="auth-page">
      <header className="auth-page-top">
        <button type="button" className="auth-brand auth-page-brand" onClick={() => navigate('/')}>
          <span className="brand-mark">
            <Sparkles size={17} />
          </span>
          <span className="brand-name">
            AI Note <b>Tracker</b>
          </span>
        </button>
        <button type="button" className="auth-page-home" onClick={() => navigate('/')}>
          <ArrowLeft size={15} /> Back to home
        </button>
      </header>

      <motion.main
        className="auth-modal auth-page-card"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <AuthAside />
        <section className="auth-panel">
          <AuthForm initialStep={mode} onEntryStepChange={syncUrl} onAuthenticated={() => navigate(next, { replace: true })} />
        </section>
      </motion.main>

      <p className="auth-page-foot">© {new Date().getFullYear()} AI Note Tracker · Your notes stay private.</p>
    </div>
  );
}

export function pageTitle(mode: AuthPageMode) {
  const label = { login: 'Log in', signup: 'Sign up', forgot: 'Reset password' }[mode];
  return `${label} — AI Note Tracker`;
}
