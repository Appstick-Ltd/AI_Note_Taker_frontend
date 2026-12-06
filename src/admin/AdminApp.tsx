import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  Bot,
  ChevronLeft,
  LogOut,
  LayoutDashboard,
  Menu,
  NotebookPen,
  Sparkles,
  Users as UsersIcon,
} from 'lucide-react';
import { useState, type ComponentType } from 'react';
import { notifications } from '../data/mock';
import { API_INFO } from '../lib/api';
import { ADMIN_AUTH, adminSession } from '../lib/auth';
import { navigate } from '../lib/nav';
import { AiUsageView } from './views/AiUsage';
import { NotesView } from './views/Notes';
import { Overview } from './views/Overview';
import { UsersView } from './views/Users';
import { Avatar } from './ui';

type View = 'overview' | 'users' | 'notes' | 'ai';

interface ViewMeta {
  id: View;
  label: string;
  icon: ComponentType<{ size?: number }>;
  title: string;
  subtitle: string;
  count?: string;
}

const views: ViewMeta[] = [
  {
    id: 'overview',
    label: 'Overview',
    icon: LayoutDashboard,
    title: 'Overview',
    subtitle: 'How the workspace is doing today.',
  },
  {
    id: 'users',
    label: 'Users',
    icon: UsersIcon,
    title: 'Users',
    subtitle: 'Members and guest sessions across every region.',
    count: '4.8k',
  },
  {
    id: 'notes',
    label: 'Notes',
    icon: NotebookPen,
    title: 'Notes',
    subtitle: 'Everything captured through voice, scan and manual entry.',
    count: '27.9k',
  },
  {
    id: 'ai',
    label: 'AI usage',
    icon: Bot,
    title: 'AI usage',
    subtitle: 'AI summaries, Whisper transcriptions and latency.',
  },
];

export function AdminApp() {
  const [view, setView] = useState<View>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const meta = views.find((item) => item.id === view) ?? views[0];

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

        <div className="sidebar-label">Workspace</div>

        <nav className="admin-nav">
          {views.map((item) => {
            const Icon = item.icon;
            const active = item.id === view;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${active ? 'is-active' : ''}`}
                onClick={() => changeView(item.id)}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="nav-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                  />
                )}
                <Icon size={18} />
                <span className="nav-item-label">{item.label}</span>
                {item.count && <span className="nav-count">{item.count}</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-card">
          <div className="sidebar-card-head">
            <span className="pulse-dot" />
            <strong>{API_INFO.isLocal ? 'Local API' : 'Live API'}</strong>
          </div>
          <p>Fiber · PostgreSQL · AI Engine</p>
          <span className="sidebar-card-meta" title={API_INFO.host}>
            {API_INFO.host}
          </span>
        </div>

        <div className="sidebar-foot">
          <button type="button" className="sidebar-back" onClick={() => navigate('/')}>
            <ChevronLeft size={16} />
            Back to site
          </button>
          <button
            type="button"
            className="sidebar-back"
            onClick={() => {
              adminSession.end();
              navigate(ADMIN_AUTH);
            }}
          >
            <LogOut size={16} />
            Sign out
          </button>
          <div className="sidebar-user">
            <Avatar name="Admin" index={1} />
            <div>
              <strong>Admin</strong>
              <span>Administrator</span>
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
            <span>Workspace</span>
            <i>/</i>
            <strong>{meta.title}</strong>
          </div>

          <div className="topbar-actions">
            <span className="env-chip">
              <span className="pulse-dot" />
              Live data
            </span>

            <div className="popover-wrap">
              <button
                type="button"
                className="icon-btn"
                aria-label="Notifications"
                onClick={() => setNotificationsOpen((open) => !open)}
              >
                <Bell size={18} />
                <span className="dot-badge" />
              </button>
              <AnimatePresence>
                {notificationsOpen && (
                  <motion.div
                    className="popover"
                    initial={{ opacity: 0, y: -8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.98 }}
                    transition={{ duration: 0.18 }}
                  >
                    <header>
                      <strong>Notifications</strong>
                      <button type="button" className="link-btn" onClick={() => setNotificationsOpen(false)}>
                        Close
                      </button>
                    </header>
                    {notifications.map((item) => (
                      <div className="popover-item" key={item.title}>
                        <strong>{item.title}</strong>
                        <p>{item.body}</p>
                        <span>{item.time}</span>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="topbar-user">
              <Avatar name="Admin" index={1} />
              <div>
                <strong>Admin</strong>
                <span>Administrator</span>
              </div>
            </div>
          </div>
        </header>

        <div className="admin-page-head">
          <div>
            <h1>{meta.title}</h1>
            <p>{meta.subtitle}</p>
          </div>
          <span className="range-chip">Nov 5 – Nov 18, 2026</span>
        </div>

        <main className="admin-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              {view === 'overview' && <Overview onOpenUsers={() => changeView('users')} />}
              {view === 'users' && <UsersView />}
              {view === 'notes' && <NotesView />}
              {view === 'ai' && <AiUsageView />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
