import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  FileText,
  Languages,
  LayoutDashboard,
  LogOut,
  Menu,
  Mic,
  Play,
  Search,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { navigate } from '../lib/nav';
import { USER_BASE, openAuth, useUserSession, userSession } from '../lib/auth';
import { SceneBoundary } from '../three/SceneBoundary';
import { AvailableEverywhere, HowItWorks, Testimonials } from './moreSections';
import { MobileDock } from './MobileDock';

const CosmicHero = lazy(() =>
  import('../three/CosmicHero').then((module) => ({ default: module.CosmicHero })),
);
import {
  CtaSection,
  FaqSection,
  FeatureStories,
  HighlightCarousel,
  IntegrationsSection,
  SecuritySection,
  TeamsToggle,
  TickerBand,
  UseCases,
  VideoShowcase,
} from './sections';
import { DemoModal } from './DemoVideo';
import { CountUp, Magnetic, Marquee, Reveal, SplitWords } from './ui';

const navLinks = [
  { label: 'Product tour', href: '#tour' },
  { label: 'Features', href: '#features' },
  { label: 'Integrations', href: '#integrations' },
  { label: 'Security', href: '#security' },
  { label: 'FAQ', href: '#faq' },
];

const productMenu = [
  { label: 'Bot-free capture', desc: 'Record in person or online', href: '#features' },
  { label: 'AI summaries', desc: 'Key points in seconds', href: '#how' },
  { label: 'Ask your notes', desc: 'Search everything you said', href: '#how' },
  { label: 'Languages', desc: '60+ languages, RTL ready', href: '#features' },
];

const logos = ['Northwind', 'Vertex', 'Lumen', 'Globex', 'Quanta', 'Initech', 'Halcyon', 'Everest'];

const stats = [
  { value: 95, decimals: 0, suffix: '%', label: 'of users stay fully present in the conversation' },
  { value: 6, decimals: 0, suffix: '+ hrs', label: 'saved on follow-up work every week' },
  { value: 3, decimals: 0, suffix: '×', label: 'faster from conversation to next step' },
];

const NAV_OFFSET = 88;

// Smooth-scrolls to a #section, accounting for the sticky header.
function goToSection(event: React.MouseEvent, href: string, after?: () => void) {
  if (!href.startsWith('#')) return;
  const target = document.getElementById(href.slice(1));
  if (!target) return;
  event.preventDefault();
  const top = target.getBoundingClientRect().top + window.scrollY - NAV_OFFSET + 1;
  window.scrollTo({ top, behavior: 'smooth' });
  window.history.replaceState(null, '', href);
  after?.();
}

function NavUser({ name, email }: { name: string; email: string }) {
  const [menu, setMenu] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const label = name?.trim() || email;
  const initials =
    label
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || '?';

  useEffect(() => {
    if (!menu) return;
    const onDown = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setMenu(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setMenu(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menu]);

  return (
    <div className={`navuser ${menu ? 'is-open' : ''}`} ref={ref}>
      <button
        type="button"
        className="navuser-btn"
        aria-haspopup="menu"
        aria-expanded={menu}
        onClick={() => setMenu((value) => !value)}
      >
        <span className="navuser-avatar">{initials}</span>
        <span className="navuser-name">{label}</span>
        <ChevronDown size={13} />
      </button>
      {menu && (
        <div className="navuser-menu" role="menu">
          <div className="navuser-head">
            <strong>{label}</strong>
            <span>{email}</span>
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenu(false);
              navigate(USER_BASE);
            }}
          >
            <LayoutDashboard size={15} /> Dashboard
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenu(false);
              userSession.end();
            }}
          >
            <LogOut size={15} /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}

function NavBar() {
  const session = useUserSession();
  const { scrollY, scrollYProgress } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState('');
  const itemRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);

  const openMenu = () => {
    window.clearTimeout(closeTimer.current);
    setMenuOpen(true);
  };
  const closeMenuSoon = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMenuOpen(false), 140);
  };

  // Close the Product menu on outside click / Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (event: MouseEvent) => {
      if (itemRef.current && !itemRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  // Highlight the nav link whose section is currently under the header.
  const syncActive = () => {
    let current = '';
    for (const link of navLinks) {
      const el = document.getElementById(link.href.slice(1));
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top <= NAV_OFFSET + 40 && rect.bottom > NAV_OFFSET + 40) current = link.href;
    }
    setActive(current);
  };

  // The nav turns light once it leaves the dark cosmic hero.
  const syncDark = () => {
    const sky = document.querySelector<HTMLElement>('.cosmic-sky');
    setDark(sky ? sky.getBoundingClientRect().bottom > 75 : false);
  };

  useEffect(() => {
    syncDark();
    syncActive();
    window.addEventListener('resize', syncDark);
    return () => window.removeEventListener('resize', syncDark);
  }, []);

  useMotionValueEvent(scrollY, 'change', (value) => {
    setScrolled(value > 20);
    syncDark();
    syncActive();
  });

  return (
    <>
      <motion.div className="scroll-progress" style={{ scaleX: scrollYProgress }} />
      <div className="announce">
        <div className="container announce-inner">
          <span className="announce-tag">New</span>
          <span className="announce-text">Ask AI across every note, meeting and scan.</span>
          <a href="#how" onClick={(e) => goToSection(e, '#how')}>
            See what&apos;s new <ArrowRight size={13} />
          </a>
        </div>
      </div>
      <header className={`nav ${scrolled ? 'is-scrolled' : ''} ${dark && !open ? 'is-dark' : ''}`}>
        <div className="container nav-inner">
          <button type="button" className="brand" onClick={() => navigate('/')}>
            <span className="brand-mark">
              <Sparkles size={17} />
            </span>
            <span className="brand-name">
              AI Note <b>Tracker</b>
            </span>
          </button>

          <nav className="nav-links" aria-label="Main">
            <div
              ref={itemRef}
              className={`nav-dropdown ${menuOpen ? 'is-open' : ''}`}
              onMouseEnter={openMenu}
              onMouseLeave={closeMenuSoon}
            >
              <button
                type="button"
                className="nav-trigger"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((value) => !value)}
              >
                Product <ChevronDown size={13} />
              </button>
              <div className="nav-menu" role="menu">
                {productMenu.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    role="menuitem"
                    onClick={(e) => goToSection(e, item.href, () => setMenuOpen(false))}
                  >
                    <strong>{item.label}</strong>
                    <span>{item.desc}</span>
                  </a>
                ))}
              </div>
            </div>
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`nav-link ${active === link.href ? 'is-active' : ''}`}
                aria-current={active === link.href ? 'true' : undefined}
                onClick={(e) => goToSection(e, link.href)}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="nav-actions">
            {session ? (
              <NavUser name={session.user.name} email={session.user.email} />
            ) : (
              <>
                <button type="button" className="nav-ghost" onClick={() => openAuth('login')}>
                  Log in
                </button>
                <Magnetic strength={7}>
                  <button type="button" className="btn btn-primary nav-cta" onClick={() => openAuth('signup')}>
                    Sign up free
                  </button>
                </Magnetic>
              </>
            )}
            <button
              type="button"
              className="nav-burger"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              className="nav-mobile"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="nav-mobile-inner">
                {navLinks.map((link) => (
                  <a key={link.href} href={link.href} onClick={(e) => goToSection(e, link.href, () => setOpen(false))}>
                    {link.label}
                  </a>
                ))}
                {session ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        navigate(USER_BASE);
                      }}
                    >
                      Dashboard · {session.user.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        userSession.end();
                      }}
                    >
                      Sign out
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      openAuth('login');
                    }}
                  >
                    Log in / Sign up
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}

const waveBars = Array.from(
  { length: 56 },
  (_, index) => 0.3 + Math.abs(Math.sin(index * 1.9)) * 0.7,
);

function HeroAppMock() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="hero-visual">
      <div className="hero-visual-grid" aria-hidden="true" />
      <motion.div
        className="hero-app"
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.35 }}
      >
        <aside className="app-rail">
          <span className="app-rail-logo">
            <Sparkles size={15} />
          </span>
          <span className="app-rail-icon is-active">
            <FileText size={15} />
          </span>
          <span className="app-rail-icon">
            <Search size={15} />
          </span>
          <span className="app-rail-icon">
            <Mic size={15} />
          </span>
          <span className="app-rail-icon">
            <Settings size={15} />
          </span>
        </aside>

        <div className="app-main">
          <div className="app-topbar">
            <span className="app-dots">
              <i />
              <i />
              <i />
            </span>
            <span className="app-topbar-title">Workspace · today</span>
            <span className="app-live">
              <span className="app-live-dot" />
              Recording
            </span>
          </div>

          <div className="app-body">
            <div className="app-list">
              <div className="app-list-item is-active">
                <span className="app-dot violet" />
                <div>
                  <strong>Q4 roadmap sync</strong>
                  <span>Voice · product</span>
                </div>
              </div>
              <div className="app-list-item">
                <span className="app-dot rose" />
                <div>
                  <strong>Client call — Sarah</strong>
                  <span>Voice · research</span>
                </div>
              </div>
              <div className="app-list-item">
                <span className="app-dot mint" />
                <div>
                  <strong>Whiteboard: auth flow</strong>
                  <span>Scan · 3 key points</span>
                </div>
              </div>
              <div className="app-list-item">
                <span className="app-dot amber" />
                <div>
                  <strong>Ideas on a walk</strong>
                  <span>Voice memo</span>
                </div>
              </div>
            </div>

            <div className="app-note">
              <div className="app-note-head">
                <div>
                  <h4>Q4 roadmap sync</h4>
                  <span className="app-note-meta">12:40 · 6 speakers · English</span>
                </div>
                <span className="app-badge">
                  <Sparkles size={11} /> AI summary
                </span>
              </div>

              <div className="app-wave">
                {waveBars.map((height, index) => (
                  <i
                    key={index}
                    style={{
                      height: `${height * 100}%`,
                      animationDelay: `${(index % 14) * 0.08}s`,
                      animationDuration: `${1.2 + (index % 5) * 0.18}s`,
                    }}
                  />
                ))}
              </div>

              <div className="app-summary">
                <span className="app-summary-label">Summary</span>
                <p>
                  Approve the annual plan first, finalise the onboarding copy, and resolve the offline
                  recording issue before Friday’s review.
                </p>

                <span className="app-summary-label">Action items</span>
                <ul className="app-task-list">
                  {['Approve annual plan', 'Finalise onboarding copy', 'Resolve offline recording issue'].map(
                    (task) => (
                      <li key={task}>
                        <span className="app-check">
                          <Check size={10} />
                        </span>
                        {task}
                      </li>
                    ),
                  )}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        className="hero-float float-a"
        animate={reduceMotion ? undefined : { y: [0, -10, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <span className="hero-float-icon mint">
          <Check size={13} />
        </span>
        <div>
          <strong>Summary ready</strong>
          <span>in 1.2 seconds</span>
        </div>
      </motion.div>

      <motion.div
        className="hero-float float-b"
        animate={reduceMotion ? undefined : { y: [0, 9, 0] }}
        transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
      >
        <span className="hero-float-icon violet">
          <Sparkles size={13} />
        </span>
        <div>
          <strong>3 action items</strong>
          <span>extracted for you</span>
        </div>
      </motion.div>

      <motion.div
        className="hero-float float-c"
        animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 1.1 }}
      >
        <span className="hero-float-icon indigo">
          <Languages size={13} />
        </span>
        <div>
          <strong>60+ languages</strong>
          <span>auto-detected</span>
        </div>
      </motion.div>
    </div>
  );
}

/** Layout position relative to the document (ignores transforms, unlike getBoundingClientRect). */
function pageTop(element: HTMLElement) {
  let top = 0;
  let node: HTMLElement | null = element;
  while (node) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return top;
}

function Hero({ onOpenDemo }: { onOpenDemo: () => void }) {
  const { scrollY } = useScroll();
  const visualY = useTransform(scrollY, [0, 700], [0, 60]);
  const sectionRef = useRef<HTMLElement>(null);
  const skyRef = useRef<HTMLDivElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const [horizon, setHorizon] = useState<number | null>(null);

  // The planet's rim sits just above the app mock, so measure where that is.
  useLayoutEffect(() => {
    const section = sectionRef.current;
    const sky = skyRef.current;
    const visual = visualRef.current;
    if (!section || !sky || !visual) return;

    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const gap = window.innerWidth < 820 ? 64 : 104;
        const next = Math.max(160, Math.round(pageTop(visual) - pageTop(sky) - gap));
        setHorizon((previous) => (previous === next ? previous : next));
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(section);
    observer.observe(sky);
    let alive = true;
    document.fonts?.ready.then(() => {
      if (alive) measure();
    });

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  const skyStyle = { '--horizon': horizon === null ? undefined : `${horizon}px` } as CSSProperties;

  return (
    <section className="hero hero-cosmic" ref={sectionRef}>
      <div className="cosmic-sky" ref={skyRef} aria-hidden="true" style={skyStyle}>
        <span className="cosmic-glow cosmic-glow-a" />
        <span className="cosmic-glow cosmic-glow-b" />
        <span className="cosmic-horizon" />
        <SceneBoundary
          fallback={
            <div className="cosmic-3d is-ready">
              <div className="cosmic-fallback" />
            </div>
          }
        >
          <Suspense fallback={null}>
            <CosmicHero horizon={horizon} />
          </Suspense>
        </SceneBoundary>
      </div>

      <div className="container hero-inner">
        <motion.div className="hero-copy" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }} initial="hidden" animate="show">
          <motion.span
            className="hero-badge"
            variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.6 } } }}
          >
            <span className="hero-badge-spark">
              <Sparkles size={13} />
            </span>
            Your AI notetaker for every meeting
            <i>new</i>
          </motion.span>

          <h1 className="hero-title">
            <SplitWords text="AI meeting notes," />
            <br />
            <span className="hero-title-accent">
              <span className="serif-italic">light-years</span> ahead.
            </span>
          </h1>

          <motion.p
            className="hero-sub"
            variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, delay: 0.1 } } }}
          >
            AI Note Tracker joins your Zoom, Google Meet and Teams calls — or records in person — then
            turns every conversation into accurate transcripts, crisp summaries and action items with
            owners. Stay in the moment; we&apos;ll take the notes.
          </motion.p>

          <motion.div
            className="hero-actions"
            variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, delay: 0.2 } } }}
          >
            <Magnetic strength={10}>
              <button type="button" className="btn btn-primary btn-lg" onClick={() => openAuth('signup')}>
                Start free — no card required
                <ArrowRight size={17} />
              </button>
            </Magnetic>
            <button type="button" className="btn btn-soft btn-lg" onClick={onOpenDemo}>
              <span className="btn-play">
                <Play size={12} fill="currentColor" />
              </span>
              Watch the demo
            </button>
          </motion.div>

          <motion.p
            className="hero-compliance"
            variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.8, delay: 0.3 } } }}
          >
            <span className="compliance-item">
              <Check size={13} /> SOC 2 Type II
            </span>
            <span className="compliance-sep" />
            <span className="compliance-item">
              <Check size={13} /> GDPR
            </span>
            <span className="compliance-sep" />
            <span className="compliance-item">
              <Check size={13} /> Private by default
            </span>
            <span className="compliance-sep" />
            <span className="compliance-item">
              <Check size={13} /> 60+ languages
            </span>
          </motion.p>
        </motion.div>

        <motion.div ref={visualRef} className="hero-visual-wrap" style={{ y: visualY }}>
          <HeroAppMock />
        </motion.div>
      </div>
    </section>
  );
}

function LogoStrip() {
  return (
    <section className="logos" aria-label="Trusted by">
      <div className="container">
        <p className="logos-label">
          <span className="logos-star">✦</span>
          Trusted by product, revenue and research teams worldwide
        </p>
      </div>
      <Marquee speed={36}>
        {logos.map((logo) => (
          <span className="logo-item" key={logo}>
            <span className="logo-glyph" />
            {logo}
          </span>
        ))}
      </Marquee>
    </section>
  );
}

function StatsBand() {
  return (
    <section className="stats-band">
      <div className="container">
        <Reveal>
          <span className="section-eyebrow center">The impact</span>
        </Reveal>
        <Reveal delay={0.05}>
          <h2 className="stats-title">Outcomes teams see in the first month</h2>
        </Reveal>
        <div className="stats-grid">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              className="stat"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.55, delay: index * 0.08 }}
            >
              <strong>
                <CountUp value={stat.value} decimals={stat.decimals} suffix={stat.suffix} />
              </strong>
              <span>{stat.label}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <button type="button" className="brand" onClick={() => navigate('/')}>
            <span className="brand-mark">
              <Sparkles size={17} />
            </span>
            <span className="brand-name">
              AI Note <b>Tracker</b>
            </span>
          </button>
          <p>Capture at the speed of thought, find it when it matters.</p>
          <div className="footer-social">
            <span>Android</span>
            <span>iOS</span>
            <span>Web</span>
          </div>
        </div>
        <div className="footer-links">
          <div>
            <h4>Product</h4>
            <a href="#features" onClick={(e) => goToSection(e, '#features')}>Features</a>
            <a href="#how" onClick={(e) => goToSection(e, '#how')}>How it works</a>
            <a href="#integrations" onClick={(e) => goToSection(e, '#integrations')}>Integrations</a>
            <a href="#security" onClick={(e) => goToSection(e, '#security')}>Security</a>
            <a href="#faq" onClick={(e) => goToSection(e, '#faq')}>FAQ</a>
          </div>
          <div>
            <h4>Workspace</h4>
            <button type="button" onClick={() => openAuth('login')}>
              Overview
            </button>
            <button type="button" onClick={() => openAuth('login')}>
              Users
            </button>
            <button type="button" onClick={() => openAuth('login')}>
              Notes
            </button>
            <button type="button" onClick={() => openAuth('login')}>
              AI usage
            </button>
          </div>
          <div>
            <h4>Company</h4>
            <span className="footer-static">About</span>
            <span className="footer-static">Careers</span>
            <span className="footer-static">Contact</span>
            <span className="footer-static">Privacy</span>
          </div>
          <div>
            <h4>Get the app</h4>
            <span className="footer-static">Android</span>
            <span className="footer-static">iOS</span>
            <span className="footer-static">Web dashboard</span>
          </div>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 AI Note Tracker. All rights reserved.</span>
        <span>Built with Flutter, Go and AI · Made for focus</span>
      </div>
    </footer>
  );
}

export function LandingPage() {
  const [demoOpen, setDemoOpen] = useState(false);
  const openDemo = () => setDemoOpen(true);

  return (
    <div className="landing">
      <NavBar />
      <main>
        <Hero onOpenDemo={openDemo} />
        <LogoStrip />
        <HowItWorks />
        <VideoShowcase onOpenDemo={openDemo} />
        <TickerBand />
        <HighlightCarousel />
        <TeamsToggle />
        <FeatureStories />
        <StatsBand />
        <IntegrationsSection />
        <AvailableEverywhere />
        <UseCases />
        <SecuritySection />
        <Testimonials />
        <FaqSection />
        <CtaSection />
      </main>
      <Footer />
      <MobileDock />
      <DemoModal open={demoOpen} onClose={() => setDemoOpen(false)} />
    </div>
  );
}
