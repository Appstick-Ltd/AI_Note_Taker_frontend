import { AnimatePresence, motion } from 'motion/react';
import {
  CalendarClock,
  ChevronLeft,
  LayoutDashboard,
  LogOut,
  Menu,
  NotebookPen,
  Sparkles,
  UserRound,
  Video,
} from 'lucide-react';
import { useEffect, useState, type ComponentType } from 'react';
import { ApiError, dataApi, type ApiMeeting, type ApiNote, type ApiUser } from '../lib/api';
import { userSession } from '../lib/auth';
import { navigate } from '../lib/nav';
import { Avatar } from '../admin/ui';
import { MeetingsView, NotesView, OverviewView, ProfileView } from './views';

type View = 'overview' | 'notes' | 'meetings' | 'profile';

const views: { id: View; label: string; title: string; subtitle: string; icon: ComponentType<{ size?: number }> }[] = [
  { id: 'overview', label: 'Overview', title: 'Overview', subtitle: 'A quick look at your workspace.', icon: LayoutDashboard },
  { id: 'notes', label: 'My notes', title: 'My notes', subtitle: 'Voice, scan and manual notes you have captured.', icon: NotebookPen },
  { id: 'meetings', label: 'Meetings', title: 'Meetings', subtitle: 'Meetings your AI note taker has joined or will join.', icon: Video },
  { id: 'profile', label: 'Profile', title: 'Profile', subtitle: 'Your account and AI credits.', icon: UserRound },
];

export interface DashboardData {
  user: ApiUser;
  notes: ApiNote[];
  notesTotal: number;
  meetings: ApiMeeting[];
  meetingsTotal: number;
}

export function UserApp() {
  const session = userSession.get();
  const [view, setView] = useState<View>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const signOut = () => {
    userSession.end();
    navigate('/', { replace: true });
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // Confirm (and if needed refresh) the session before loading anything that belongs to the user.
        const user = await dataApi.me();
        const [notes, meetings] = await Promise.all([
          dataApi.notes(),
          // Meetings may be disabled on the server; treat that as an empty list.
          dataApi.meetings().catch(() => ({ items: [] as ApiMeeting[], total: 0 })),
        ]);
        if (cancelled) return;
        setData({
          user,
          notes: notes.items,
          notesTotal: notes.total,
          meetings: meetings.items,
          meetingsTotal: meetings.total,
        });
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          // Ending the session makes the app send the user to /login?next=/dashboard.
          userSession.end();
          return;
        }
        setError(err instanceof ApiError ? err.message : 'Could not load your data.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const meta = views.find((item) => item.id === view) ?? views[0];
  const user = data?.user ?? session?.user;
  const name = user?.name || 'Account';

  const changeView = (next: View) => {
    setView(next);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="admin">
      {sidebarOpen && <div className="sidebar-scrim" onClick={() => setSidebarOpen(false)} />}

      <aside className={`admin-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <button type="button" className="brand admin-brand" onClick={() => navigate('/')}>
          <span className="brand-mark">
            <Sparkles size={17} />
          </span>
          <span className="brand-name">
            AI Note <b>Tracker</b>
          </span>
        </button>

        <div className="sidebar-label">My workspace</div>

        <nav className="admin-nav">
          {views.map((item) => {
            const Icon = item.icon;
            const active = item.id === view;
            const count =
              item.id === 'notes' ? data?.notesTotal : item.id === 'meetings' ? data?.meetingsTotal : undefined;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${active ? 'is-active' : ''}`}
                onClick={() => changeView(item.id)}
              >
                {active && (
                  <motion.span
                    layoutId="user-nav-pill"
                    className="nav-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                  />
                )}
                <Icon size={18} />
                <span className="nav-item-label">{item.label}</span>
                {count !== undefined && <span className="nav-count">{count}</span>}
              </button>
            );
          })}
        </nav>

        {user && (
          <div className="sidebar-card">
            <div className="sidebar-card-head">
              <CalendarClock size={15} />
              <strong>AI credits</strong>
            </div>
            <p>
              {Math.max(user.ai_credits - user.ai_credits_used, 0)} of {user.ai_credits} left
            </p>
          </div>
        )}

        <div className="sidebar-foot">
          <button type="button" className="sidebar-back" onClick={() => navigate('/')}>
            <ChevronLeft size={16} />
            Back to site
          </button>
          <button type="button" className="sidebar-back" onClick={signOut}>
            <LogOut size={16} />
            Sign out
          </button>
          <div className="sidebar-user">
            <Avatar name={name} index={2} />
            <div>
              <strong>{name}</strong>
              <span>{user?.email}</span>
            </div>
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <button
            type="button"
            className="icon-btn menu-btn"
            aria-label="Open navigation"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={18} />
          </button>

          <div className="crumb">
            <span>My workspace</span>
            <i>/</i>
            <strong>{meta.title}</strong>
          </div>

          <div className="topbar-actions">
            <div className="topbar-user">
              <Avatar name={name} index={2} />
              <div>
                <strong>{name}</strong>
                <span>{user?.email}</span>
              </div>
            </div>
          </div>
        </header>

        <div className="admin-page-head">
          <div>
            <h1>{view === 'overview' ? `Hi, ${name.split(' ')[0]}` : meta.title}</h1>
            <p>{meta.subtitle}</p>
          </div>
        </div>

        <main className="admin-content">
          {loading ? (
            <div className="empty">
              <strong>Loading your workspace…</strong>
            </div>
          ) : error || !data ? (
            <div className="empty">
              <strong>{error || 'Could not load your data.'}</strong>
              <p>Check that the API is running, then reload this page.</p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={view}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                {view === 'overview' && (
                  <OverviewView data={data} onOpenNotes={() => changeView('notes')} onOpenMeetings={() => changeView('meetings')} />
                )}
                {view === 'notes' && <NotesView notes={data.notes} total={data.notesTotal} />}
                {view === 'meetings' && <MeetingsView meetings={data.meetings} total={data.meetingsTotal} />}
                {view === 'profile' && <ProfileView user={data.user} onSignOut={signOut} />}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>
    </div>
  );
}
