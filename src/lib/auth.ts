import { useMemo, useSyncExternalStore } from 'react';
import type { AuthData } from './api';
import { navigate } from './nav';

export type AuthMode = 'login' | 'signup';

export const USER_BASE = '/dashboard';
export const ADMIN_BASE = '/mc-portal';
export const ADMIN_AUTH = '/mc-portal/auth';

const OPEN_EVENT = 'auth:open';

// Every login/signup CTA goes through here: a signed-in visitor is sent to their dashboard instead.
export function openAuth(mode: AuthMode = 'login') {
  if (userSession.get()) {
    navigate(USER_BASE);
    return;
  }
  window.dispatchEvent(new CustomEvent<AuthMode>(OPEN_EVENT, { detail: mode }));
}

export function onOpenAuth(handler: (mode: AuthMode) => void) {
  const listener = (event: Event) => handler((event as CustomEvent<AuthMode>).detail);
  window.addEventListener(OPEN_EVENT, listener);
  return () => window.removeEventListener(OPEN_EVENT, listener);
}

type Stored = Pick<AuthData, 'token' | 'refresh_token' | 'expires_at' | 'user'>;

function store(storage: Storage, key: string) {
  return {
    get(): Stored | null {
      try {
        const raw = storage.getItem(key);
        return raw ? (JSON.parse(raw) as Stored) : null;
      } catch {
        return null;
      }
    },
    set(data: AuthData) {
      const value: Stored = { token: data.token, refresh_token: data.refresh_token, expires_at: data.expires_at, user: data.user };
      storage.setItem(key, JSON.stringify(value));
    },
    clear: () => storage.removeItem(key),
  };
}

// Regular user session. "Remember me" -> localStorage, otherwise sessionStorage.
const userLocal = store(localStorage, 'ant-session');
const userTab = store(sessionStorage, 'ant-session');
const SESSION_EVENT = 'auth:session';
const notifySession = () => window.dispatchEvent(new Event(SESSION_EVENT));

export const userSession = {
  get: () => userLocal.get() ?? userTab.get(),
  start(data: AuthData, remember: boolean) {
    userLocal.clear();
    userTab.clear();
    (remember ? userLocal : userTab).set(data);
    notifySession();
  },
  end() {
    userLocal.clear();
    userTab.clear();
    notifySession();
  },
};

// Raw string snapshot so useSyncExternalStore sees a stable value between changes.
const snapshot = () => localStorage.getItem('ant-session') ?? sessionStorage.getItem('ant-session');

function subscribeSession(callback: () => void) {
  window.addEventListener(SESSION_EVENT, callback);
  window.addEventListener('storage', callback); // other tabs
  return () => {
    window.removeEventListener(SESSION_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}

/** Reactive signed-in user (null when signed out). Updates on login/logout, even across tabs. */
export function useUserSession() {
  const raw = useSyncExternalStore(subscribeSession, snapshot, () => null);
  return useMemo(() => {
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as NonNullable<ReturnType<typeof userSession.get>>;
      const expiry = Date.parse(parsed.expires_at);
      return Number.isFinite(expiry) && expiry < Date.now() ? null : parsed;
    } catch {
      return null;
    }
  }, [raw]);
}

// Admin session: kept separate and per-tab so a normal login never unlocks /mc-portal.
// NOTE: the backend has no admin role yet, so this is a UI guard only — it is not authorization.
const admin = store(sessionStorage, 'mc-portal-session');
const adminEmails = (import.meta.env.VITE_ADMIN_EMAILS ?? '')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

export const adminSession = {
  isActive: () => {
    const s = admin.get();
    if (!s) return false;
    return adminEmails.length === 0 || adminEmails.includes(s.user.email.toLowerCase());
  },
  isAllowed: (email: string) => adminEmails.length === 0 || adminEmails.includes(email.trim().toLowerCase()),
  get: () => admin.get(),
  start: (data: AuthData) => admin.set(data),
  end: () => admin.clear(),
};

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
