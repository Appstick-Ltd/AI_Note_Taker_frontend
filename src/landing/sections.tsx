import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Boxes,
  Briefcase,
  Calendar,
  Check,
  ChevronDown,
  Code2,
  Cog,
  Database,
  FileText,
  Fingerprint,
  HeartHandshake,
  KeyRound,
  Languages,
  Lock,
  Mail,
  Megaphone,
  MessageSquare,
  Mic,
  Play,
  Quote,
  ScanLine,
  Search,
  Server,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
  Zap,
} from 'lucide-react';
import { lazy, Suspense, useRef, useState, type ReactNode } from 'react';
import { navigate } from '../lib/nav';
import { SceneBoundary } from '../three/SceneBoundary';
import { TourVideo } from './DemoVideo';
import { Magnetic, Marquee, Reveal } from './ui';

const OrbitScene = lazy(() =>
  import('../three/LandingScenes').then((module) => ({ default: module.OrbitScene })),
);
const CtaStarfield = lazy(() =>
  import('../three/LandingScenes').then((module) => ({ default: module.CtaStarfield })),
);

/* ------------------------------------------------------------------ */
/*  Section heading                                                    */
/* ------------------------------------------------------------------ */

function SectionHead({
  eyebrow,
  title,
  sub,
  align = 'center',
}: {
  eyebrow?: string;
  title: ReactNode;
  sub?: string;
  align?: 'center' | 'left';
}) {
  return (
    <div className={`section-head ${align === 'left' ? 'is-left' : ''}`}>
      {eyebrow && (
        <Reveal>
          <span className="section-eyebrow">
            <span className="section-eyebrow-dot" />
            {eyebrow}
          </span>
        </Reveal>
      )}
      <Reveal delay={0.05}>
        <h2>{title}</h2>
      </Reveal>
      {sub && (
        <Reveal delay={0.1}>
          <p className="section-sub">{sub}</p>
        </Reveal>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Ticker                                                             */
/* ------------------------------------------------------------------ */

const tickerItems = [
  'Speaker-aware transcripts',
  'Action items with owners',
  'Answers with citations',
  '60+ languages',
  'Private by default',
];

export function TickerBand() {
  return (
    <section className="ticker" aria-hidden="true">
      <Marquee speed={30}>
        {tickerItems.map((item) => (
          <span className="ticker-item" key={item}>
            <Sparkles size={16} />
            {item}
          </span>
        ))}
      </Marquee>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Product tour                                                       */
/* ------------------------------------------------------------------ */

const tourPoints = [
  'No bot joins the call',
  'Speaker-aware transcript',
  'Action items with owners',
  'Answers with citations',
];

export function VideoShowcase({ onOpenDemo }: { onOpenDemo: () => void }) {
  return (
    <section className="section video-section" id="tour">
      <div className="container">
        <SectionHead
          eyebrow="Product tour"
          title={
            <>
              See how a conversation
              <br />
              <span className="text-gradient">becomes next steps.</span>
            </>
          }
          sub="A quick walkthrough of capture, transcription and summaries — the way your team will actually use it."
        />

        <Reveal className="video-wrap" y={30}>
          <TourVideo autoPlay />
        </Reveal>

        <Reveal delay={0.08}>
          <div className="video-meta">
            <div className="video-meta-points">
              {tourPoints.map((point) => (
                <span key={point}>
                  <Check size={12} />
                  {point}
                </span>
              ))}
            </div>
            <button type="button" className="btn btn-soft btn-sm" onClick={onOpenDemo}>
              <span className="btn-play">
                <Play size={12} fill="currentColor" />
              </span>
              Open full screen
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Highlight carousel                                                 */
/* ------------------------------------------------------------------ */

const highlights = [
  {
    tag: 'Capture',
    title: 'Capture notes your way',
    body: 'Bot or no bot — record online meetings, lectures or in-person conversations right on your device.',
    icon: <Mic size={15} />,
    rows: ['Listening on this device', 'No meeting bot joins', 'Works online & offline'],
    accent: 'violet',
  },
  {
    tag: 'Summaries',
    title: 'AI summaries, instantly',
    body: 'Clean notes, key points and action items are ready the moment your conversation ends.',
    icon: <Sparkles size={15} />,
    rows: ['One-line recap', 'Key points & decisions', 'Action items with owners'],
    accent: 'indigo',
  },
  {
    tag: 'Ask AI',
    title: 'Ask across everything',
    body: 'Search transcripts by meaning, not just keywords, and get an answer with the source attached.',
    icon: <Search size={15} />,
    rows: ['“What did we decide?”', 'Answers with citations', 'Across every note type'],
    accent: 'rose',
  },
  {
    tag: 'Trackers',
    title: 'Never miss a key moment',
    body: 'Flag topics, competitors or pricing mentions automatically and revisit them in one click.',
    icon: <Bell size={15} />,
    rows: ['Custom keyword alerts', 'Highlight every topic', 'Jump straight to the moment'],
    accent: 'mint',
  },
];

function MiniMock({ tag, rows, accent }: { tag: string; rows: string[]; accent: string }) {
  return (
    <div className="mini-mock">
      <div className="mini-mock-bar">
        <span className="mini-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="mini-tag">{tag}</span>
      </div>
      <div className="mini-mock-body">
        <div className={`mini-orb ${accent}`}>
          <Sparkles size={16} />
        </div>
        {rows.map((row, index) => (
          <div className="mini-row" key={row}>
            <span className={`mini-row-dot ${accent}`} />
            <span style={{ width: `${92 - index * 12}%` }}>{row}</span>
          </div>
        ))}
        <div className="mini-progress">
          <span />
        </div>
      </div>
    </div>
  );
}

export function HighlightCarousel() {
  const scroller = useRef<HTMLDivElement>(null);

  const scrollBy = (direction: number) => {
    scroller.current?.scrollBy({ left: direction * 360, behavior: 'smooth' });
  };

  return (
    <section className="section highlights" id="features">
      <div className="container">
        <div className="carousel-head">
          <SectionHead
            eyebrow="What it does"
            align="left"
            title={
              <>
                Everything you need to
                <br />
                <span className="text-gradient">stay in the moment.</span>
              </>
            }
            sub="Capture, understand and recall — the whole loop lives in one calm, private place."
          />
          <div className="carousel-nav">
            <button type="button" aria-label="Previous" onClick={() => scrollBy(-1)}>
              <ArrowLeft size={18} />
            </button>
            <button type="button" aria-label="Next" onClick={() => scrollBy(1)}>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>

      <div className="carousel" ref={scroller}>
        {highlights.map((item) => (
          <article className="highlight-card" key={item.title}>
            <div className="highlight-visual">
              <MiniMock tag={item.tag} rows={item.rows} accent={item.accent} />
            </div>
            <div className="highlight-copy">
              <span className={`highlight-chip ${item.accent}`}>
                {item.icon}
                {item.tag}
              </span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Teams / individuals toggle                                         */
/* ------------------------------------------------------------------ */

type Mode = 'teams' | 'individuals';

const toggleContent: Record<
  Mode,
  {
    tab: string;
    eyebrow: string;
    title: string;
    body: string;
    points: string[];
    note: { title: string; meta: string; summary: string; items: string[] };
  }
> = {
  teams: {
    tab: 'For teams',
    eyebrow: 'Shared visibility',
    title: 'One source of truth for every conversation',
    body: 'Give your team a shared picture across customer calls, internal syncs and strategy sessions — so decisions stay visible and follow-through is consistent.',
    points: [
      'Shared notes, transcripts and highlights',
      'Search conversations across the whole team',
      'Standard summaries for every account',
      'Roles and permissions that scale',
    ],
    note: {
      title: 'Renewal call — Northwind',
      meta: 'Voice · 31 min · 4 action items',
      summary:
        'Pricing objection on seats, security review requested, decision expected next Tuesday. Owner: growth team.',
      items: ['Send security review', 'Draft seat-based pricing', 'Schedule follow-up'],
    },
  },
  individuals: {
    tab: 'For individuals',
    eyebrow: 'Fully present',
    title: 'Remember everything, without taking notes',
    body: 'Capture lectures, client calls, interviews and ideas on a walk. Get clear summaries and instant follow-ups without scrambling to write anything down.',
    points: [
      'Automatic notes and summaries',
      'Action items, key moments and context',
      'Ask questions across your whole archive',
      'Sync wherever you already work',
    ],
    note: {
      title: 'Product interview — Sarah',
      meta: 'Voice · 22 min · 3 key points',
      summary:
        'Records every client call and wants search across audio, not just text. Biggest frustration is re-listening to find one quote.',
      items: ['Search audio by meaning', 'Share a highlight clip', 'Tag by client'],
    },
  },
};

function WorkspacePanel({ mode }: { mode: Mode }) {
  const data = toggleContent[mode];

  return (
    <motion.div
      key={mode}
      className="workspace-mock"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="workspace-top">
        <span className="workspace-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="workspace-title">{mode === 'teams' ? 'Team workspace' : 'My workspace'}</span>
        <span className="workspace-pill">{mode === 'teams' ? '6 members' : 'Solo'}</span>
      </div>

      <div className="workspace-body">
        <div className="workspace-side">
          {['Today', 'This week', 'Clients', 'Personal'].map((item, index) => (
            <div className={`workspace-nav ${index === 0 ? 'is-active' : ''}`} key={item}>
              <span className="workspace-nav-dot" />
              {item}
            </div>
          ))}
          <div className="workspace-side-foot">
            <Sparkles size={13} />
            AI index
          </div>
        </div>

        <div className="workspace-note">
          <div className="workspace-note-head">
            <strong>{data.note.title}</strong>
            <span>{data.note.meta}</span>
          </div>
          <div className="workspace-tags">
            <span className="workspace-tag violet">AI summary</span>
            <span className="workspace-tag">voice</span>
            <span className="workspace-tag">{mode === 'teams' ? 'shared' : 'private'}</span>
          </div>
          <p className="workspace-summary">{data.note.summary}</p>
          <ul className="workspace-list">
            {data.note.items.map((item) => (
              <li key={item}>
                <span className="workspace-check">
                  <Check size={10} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  );
}

export function TeamsToggle() {
  const [mode, setMode] = useState<Mode>('teams');
  const data = toggleContent[mode];

  return (
    <section className="section toggle-section">
      <div className="container">
        <SectionHead
          eyebrow="Built for any size"
          title={
            <>
              Whether you&apos;re a team of 1
              <br />
              or 1,000, you&apos;re covered.
            </>
          }
        />

        <div className="toggle-tabs" role="tablist" aria-label="Workspace type">
          {(Object.keys(toggleContent) as Mode[]).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={mode === key}
              className={mode === key ? 'is-active' : ''}
              onClick={() => setMode(key)}
            >
              {mode === key && (
                <motion.span
                  layoutId="toggle-pill"
                  className="toggle-pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              <span className="toggle-tab-label">{toggleContent[key].tab}</span>
            </button>
          ))}
        </div>

        <div className="toggle-body">
          <motion.div
            key={mode}
            className="toggle-grid"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="toggle-copy">
              <span className="section-eyebrow">{data.eyebrow}</span>
              <h3>{data.title}</h3>
              <p>{data.body}</p>
              <ul className="feature-list">
                {data.points.map((point) => (
                  <li key={point}>
                    <span className="list-check">
                      <Check size={12} />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
              <a className="text-link" href="#how">
                See how it works <ArrowRight size={15} />
              </a>
            </div>
            <WorkspacePanel mode={mode} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Feature stories (alternating)                                      */
/* ------------------------------------------------------------------ */

function ClarityVisual() {
  return (
    <div className="story-visual clarity">
      <div className="clarity-transcript">
        <div className="clarity-head">
          <span className="clarity-live" /> Transcript
        </div>
        {[
          ['Speaker 1', 'Let’s ship the annual plan first and then revisit seats.'],
          ['Speaker 2', 'Agreed — I’ll finalise the onboarding copy today.'],
          ['Speaker 1', 'Great, and the offline bug needs sign-off before Friday.'],
        ].map(([who, line], index) => (
          <div className="clarity-line" key={index}>
            <strong>{who}</strong>
            <span>{line}</span>
          </div>
        ))}
      </div>

      <motion.div
        className="clarity-summary"
        initial={{ opacity: 0, x: 20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <span className="clarity-badge">
          <Sparkles size={11} /> AI summary
        </span>
        <h5>Decisions</h5>
        <p>Ship the pricing refresh with the annual plan first, then revisit seat-based pricing.</p>
        <h5>Action items</h5>
        <ul>
          {['Finalise onboarding copy', 'Resolve offline recording issue', 'Update pricing page'].map((item) => (
            <li key={item}>
              <span className="workspace-check">
                <Check size={10} />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </motion.div>
    </div>
  );
}

function MomentumVisual() {
  return (
    <div className="story-visual momentum">
      <div className="ask-box">
        <div className="ask-field">
          <Search size={15} />
          <span>What did we decide about pricing?</span>
          <span className="ask-kbd">⌘K</span>
        </div>
        <motion.div
          className="ask-answer"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6, delay: 0.15 }}
        >
          <span className="ask-answer-label">
            <Sparkles size={11} /> Answer
          </span>
          <p>
            You decided to ship the annual plan first and revisit seat-based pricing after the
            security review.
          </p>
          <div className="ask-sources">
            <span>
              <FileText size={12} /> Q4 roadmap sync
            </span>
            <span>
              <FileText size={12} /> Renewal call — Northwind
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function EverywhereVisual() {
  return (
    <div className="story-visual everywhere">
      <SceneBoundary fallback={<div className="orbit-fallback" aria-hidden="true"><span /><span /><i /></div>}>
        <Suspense fallback={null}>
          <OrbitScene />
        </Suspense>
      </SceneBoundary>
      <div className="orbit-caption">
        <span className="orbit-caption-dot" />
        Synced everywhere, automatically
      </div>
    </div>
  );
}

const stories = [
  {
    id: 'clarity',
    eyebrow: 'Clarity',
    title: 'Summaries you can act on with confidence',
    body: 'Accurate, speaker-aware transcripts, instant summaries and assigned action items — with consistent quality across every call.',
    points: ['Speaker-aware transcripts', 'One-click summaries', 'Action items with owners'],
    visual: <ClarityVisual />,
    reverse: false,
  },
  {
    id: 'momentum',
    eyebrow: 'Momentum',
    title: 'Ask anything about your notes',
    body: 'Search everything you ever said and get answers with the source attached. Customize summaries for your workflow so you spend less time searching and more time doing.',
    points: ['Natural-language search', 'Answers with citations', 'Custom summary templates'],
    visual: <MomentumVisual />,
    reverse: true,
  },
  {
    id: 'everywhere',
    eyebrow: 'Everywhere',
    title: 'Works wherever you already work',
    body: 'Notes, insights and action items sync to the tools your team already uses — automatically, in the background, with no copy-paste.',
    points: ['Sync to chat, CRM and docs', 'Automations that just run', 'One account, every device'],
    visual: <EverywhereVisual />,
    reverse: false,
  },
];

export function FeatureStories() {
  return (
    <section className="section stories" id="how">
      <div className="container">
        <SectionHead
          eyebrow="Why it feels different"
          title={
            <>
              Clear notes. Real momentum.
              <br />
              <span className="text-gradient">Everywhere you work.</span>
            </>
          }
          sub="Three things set AI Note Tracker apart: clarity you can trust, momentum you can feel, and a workflow that follows you everywhere."
        />

        <div className="stories-list">
          {stories.map((story, index) => (
            <div className={`story ${story.reverse ? 'is-reverse' : ''}`} key={story.id} id={story.id}>
              <Reveal className="story-copy">
                <span className={`story-eyebrow ${story.id}`}>{story.eyebrow}</span>
                <h3>{story.title}</h3>
                <p>{story.body}</p>
                <ul className="feature-list">
                  {story.points.map((point) => (
                    <li key={point}>
                      <span className="list-check">
                        <Check size={12} />
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
                <a className="text-link" href="#get-started">
                  Get started — it&apos;s free <ArrowRight size={15} />
                </a>
              </Reveal>
              <Reveal className="story-visual-wrap" delay={0.08} y={30}>
                {story.visual}
              </Reveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Integrations                                                       */
/* ------------------------------------------------------------------ */

const integrations = [
  { icon: Video, label: 'Video calls' },
  { icon: Calendar, label: 'Calendar' },
  { icon: Database, label: 'CRM' },
  { icon: FileText, label: 'Docs' },
  { icon: MessageSquare, label: 'Team chat' },
  { icon: Boxes, label: 'Project tools' },
  { icon: Mail, label: 'Email' },
  { icon: Zap, label: 'Automations' },
];

export function IntegrationsSection() {
  return (
    <section className="section integrations" id="integrations">
      <div className="container">
        <SectionHead
          eyebrow="Zero friction"
          title="Works with the tools you already use"
          sub="Your notes, insights and action items flow into the places your team already lives — no copy-paste required."
        />

        <div className="integrations-grid">
          {integrations.map((item, index) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.label} delay={index * 0.04} className="integration-tile">
                <span className="integration-icon">
                  <Icon size={20} />
                </span>
                <span className="integration-label">{item.label}</span>
                <span className="integration-check">
                  <Check size={12} />
                </span>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={0.1}>
          <div className="integrations-note">
            <span className="integrations-note-dot" />
            Sync once, and every meeting, note and follow-up shows up where it belongs.
            <a href="#get-started">
              Explore integrations <ArrowRight size={14} />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Use cases                                                          */
/* ------------------------------------------------------------------ */

const useCases = [
  {
    id: 'sales',
    label: 'Sales',
    icon: Briefcase,
    title: 'Stay sharp, engage deeper, close faster',
    body: 'Capture context, track engagement and keep follow-ups moving while you focus on the conversation.',
    points: ['Call recaps ready in seconds', 'Objections and next steps extracted', 'Searchable history by account'],
    noteTitle: 'Renewal call — Northwind',
    noteMeta: 'Voice · 31 min · 2 objections',
    noteSummary: 'Pricing objection on seats, security review requested, decision expected next Tuesday.',
  },
  {
    id: 'customer-success',
    label: 'Success',
    icon: HeartHandshake,
    title: 'Stronger relationships, better retention',
    body: 'Surface risks and opportunities, automate follow-ups and spot trends across every customer conversation.',
    points: ['Key moments captured', 'Risks flagged automatically', 'Trends across accounts'],
    noteTitle: 'Quarterly check-in — Acme',
    noteMeta: 'Voice · 26 min · 1 risk',
    noteSummary: 'Adoption is up, but onboarding is a blocker for two new teams. Owner: CS.',
  },
  {
    id: 'marketing',
    label: 'Marketing',
    icon: Megaphone,
    title: 'Less clerical, more creative',
    body: 'Catch trending feedback and changes in sentiment, and harvest insights for content and campaigns.',
    points: ['Customer quotes, findable', 'Sentiment shifts tracked', 'Research calls searchable'],
    noteTitle: 'Positioning interview — Vertex',
    noteMeta: 'Voice · 18 min · 5 quotes',
    noteSummary: 'Buyers describe the product as “calm” and “private” — strong candidates for the homepage.',
  },
  {
    id: 'operations',
    label: 'Operations',
    icon: Cog,
    title: 'Less overhead, more progress',
    body: 'Track everything, get clear action points from every conversation and move from “we should” to “done”.',
    points: ['Owners and deadlines captured', 'Decisions logged', 'Cross-team context shared'],
    noteTitle: 'Vendor review',
    noteMeta: 'Voice · 40 min · 3 decisions',
    noteSummary: 'Renew the current vendor, start a backup evaluation, and cut two unused seats.',
  },
  {
    id: 'hr',
    label: 'HR & Talent',
    icon: Users,
    title: 'Stronger, happier teams',
    body: 'Spot the patterns that predict success, streamline interviews and give new hires the context to flourish.',
    points: ['Structured interview notes', 'Consistent scoring', 'Onboarding highlights'],
    noteTitle: 'Interview — Product designer',
    noteMeta: 'Voice · 45 min · scorecard',
    noteSummary: 'Strong systems thinking, clear communicator, needs a deeper portfolio follow-up.',
  },
  {
    id: 'engineering',
    label: 'Engineering',
    icon: Code2,
    title: 'Build what matters',
    body: 'Synthesize feature requests, monitor satisfaction and keep technical decisions documented.',
    points: ['Feature requests synthesized', 'Decisions with context', 'Bug reports captured'],
    noteTitle: 'Platform sync',
    noteMeta: 'Voice · 28 min · 2 blockers',
    noteSummary: 'Offline capture is the release blocker; auth flow needs one more security review.',
  },
];

export function UseCases() {
  const [activeId, setActiveId] = useState(useCases[0].id);
  const active = useCases.find((item) => item.id === activeId) ?? useCases[0];

  return (
    <section className="section usecases">
      <div className="container">
        <SectionHead
          eyebrow="Every team in flow"
          title="One platform, every team"
          sub="Purpose-built workflows for every team that runs on conversation."
        />

        <div className="usecase-tabs" role="tablist" aria-label="Teams">
          {useCases.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={isActive ? 'is-active' : ''}
                onClick={() => setActiveId(item.id)}
              >
                {isActive && (
                  <motion.span
                    layoutId="usecase-pill"
                    className="usecase-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                  />
                )}
                <span className="usecase-tab-label">
                  <Icon size={15} />
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="usecase-body">
          <motion.div
            key={active.id}
            className="usecase-grid"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="usecase-copy">
              <h3>{active.title}</h3>
              <p>{active.body}</p>
              <ul className="feature-list">
                {active.points.map((point) => (
                  <li key={point}>
                    <span className="list-check">
                      <Check size={12} />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => navigate('/admin')}>
                Open the dashboard
                <ArrowRight size={15} />
              </button>
            </div>

            <div className="usecase-note">
              <span className="usecase-note-badge">
                <Sparkles size={11} /> AI summary
              </span>
              <strong>{active.noteTitle}</strong>
              <span className="usecase-note-meta">{active.noteMeta}</span>
              <p>{active.noteSummary}</p>
              <div className="usecase-note-foot">
                <span className="mock-tag">tags</span>
                <span className="mock-tag">action items</span>
                <span className="mock-tag">searchable</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Security                                                           */
/* ------------------------------------------------------------------ */

const securityFacts = [
  { icon: Lock, title: 'Encrypted at rest', body: 'AES-256-GCM seals notes and attachments before they reach the database.' },
  { icon: KeyRound, title: 'Hashed passwords', body: 'Passwords are hashed with bcrypt, never stored or logged in plain text.' },
  { icon: ShieldCheck, title: 'Rotating sessions', body: 'Short-lived access tokens with refresh tokens you can revoke anytime.' },
  { icon: Fingerprint, title: 'Guest quota by device', body: 'Two notes tied to a device ID, migrated to your account when you sign up.' },
  { icon: Server, title: 'Rate-limited auth', body: 'Login, OTP and reset routes are rate limited to slow down abuse.' },
  { icon: Sparkles, title: 'Your notes stay yours', body: 'Grounding runs on your own notes; they are never used to train a public model.' },
];

const compliance = ['SOC 2 Type II', 'GDPR', 'HIPAA', 'SSO / SCIM'];

export function SecuritySection() {
  return (
    <section className="section security" id="security">
      <div className="container">
        <SectionHead
          eyebrow="Privacy & security"
          title="Enterprise-grade security, by default"
          sub="Notes are personal. The stack treats them that way, from the database to the token in your pocket."
        />

        <div className="security-badges">
          {compliance.map((badge) => (
            <Reveal key={badge} className="security-badge">
              <ShieldCheck size={15} />
              {badge}
            </Reveal>
          ))}
        </div>

        <Reveal className="security-panel">
          <div className="security-glow" aria-hidden="true" />
          <div className="security-grid">
            {securityFacts.map((fact) => {
              const Icon = fact.icon;
              return (
                <div className="security-fact" key={fact.title}>
                  <span className="security-fact-icon">
                    <Icon size={17} />
                  </span>
                  <h3>{fact.title}</h3>
                  <p>{fact.body}</p>
                </div>
              );
            })}
          </div>
          <div className="security-strip">
            <span>Go · Fiber</span>
            <span>PostgreSQL 16</span>
            <span>AI 2.0 Flash</span>
            <span>Groq Whisper</span>
            <span>JWT HS256</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  FAQ                                                                */
/* ------------------------------------------------------------------ */

const faqs = [
  {
    q: 'What makes this different from a notes app?',
    a: 'A notes app stores what you type. AI Note Tracker captures what you say or scan, then produces the transcript, summary, key points and action items for you — and makes all of it searchable.',
  },
  {
    q: 'Does a bot join my meetings?',
    a: 'No. There is no meeting bot and no plugin to install. The app captures audio on your device, which means the same workflow works for online calls, lectures and in-person conversations.',
  },
  {
    q: 'Is it free to start?',
    a: 'Yes. Guest mode gives you two notes with no card and no account. Create an account when you want more, and your guest notes migrate with you.',
  },
  {
    q: 'Which languages are supported?',
    a: '60+ languages, including Bengali, Hindi, Arabic, Japanese and Korean. The interface — including right-to-left direction — switches with the language, detected from your region on first launch.',
  },
  {
    q: 'Can I search old notes?',
    a: 'Yes. Search runs across note titles, tags and transcripts, and Ask AI answers questions using your own notes with the source note attached.',
  },
  {
    q: 'Where is my data stored?',
    a: 'In a PostgreSQL database behind the Go API, encrypted at rest with AES-256-GCM. Every request is authenticated with your short-lived JWT, and guest notes stay tied to your device ID until you sign up.',
  },
];

export function FaqSection() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="section faq" id="faq">
      <div className="container faq-grid">
        <div className="faq-intro">
          <span className="section-eyebrow">
            <span className="section-eyebrow-dot" />
            FAQ
          </span>
          <h2>Questions, answered</h2>
          <p className="section-sub">
            Still curious? The dashboard is open — every number in it is the same shape as the real
            workspace.
          </p>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => navigate('/admin')}>
            Open the dashboard
            <ArrowRight size={15} />
          </button>
        </div>

        <div className="faq-list">
          {faqs.map((faq, index) => {
            const isOpen = open === index;
            return (
              <div className={`faq-item ${isOpen ? 'is-open' : ''}`} key={faq.q}>
                <button
                  type="button"
                  className="faq-q"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : index)}
                >
                  <span>{faq.q}</span>
                  <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.25 }}>
                    <ChevronDown size={18} />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      className="faq-a"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <p>{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  CTA                                                                */
/* ------------------------------------------------------------------ */

export function CtaSection() {
  return (
    <section className="section cta-section" id="get-started">
      <div className="container">
        <Reveal className="cta-card">
          <SceneBoundary>
            <Suspense fallback={null}>
              <CtaStarfield />
            </Suspense>
          </SceneBoundary>
          <div className="cta-blob blob-a" aria-hidden="true" />
          <div className="cta-blob blob-b" aria-hidden="true" />
          <div className="cta-content">
            <span className="cta-eyebrow">
              <Sparkles size={13} /> Stop guessing. Start asking.
            </span>
            <h2>Be present. We&apos;ll remember.</h2>
            <p>
              Two free notes, no card, no bot. Open the workspace dashboard and see what your notes and
              AI usage actually look like.
            </p>
            <div className="cta-actions">
              <Magnetic>
                <button type="button" className="btn btn-light btn-lg" onClick={() => navigate('/admin')}>
                  Start free — no card required
                  <ArrowRight size={16} />
                </button>
              </Magnetic>
              <a className="btn btn-ghost-light btn-lg" href="#features">
                Explore features
              </a>
            </div>
            <p className="cta-fineprint">
              <Quote size={12} /> Guest mode · 2 notes · 60+ languages
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
