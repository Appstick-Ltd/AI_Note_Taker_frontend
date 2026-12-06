import { useMemo, useSyncExternalStore } from 'react';
import type { ApiUser, AuthData } from './api';
import { navigate } from './nav';

export type AuthMode = 'login' | 'signup';

export const USER_BASE = '/dashboard';
export const ADMIN_BASE = '/mc-portal';
export const ADMIN_AUTH = '/mc-portal/auth';

// Dedicated, shareable auth pages (the landing page also keeps its quick modal).
export const AUTH_ROUTES = {
  login: '/login',
  signup: '/signup',
  forgot: '/forgot-password',
} as const;
export type AuthPageMode = keyof typeof AUTH_ROUTES;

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

/** Only same-site paths are allowed as a post-login target (prevents open redirects). */
export function safeNext(next: string | null | undefined, fallback: string = USER_BASE) {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return fallback;
  const isAuthPage = Object.values(AUTH_ROUTES).some((route) => next === route || next.startsWith(`${route}?`));
  return isAuthPage ? fallback : next;
}

export type Stored = Pick<AuthData, 'token' | 'refresh_token' | 'expires_at' | 'user'>;

/** Expiry (ms) read from a JWT's payload, or null if it can't be read. */
export function jwtExpiry(token: string | undefined): number | null {
  if (!token) return null;
  try {
    const payload = token.split('.')[1];
    const json = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return typeof json.exp === 'number' ? json.exp * 1000 : null;
  } catch {
    return null;
  }
}

/** Access-token expiry in ms (prefers the server's expires_at). */
export function accessExpiry(session: Stored): number {
  const fromServer = Date.parse(session.expires_at);
  return Number.isFinite(fromServer) ? fromServer : (jwtExpiry(session.token) ?? 0);
}

/** A session is usable while its access token is valid, or while it can still be refreshed. */
function isUsable(session: Stored | null): session is Stored {
  if (!session?.token || !session.user) return false;
  const now = Date.now();
  if (accessExpiry(session) > now) return true;
  const refreshExpiry = jwtExpiry(session.refresh_token);
  return refreshExpiry !== null && refreshExpiry > now;
}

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
    set(value: Stored) {
      storage.setItem(key, JSON.stringify(value));
    },
    clear: () => storage.removeItem(key),
  };
}

const pick = (data: Stored): Stored => ({
  token: data.token,
  refresh_token: data.refresh_token,
  expires_at: data.expires_at,
  user: data.user,
});

// Regular user session. "Remember me" -> localStorage, otherwise sessionStorage (cleared when the tab closes).
const SESSION_KEY = 'ant-session';
const userLocal = store(localStorage, SESSION_KEY);
const userTab = store(sessionStorage, SESSION_KEY);
const SESSION_EVENT = 'auth:session';
const notifySession = () => window.dispatchEvent(new Event(SESSION_EVENT));

export const userSession = {
  /** The current session, or null when signed out or no longer refreshable. */
  get(): Stored | null {
    const session = userLocal.get() ?? userTab.get();
    return isUsable(session) ? session : null;
  },
  start(data: AuthData, remember: boolean) {
    userLocal.clear();
    userTab.clear();
    (remember ? userLocal : userTab).set(pick(data));
    notifySession();
  },
  /** Save refreshed tokens in whichever storage the session already lives in. */
  update(data: AuthData) {
    const target = userLocal.get() ? userLocal : userTab;
    target.set(pick(data));
    notifySession();
  },
  /** Keep the cached profile (name, credits) in sync with the server. */
  updateUser(user: ApiUser) {
    const target = userLocal.get() ? userLocal : userTab.get() ? userTab : null;
    const current = target?.get();
    if (!target || !current) return;
    target.set({ ...current, user });
    notifySession();
  },
  end() {
    userLocal.clear();
    userTab.clear();
    notifySession();
  },
};

// Raw string snapshot so useSyncExternalStore sees a stable value between changes.
const snapshot = () => localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY);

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
      const parsed = JSON.parse(raw) as Stored;
      return isUsable(parsed) ? parsed : null;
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
  start: (data: AuthData) => admin.set(pick(data)),
  end: () => admin.clear(),
};

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
