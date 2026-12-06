import { Home, LayoutGrid, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { USER_BASE, openAuth, useUserSession } from '../lib/auth';
import { navigate } from '../lib/nav';

const tabs = [
  { id: 'top', label: 'Home', icon: Home },
  { id: 'features', label: 'Features', icon: LayoutGrid },
  { id: 'tour', label: 'Tour', icon: Play },
] as const;

type TabId = (typeof tabs)[number]['id'];

/** App-style bottom bar for phones: quick section jumps plus the main call to action. */
export function MobileDock() {
  const session = useUserSession();
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState<TabId>('top');

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setVisible(window.scrollY > 360);
      const mark = window.innerHeight * 0.4;
      // On the page the tour section comes before the features section.
      const tour = document.getElementById('tour')?.getBoundingClientRect().top ?? Infinity;
      const features = document.getElementById('features')?.getBoundingClientRect().top ?? Infinity;
      setActive(features <= mark ? 'features' : tour <= mark ? 'tour' : 'top');
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const tap = () => {
    if ('vibrate' in navigator) navigator.vibrate(8);
  };

  const jump = (id: TabId) => {
    tap();
    if (id === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
    else document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <nav className={`mdock ${visible ? 'is-visible' : ''}`} aria-label="Quick navigation" aria-hidden={!visible}>
      {tabs.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          className={`mdock-tab ${active === id ? 'is-active' : ''}`}
          onClick={() => jump(id)}
          tabIndex={visible ? 0 : -1}
          aria-current={active === id ? 'true' : undefined}
        >
          <Icon size={19} />
          {label}
        </button>
      ))}
      <button
        type="button"
        className="mdock-cta"
        tabIndex={visible ? 0 : -1}
        onClick={() => {
          tap();
          if (session) navigate(USER_BASE);
          else openAuth('signup');
        }}
      >
        {session ? 'Dashboard' : 'Sign up free'}
      </button>
    </nav>
  );
}
