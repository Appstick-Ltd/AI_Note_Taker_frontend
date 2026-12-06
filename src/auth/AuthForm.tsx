import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, CheckCircle2, KeyRound, Lock, Mail, Mic, ScanText, ShieldCheck, Sparkles, User, Wand2 } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ApiError, authApi } from '../lib/api';
import { isEmail, userSession } from '../lib/auth';
import { Field } from './fields';

export type Step = 'login' | 'signup' | 'otp' | 'forgot' | 'resetOtp' | 'resetPass' | 'done';
/** Steps that have their own page URL. */
export type EntryStep = 'login' | 'signup' | 'forgot';

const RESEND_COOLDOWN = 60;
const PASSWORD_MIN = 8;
const PASSWORD_MAX = 20; // the backend's reset endpoint accepts 8–20, so sign-up matches it

const perks = [
  { icon: Mic, title: 'Voice notes', desc: 'Record and get instant transcripts' },
  { icon: ScanText, title: 'Scan & capture', desc: 'Turn documents into searchable notes' },
  { icon: Wand2, title: 'Ask AI', desc: 'Summaries and answers across every note' },
];

export function AuthAside() {
  return (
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
  );
}

/** 0–4 strength score with a label, for the sign-up and reset forms. */
function passwordStrength(value: string) {
  if (!value) return { score: 0, label: '' };
  let score = 0;
  if (value.length >= PASSWORD_MIN) score++;
  if (value.length >= 12) score++;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++;
  if (/\d/.test(value) && /[^A-Za-z0-9]/.test(value)) score++;
  if (value.length < PASSWORD_MIN) score = Math.min(score, 1);
  return { score, label: ['Too short', 'Weak', 'Fair', 'Good', 'Strong'][score] };
}

/** Backend messages arrive lower-case ("invalid email or password"); present them as sentences. */
function humanize(err: unknown) {
  const message = err instanceof ApiError ? err.message : 'Something went wrong. Please try again.';
  return message.charAt(0).toUpperCase() + message.slice(1);
}

interface AuthFormProps {
  initialStep: EntryStep;
  /** Called after a successful login or verified sign-up; the session is already saved. */
  onAuthenticated: () => void;
  /** Lets a page keep its URL in sync when the user switches between login, sign-up and reset. */
  onEntryStepChange?: (step: EntryStep) => void;
}

export function AuthForm({ initialStep, onAuthenticated, onEntryStepChange }: AuthFormProps) {
  const [step, setStep] = useState<Step>(initialStep);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', otp: '' });
  const [remember, setRemember] = useState(true);
  const [notice, setNotice] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const fieldsRef = useRef<HTMLDivElement>(null);

  // Browser back/forward between /login, /signup and /forgot-password.
  useEffect(() => {
    setStep((current) => (current === initialStep ? current : initialStep));
    setErrors({});
  }, [initialStep]);

  useEffect(() => {
    fieldsRef.current?.querySelector('input')?.focus();
  }, [step]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = key === 'otp' ? event.target.value.replace(/\D/g, '').slice(0, 6) : event.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: '', form: '' }));
  };

  const go = (next: Step) => {
    setErrors({});
    setNotice('');
    setStep(next);
    if (next === 'login' || next === 'signup' || next === 'forgot') onEntryStepChange?.(next);
  };

  const resend = async () => {
    if (busy || cooldown > 0) return;
    setBusy(true);
    setErrors({});
    setNotice('');
    try {
      const email = form.email.trim().toLowerCase();
      if (step === 'otp') await authApi.resendOtp({ email });
      else await authApi.forgotPassword({ email });
      setNotice('A new code is on its way.');
      setCooldown(RESEND_COOLDOWN);
    } catch (err) {
      setErrors({ form: humanize(err) });
    } finally {
      setBusy(false);
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const next: Record<string, string> = {};
    const email = form.email.trim().toLowerCase();
    const needsOtp = step === 'otp' || step === 'resetOtp';
    const choosingPassword = step === 'signup' || step === 'resetPass';

    if (step === 'signup' && form.name.trim().length < 3) next.name = 'Name must be at least 3 characters';
    if (!needsOtp && step !== 'resetPass' && !isEmail(email)) next.email = 'Enter a valid email address';
    if (step === 'login' && !form.password) next.password = 'Enter your password';
    if (choosingPassword) {
      if (form.password.length < PASSWORD_MIN || form.password.length > PASSWORD_MAX) {
        next.password = `Use ${PASSWORD_MIN} to ${PASSWORD_MAX} characters`;
      }
      if (form.confirm !== form.password) next.confirm = 'Passwords do not match';
    }
    if (needsOtp && !/^\d{6}$/.test(form.otp)) next.otp = 'Enter the 6-digit code';

    setErrors(next);
    setNotice('');
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      if (step === 'login') {
        const { data } = await authApi.login({ email, password: form.password });
        userSession.start(data, remember);
        onAuthenticated();
      } else if (step === 'signup') {
        await authApi.register({ name: form.name.trim(), email, password: form.password });
        setForm((prev) => ({ ...prev, otp: '' }));
        setCooldown(RESEND_COOLDOWN);
        setStep('otp');
      } else if (step === 'otp') {
        const { data } = await authApi.verifyOtp({ email, otp: form.otp });
        userSession.start(data, true);
        onAuthenticated();
      } else if (step === 'forgot') {
        await authApi.forgotPassword({ email });
        setForm((prev) => ({ ...prev, otp: '' }));
        setCooldown(RESEND_COOLDOWN);
        setStep('resetOtp');
      } else if (step === 'resetOtp') {
        await authApi.verifyResetOtp({ email, otp: form.otp });
        setForm((prev) => ({ ...prev, password: '', confirm: '' }));
        setStep('resetPass');
      } else if (step === 'resetPass') {
        await authApi.resetPassword({ email, otp: form.otp, new_password: form.password });
        setForm((prev) => ({ ...prev, password: '', confirm: '', otp: '' }));
        setStep('done');
      }
    } catch (err) {
      setErrors({ form: humanize(err) });
    } finally {
      setBusy(false);
    }
  };

  const shownEmail = form.email.trim() || 'your email';
  const titles: Record<Step, { h: string; p: string }> = {
    login: { h: 'Welcome back', p: 'Log in to access your notes, meetings and scans.' },
    signup: { h: 'Create your account', p: 'Free for personal use. No card required.' },
    otp: { h: 'Verify your email', p: `We sent a 6-digit code to ${shownEmail}. It expires in 10 minutes.` },
    forgot: { h: 'Forgot your password?', p: 'Enter your account email and we will send you a reset code.' },
    resetOtp: { h: 'Enter reset code', p: `We sent a 6-digit code to ${shownEmail}.` },
    resetPass: { h: 'Set a new password', p: `Choose a password of ${PASSWORD_MIN} to ${PASSWORD_MAX} characters.` },
    done: { h: 'Password updated', p: 'Your password has been changed. Log in with your new password.' },
  };
  const submitLabel: Record<Step, string> = {
    login: 'Log in',
    signup: 'Create account',
    otp: 'Verify and continue',
    forgot: 'Send reset code',
    resetOtp: 'Verify code',
    resetPass: 'Update password',
    done: '',
  };
  const busyLabel: Record<Step, string> = {
    login: 'Logging in…',
    signup: 'Creating account…',
    otp: 'Verifying…',
    forgot: 'Sending…',
    resetOtp: 'Verifying…',
    resetPass: 'Updating…',
    done: '',
  };
  const strength = passwordStrength(form.password);
  const backTo: Partial<Record<Step, Step>> = { otp: 'signup', forgot: 'login', resetOtp: 'forgot', resetPass: 'forgot' };

  return (
    <>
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
              <h3>{titles.done.h}</h3>
              <p>{titles.done.p}</p>
              <button type="button" className="auth-submit" onClick={() => go('login')}>
                Go to login
              </button>
            </div>
          ) : (
            <>
              {backTo[step] && (
                <button type="button" className="auth-back" onClick={() => go(backTo[step]!)}>
                  <ArrowLeft size={15} /> Back
                </button>
              )}
              <h3>{titles[step].h}</h3>
              <p className="auth-sub">{titles[step].p}</p>

              <form onSubmit={submit} noValidate>
                <div ref={fieldsRef} className="auth-fields">
                  {step === 'signup' && (
                    <Field label="Full name" icon={User} value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" placeholder="Jane Cooper" />
                  )}
                  {(step === 'login' || step === 'signup' || step === 'forgot') && (
                    <Field label="Email" icon={Mail} type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" placeholder="you@example.com" />
                  )}
                  {(step === 'login' || step === 'signup' || step === 'resetPass') && (
                    <Field
                      label={step === 'resetPass' ? 'New password' : 'Password'}
                      icon={Lock}
                      type="password"
                      value={form.password}
                      onChange={set('password')}
                      error={errors.password}
                      autoComplete={step === 'login' ? 'current-password' : 'new-password'}
                      maxLength={step === 'login' ? undefined : PASSWORD_MAX}
                      placeholder="••••••••"
                    />
                  )}
                  {(step === 'signup' || step === 'resetPass') && form.password && (
                    <div className={`auth-strength s${strength.score}`} aria-live="polite">
                      <span className="auth-strength-bars" aria-hidden="true">
                        {[1, 2, 3, 4].map((bar) => (
                          <i key={bar} className={bar <= strength.score ? 'on' : ''} />
                        ))}
                      </span>
                      <span>Password strength: {strength.label}</span>
                    </div>
                  )}
                  {(step === 'signup' || step === 'resetPass') && (
                    <Field label="Confirm" icon={Lock} type="password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} autoComplete="new-password" maxLength={PASSWORD_MAX} placeholder="Repeat password" />
                  )}
                  {(step === 'otp' || step === 'resetOtp') && (
                    <Field label="Code" icon={KeyRound} inputMode="numeric" value={form.otp} onChange={set('otp')} error={errors.otp} autoComplete="one-time-code" placeholder="123456" />
                  )}
                </div>

                {step === 'login' && (
                  <div className="auth-row">
                    <label className="auth-check">
                      <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
                      Keep me signed in
                    </label>
                    <button type="button" className="auth-link" onClick={() => go('forgot')}>
                      Forgot password?
                    </button>
                  </div>
                )}

                {(step === 'otp' || step === 'resetOtp') && (
                  <p className="auth-resend">
                    Did not get it? Check spam, or{' '}
                    {cooldown > 0 ? (
                      <span className="auth-cooldown">resend in {cooldown}s</span>
                    ) : (
                      <button type="button" className="auth-link" onClick={resend} disabled={busy}>
                        resend code
                      </button>
                    )}
                    {notice && <span className="auth-notice"> {notice}</span>}
                  </p>
                )}

                {errors.form && (
                  <p className="auth-error auth-form-error" role="alert">
                    {errors.form}
                  </p>
                )}

                <button type="submit" className="auth-submit" disabled={busy} aria-busy={busy}>
                  {busy ? busyLabel[step] : submitLabel[step]}
                </button>

                {step === 'signup' && (
                  <p className="auth-terms">By creating an account you agree to our Terms of Service and Privacy Policy.</p>
                )}
              </form>

              {(step === 'login' || step === 'signup') && (
                <p className="auth-switch">
                  {step === 'login' ? "Don't have an account? " : 'Already have an account? '}
                  <button type="button" className="auth-link" onClick={() => go(step === 'login' ? 'signup' : 'login')}>
                    {step === 'login' ? 'Sign up' : 'Log in'}
                  </button>
                </p>
              )}
            </>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="auth-trust">
        <span>
          <ShieldCheck size={14} /> Secure &amp; encrypted
        </span>
        <span>
          <CheckCircle2 size={14} /> Private by default
        </span>
      </div>
    </>
  );
}
