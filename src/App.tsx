import { useEffect, useState } from 'react';
import { LandingPage } from './landing/LandingPage';
import { AdminApp } from './admin/AdminApp';
import { AdminAuth } from './admin/AdminAuth';
import { AuthModal } from './auth/AuthModal';
import { UserApp } from './dashboard/UserApp';
import { ADMIN_AUTH, ADMIN_BASE, USER_BASE, adminSession, userSession } from './lib/auth';
import { navigate } from './lib/nav';
import { JellyPress } from './lib/JellyPress';

function usePathname() {
  const [pathname, setPathname] = useState(window.location.pathname);

  useEffect(() => {
    const sync = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  return pathname;
}

export function App() {
  const pathname = usePathname();
  const isAdminAuth = pathname.replace(/\/$/, '') === ADMIN_AUTH;
  const isAdmin = !isAdminAuth && (pathname === ADMIN_BASE || pathname.startsWith(`${ADMIN_BASE}/`));
  const isUser = pathname === USER_BASE || pathname.startsWith(`${USER_BASE}/`);
  const locked = isAdmin && !adminSession.isActive();
  const userLocked = isUser && !userSession.get();

  useEffect(() => {
    if (locked) navigate(ADMIN_AUTH);
  }, [locked]);

  useEffect(() => {
    if (userLocked) navigate('/');
  }, [userLocked]);

  useEffect(() => {
    document.title = isAdminAuth
      ? 'Admin sign in — AI Note Tracker'
      : isAdmin || isUser
        ? 'Dashboard — AI Note Tracker'
        : 'AI Note Tracker — Capture ideas at the speed of thought';
  }, [isAdmin, isAdminAuth, isUser]);

  return (
    <>
      <JellyPress />
      {isAdminAuth ? (
        <AdminAuth />
      ) : isAdmin ? (
        locked ? null : <AdminApp />
      ) : isUser ? (
        userLocked ? null : <UserApp />
      ) : (
        <LandingPage />
      )}
      {!isAdmin && !isAdminAuth && !isUser && <AuthModal />}
    </>
  );
}
