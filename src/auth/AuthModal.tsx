import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Lock,
  Mail,
  Mic,
  ScanText,
  ShieldCheck,
  Sparkles,
  User,
  Wand2,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ApiError, authApi } from '../lib/api';
import { USER_BASE, isEmail, onOpenAuth, userSession } from '../lib/auth';
import { navigate } from '../lib/nav';
import { Field, GoogleButton } from './fields';

type Step = 'login' | 'signup' | 'otp' | 'forgot' | 'resetOtp' | 'resetPass' | 'done';

const perks = [
  { icon: Mic, title: 'Voice notes', desc: 'Record and get instant transcripts' },
  { icon: ScanText, title: 'Scan & capture', desc: 'Turn documents into searchable notes' },
  { icon: Wand2, title: 'Ask AI', desc: 'Summaries and answers across every note' },
];

export function AuthModal() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>('login');
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', otp: '' });
  const [remember, setRemember] = useState(true);
  const [notice, setNotice] = useState('');
  const [doneText, setDoneText] = useState({ title: '', body: '' });
  const firstInput = useRef<HTMLDivElement>(null);

  useEffect(
    () =>
      onOpenAuth((mode) => {
        setStep(mode);
        setErrors({});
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

  useEffect(() => {
    if (open) firstInput.current?.querySelector('input')?.focus();
  }, [open, step]);

  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }));
    setErrors((prev) => ({ ...prev, [key]: '', form: '' }));
  };

  const go = (next: Step) => {
    setErrors({});
    setStep(next);
  };

  const finish = (title: string, body: string) => {
    setDoneText({ title, body });
    setStep('done');
  };

  const fail = (err: unknown) => {
    const message = err instanceof ApiError ? err.message : 'Something went wrong. Please try again.';
    setErrors({ form: message });
  };

  const resend = async () => {
    if (busy) return;
    setBusy(true);
    setErrors({});
    setNotice('');
    try {
      if (step === 'otp') await authApi.resendOtp({ email: form.email.trim() });
      else await authApi.forgotPassword({ email: form.email.trim() });
      setNotice('A new code is on its way.');
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    const email = form.email.trim();
    const needsOtp = step === 'otp' || step === 'resetOtp';

    if (step === 'signup' && form.name.trim().length < 3) next.name = 'Name must be at least 3 characters';
    if (!needsOtp && step !== 'resetPass' && !isEmail(email)) next.email = 'Enter a valid email address';
    if ((step === 'login' || step === 'signup') && form.password.length < 8) {
      next.password = 'Use at least 8 characters';
    }
    if (step === 'signup' && form.confirm !== form.password) next.confirm = 'Passwords do not match';
    if (needsOtp && !/^\d{6}$/.test(form.otp)) next.otp = 'Enter the 6-digit code';
    if (step === 'resetPass') {
      if (form.password.length < 8 || form.password.length > 20) next.password = 'Use 8 to 20 characters';
      if (form.confirm !== form.password) next.confirm = 'Passwords do not match';
    }

    setErrors(next);
    setNotice('');
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      if (step === 'login') {
        const { data } = await authApi.login({ email, password: form.password });
        userSession.start(data, remember);
        setOpen(false);
        navigate(USER_BASE);
      } else if (step === 'signup') {
        await authApi.register({ name: form.name.trim(), email, password: form.password });
        setForm((prev) => ({ ...prev, otp: '' }));
        setStep('otp');
      } else if (step === 'otp') {
        const { data } = await authApi.verifyOtp({ email, otp: form.otp });
        userSession.start(data, true);
        setOpen(false);
        navigate(USER_BASE);
      } else if (step === 'forgot') {
        await authApi.forgotPassword({ email });
        setForm((prev) => ({ ...prev, otp: '' }));
        setStep('resetOtp');
      } else if (step === 'resetOtp') {
        await authApi.verifyResetOtp({ email, otp: form.otp });
        setForm((prev) => ({ ...prev, password: '', confirm: '' }));
        setStep('resetPass');
      } else if (step === 'resetPass') {
        await authApi.resetPassword({ email, otp: form.otp, new_password: form.password });
        setForm((prev) => ({ ...prev, password: '', confirm: '', otp: '' }));
        finish('Password updated', 'Your password has been changed. Log in with your new password.');
      }
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  };

  const titles: Record<Step, { h: string; p: string }> = {
    login: { h: 'Welcome Back 👋', p: 'Log in to access your notes, meetings and scans.' },
    signup: { h: 'Create your account ✨', p: 'Free forever for personal use. No card required.' },
    otp: { h: 'Verify your email', p: `We sent a 6-digit code to ${form.email || 'your email'}.` },
    forgot: { h: 'Forgot password?', p: 'Enter your email and we will send you a reset code.' },
    resetOtp: { h: 'Enter reset code', p: `We sent a 6-digit code to ${form.email || 'your email'}.` },
    resetPass: { h: 'Set a new password', p: 'Choose a password of 8 to 20 characters.' },
    done: { h: '', p: '' },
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
            aria-label="Sign in"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <button type="button" className="auth-close" aria-label="Close" onClick={() => setOpen(false)}>
              <X size={18} />
            </button>

            <aside className="auth-aside">
              <span className="auth-brand">
                <span className="brand-mark">
                  <Sparkles size={17} />
                </span>
                <span className="brand-name">
                  AI Note <b>Tracker</b>
                </span>
              </span>
              <h2>
                Everything for <em>smarter</em> notes
              </h2>
              <p>Capture by voice, scan or text — then ask AI about anything you have saved.</p>
              <ul>
                {perks.map(({ icon: Icon, title, desc }) => (
                  <li key={title}>
                    <span>
                      <Icon size={17} />
                    </span>
                    <div>
                      <strong>{title}</strong>
                      <small>{desc}</small>
                    </div>
                  </li>
                ))}
              </ul>
            </aside>

            <section className="auth-panel">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -14 }}
                  transition={{ duration: 0.18 }}
                >
                  {step === 'done' ? (
                    <div className="auth-done">
                      <CheckCircle2 size={52} />
                      <h3>{doneText.title}</h3>
                      <p>{doneText.body}</p>
                      <button
                        type="button"
                        className="auth-submit"
                        onClick={() => (doneText.title === 'Password updated' ? go('login') : setOpen(false))}
                      >
                        {doneText.title === 'Password updated' ? 'Go to login' : 'Done'}
                      </button>
                    </div>
                  ) : (
                    <>
                      {(step === 'otp' || step === 'forgot' || step === 'resetOtp') && (
                        <button
                          type="button"
                          className="auth-back"
                          onClick={() => go(step === 'otp' ? 'signup' : step === 'resetOtp' ? 'forgot' : 'login')}
                        >
                          <ArrowLeft size={15} /> Back
                        </button>
                      )}
                      <h3>{titles[step].h}</h3>
                      <p className="auth-sub">{titles[step].p}</p>

                      <form onSubmit={submit} noValidate>
                        <div ref={firstInput} className="auth-fields">
                          {step === 'signup' && (
                            <Field label="Full name" icon={User} value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" placeholder="Jane Cooper" />
                          )}
                          {step !== 'otp' && step !== 'resetOtp' && step !== 'resetPass' && (
                            <Field label="Email" icon={Mail} type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" placeholder="you@example.com" />
                          )}
                          {(step === 'login' || step === 'signup' || step === 'resetPass') && (
                            <Field label={step === 'resetPass' ? 'New password' : 'Password'} icon={Lock} type="password" value={form.password} onChange={set('password')} error={errors.password} autoComplete={step === 'login' ? 'current-password' : 'new-password'} placeholder="••••••••" />
                          )}
                          {(step === 'signup' || step === 'resetPass') && (
                            <Field label="Confirm" icon={Lock} type="password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} autoComplete="new-password" placeholder="Repeat password" />
                          )}
                          {(step === 'otp' || step === 'resetOtp') && (
                            <Field label="Code" icon={KeyRound} inputMode="numeric" maxLength={6} value={form.otp} onChange={set('otp')} error={errors.otp} autoComplete="one-time-code" placeholder="123456" />
                          )}
                        </div>

                        {step === 'login' && (
                          <div className="auth-row">
                            <label className="auth-check">
                              <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
                              Remember me
                            </label>
                            <button type="button" className="auth-link" onClick={() => go('forgot')}>
                              Forgot Password?
                            </button>
                          </div>
                        )}

                        {(step === 'otp' || step === 'resetOtp') && (
                          <p className="auth-resend">
                            Did not get it?{' '}
                            <button type="button" className="auth-link" onClick={resend}>
                              Resend code
                            </button>
                            {notice && <span className="auth-notice"> {notice}</span>}
                          </p>
                        )}

                        {errors.form && (
                          <p className="auth-error" role="alert">
                            {errors.form}
                          </p>
                        )}

                        <button type="submit" className="auth-submit" disabled={busy}>
                          {busy
                            ? 'Please wait…'
                            : { login: 'Login', signup: 'Create account', otp: 'Verify', forgot: 'Send reset code', resetOtp: 'Verify code', resetPass: 'Update password', done: '' }[step]}
                        </button>
                      </form>

                      {(step === 'login' || step === 'signup') && (
                        <>
                          <div className="auth-or">
                            <span>Or Continue With</span>
                          </div>
                          <GoogleButton />
                          <p className="auth-switch">
                            {step === 'login' ? "Don't have an account? " : 'Already have an account? '}
                            <button type="button" className="auth-link" onClick={() => go(step === 'login' ? 'signup' : 'login')}>
                              {step === 'login' ? 'Sign up' : 'Log in'}
                            </button>
                          </p>
                        </>
                      )}
                    </>
                  )}
                </motion.div>
              </AnimatePresence>

              <div className="auth-trust">
                <span><ShieldCheck size={14} /> Secure &amp; Safe</span>
                <span><CheckCircle2 size={14} /> Private by default</span>
              </div>
            </section>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
