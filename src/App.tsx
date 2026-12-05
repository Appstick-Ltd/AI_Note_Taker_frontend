import { useEffect, useState } from 'react';
import { LandingPage } from './landing/LandingPage';
import { AdminApp } from './admin/AdminApp';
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
  const isAdmin = pathname.startsWith('/admin');

  useEffect(() => {
    document.title = isAdmin
      ? 'Dashboard — AI Note Tracker'
      : 'AI Note Tracker — Capture ideas at the speed of thought';
  }, [isAdmin]);

  return (
    <>
      <JellyPress />
      {isAdmin ? <AdminApp /> : <LandingPage />}
    </>
  );
}
