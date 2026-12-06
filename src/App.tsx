import { useEffect, useSyncExternalStore } from 'react';
import { LandingPage } from './landing/LandingPage';
import { AdminApp } from './admin/AdminApp';
import { AdminAuth } from './admin/AdminAuth';
import { AuthModal } from './auth/AuthModal';
import { AuthPage, pageTitle } from './auth/AuthPage';
import { UserApp } from './dashboard/UserApp';
import {
  ADMIN_AUTH,
  ADMIN_BASE,
  AUTH_ROUTES,
  USER_BASE,
  adminSession,
  useUserSession,
  type AuthPageMode,
} from './lib/auth';
import { navigate } from './lib/nav';
import { JellyPress } from './lib/JellyPress';

function subscribeLocation(callback: () => void) {
  window.addEventListener('popstate', callback);
  return () => window.removeEventListener('popstate', callback);
}

// useSyncExternalStore re-reads the path after subscribing, so a redirect fired from a
// child's effect (before this listener exists) is still picked up.
function usePathname() {
  return useSyncExternalStore(subscribeLocation, () => window.location.pathname);
}

const authPageFor = (path: string) =>
  (Object.entries(AUTH_ROUTES).find(([, route]) => route === path)?.[0] as AuthPageMode | undefined) ?? null;

export function App() {
  const pathname = usePathname();
  const session = useUserSession();
  const path = pathname.replace(/\/+$/, '') || '/';
  const authPage = authPageFor(path);
  const isAdminAuth = path === ADMIN_AUTH;
  const isAdmin = !isAdminAuth && (path === ADMIN_BASE || path.startsWith(`${ADMIN_BASE}/`));
  const isUser = path === USER_BASE || path.startsWith(`${USER_BASE}/`);
  const locked = isAdmin && !adminSession.isActive();
  const userLocked = isUser && !session;

  useEffect(() => {
    if (locked) navigate(ADMIN_AUTH, { replace: true });
  }, [locked]);

  // Protected dashboard: send signed-out visitors to the login page, then bring them back.
  useEffect(() => {
    if (!userLocked) return;
    const back = window.location.pathname + window.location.search;
    navigate(`${AUTH_ROUTES.login}?next=${encodeURIComponent(back)}`, { replace: true });
  }, [userLocked]);

  useEffect(() => {
    document.title = authPage
      ? pageTitle(authPage)
      : isAdminAuth
        ? 'Admin sign in — AI Note Tracker'
        : isAdmin || isUser
          ? 'Dashboard — AI Note Tracker'
          : 'AI Note Tracker — Capture ideas at the speed of thought';
  }, [authPage, isAdmin, isAdminAuth, isUser]);

  const isLanding = !authPage && !isAdmin && !isAdminAuth && !isUser;

  return (
    <>
      <JellyPress />
      {authPage ? (
        <AuthPage mode={authPage} />
      ) : isAdminAuth ? (
        <AdminAuth />
      ) : isAdmin ? (
        locked ? null : <AdminApp />
      ) : isUser ? (
        userLocked ? null : <UserApp />
      ) : (
        <LandingPage />
      )}
      {isLanding && <AuthModal />}
    </>
  );
}
