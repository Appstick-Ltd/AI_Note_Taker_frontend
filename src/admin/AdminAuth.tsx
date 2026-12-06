import { motion } from 'motion/react';
import { Lock, Mail, ShieldCheck, Sparkles } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Field } from '../auth/fields';
import { ApiError, authApi } from '../lib/api';
import { ADMIN_BASE, adminSession, isEmail } from '../lib/auth';
import { navigate } from '../lib/nav';

export function AdminAuth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (adminSession.isActive()) navigate(ADMIN_BASE);
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!isEmail(email)) next.email = 'Enter a valid email address';
    if (password.length < 8) next.password = 'Use at least 8 characters';
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      const { data } = await authApi.login({ email: email.trim(), password });
      if (!adminSession.isAllowed(data.user.email)) {
        setErrors({ form: 'This account does not have admin access.' });
        setBusy(false);
        return;
      }
      adminSession.start(data);
      navigate(ADMIN_BASE);
    } catch (err) {
      setErrors({ form: err instanceof ApiError ? err.message : 'Something went wrong. Please try again.' });
      setBusy(false);
    }
  };

  return (
    <div className="admin-auth">
      <motion.div
        className="admin-auth-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="auth-brand">
          <span className="brand-mark">
            <Sparkles size={17} />
          </span>
          <span className="brand-name">
            AI Note <b>Tracker</b>
          </span>
        </span>
        <span className="admin-auth-badge">
          <ShieldCheck size={14} /> Admin portal
        </span>
        <h1>Sign in to continue</h1>
        <p className="auth-sub">Restricted area. Authorised administrators only.</p>

        <form onSubmit={submit} noValidate>
          <div className="auth-fields">
            <Field label="Email" icon={Mail} type="email" value={email} onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: '' })); }} error={errors.email} autoComplete="username" placeholder="admin@company.com" autoFocus />
            <Field label="Password" icon={Lock} type="password" value={password} onChange={(e) => { setPassword(e.target.value); setErrors((p) => ({ ...p, password: '' })); }} error={errors.password} autoComplete="current-password" placeholder="••••••••" />
          </div>
          {errors.form && (
            <p className="auth-error" role="alert">
              {errors.form}
            </p>
          )}
          <button type="submit" className="auth-submit" disabled={busy}>
            {busy ? 'Signing in…' : 'Login'}
          </button>
        </form>
        <p className="admin-auth-foot">Activity on this portal is logged and monitored.</p>
      </motion.div>
    </div>
  );
}
