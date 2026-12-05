import {
  AudioLines,
  Bot,
  CalendarCheck,
  Check,
  Globe,
  ListChecks,
  Monitor,
  Quote,
  Smartphone,
  Sparkles,
  Star,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Reveal } from './ui';

function Head({ eyebrow, title, sub }: { eyebrow: string; title: ReactNode; sub: string }) {
  return (
    <div className="section-head">
      <Reveal>
        <span className="section-eyebrow">
          <span className="section-eyebrow-dot" />
          {eyebrow}
        </span>
      </Reveal>
      <Reveal delay={0.05}>
        <h2>{title}</h2>
      </Reveal>
      <Reveal delay={0.1}>
        <p className="section-sub">{sub}</p>
      </Reveal>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  How it works                                                       */
/* ------------------------------------------------------------------ */

function CalendarVisual() {
  const rows = [
    { time: '09:30', title: 'Design sync', tag: 'Meet', on: true },
    { time: '11:00', title: 'Customer call — Vertex', tag: 'Zoom', on: true },
    { time: '14:15', title: '1:1 with Priya', tag: 'Teams', on: false },
  ];
  return (
    <div className="hiw-visual hiw-cal">
      {rows.map((row) => (
        <div className="hiw-cal-row" key={row.time}>
          <span className="hiw-cal-time">{row.time}</span>
          <span className="hiw-cal-title">{row.title}</span>
          <span className={`hiw-cal-toggle ${row.on ? 'is-on' : ''}`} aria-hidden="true">
            <i />
          </span>
        </div>
      ))}
    </div>
  );
}

function JoinVisual() {
  return (
    <div className="hiw-visual hiw-join">
      <div className="hiw-join-tiles">
        <span className="hiw-tile t1" />
        <span className="hiw-tile t2" />
        <span className="hiw-tile t3" />
        <span className="hiw-tile hiw-tile-bot">
          <Bot size={18} />
        </span>
      </div>
      <div className="hiw-join-wave" aria-hidden="true">
        {Array.from({ length: 22 }, (_, index) => (
          <i key={index} style={{ animationDelay: `${(index % 7) * 0.11}s` }} />
        ))}
      </div>
      <span className="hiw-join-label">
        <span className="hiw-rec-dot" /> Recording · 00:14:32
      </span>
    </div>
  );
}

function NotesVisual() {
  return (
    <div className="hiw-visual hiw-notes">
      <span className="hiw-notes-chip">
        <Sparkles size={12} /> AI summary
      </span>
      <span className="hiw-line w90" />
      <span className="hiw-line w70" />
      <span className="hiw-line w80" />
      <div className="hiw-notes-todo">
        <span>
          <Check size={11} /> Send revised proposal — Sam
        </span>
        <span>
          <Check size={11} /> Book follow-up for Thursday
        </span>
      </div>
    </div>
  );
}

const steps = [
  {
    icon: <CalendarCheck size={18} />,
    title: 'Connect your calendar',
    body: 'Link Google or Outlook once. Pick which meetings get notes — automatically or one by one.',
    visual: <CalendarVisual />,
  },
  {
    icon: <AudioLines size={18} />,
    title: 'Let the notetaker join — or record in person',
    body: 'Our assistant joins Zoom, Google Meet and Teams. Offline? Hit record on your phone or laptop.',
    visual: <JoinVisual />,
  },
  {
    icon: <ListChecks size={18} />,
    title: 'Get notes that write themselves',
    body: 'Seconds after the call: transcript, summary, decisions and action items with owners.',
    visual: <NotesVisual />,
  },
];

export function HowItWorks() {
  return (
    <section className="section hiw" id="how-it-works">
      <div className="container">
        <Head
          eyebrow="How it works"
          title={
            <>
              From hello to <span className="serif-italic">handoff</span> in three steps
            </>
          }
          sub="No setup marathon, no new habits. Connect once and every conversation turns into notes your team can act on."
        />
        <div className="hiw-grid">
          {steps.map((step, index) => (
            <Reveal key={step.title} delay={index * 0.08} className="hiw-card">
              <div className="hiw-card-top">
                <span className="hiw-num">0{index + 1}</span>
                <span className="hiw-icon">{step.icon}</span>
              </div>
              {step.visual}
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Available everywhere                                               */
/* ------------------------------------------------------------------ */

const devices = [
  {
    icon: <Monitor size={22} />,
    title: 'Desktop',
    body: 'Capture any call on macOS or Windows — even ones without a calendar invite.',
    points: ['One-click record', 'System audio capture'],
  },
  {
    icon: <Smartphone size={22} />,
    title: 'Mobile',
    body: 'Record in-person meetings, lectures and interviews from iOS or Android.',
    points: ['Works offline', 'Scan whiteboards & docs'],
  },
  {
    icon: <Globe size={22} />,
    title: 'Browser',
    body: 'Your web dashboard for search, Ask AI and sharing notes with the team.',
    points: ['Ask across all notes', 'Share with a link'],
  },
];

export function AvailableEverywhere() {
  return (
    <section className="section everywhere" id="devices">
      <div className="container">
        <Head
          eyebrow="Available everywhere"
          title={
            <>
              One notetaker. <span className="serif-italic">Every</span> device.
            </>
          }
          sub="Start on your laptop, review on your phone, share from the browser. Your notes stay in sync wherever you are."
        />
        <div className="everywhere-grid">
          {devices.map((device, index) => (
            <Reveal key={device.title} delay={index * 0.08} className="everywhere-card">
              <span className="everywhere-icon">{device.icon}</span>
              <h3>{device.title}</h3>
              <p>{device.body}</p>
              <ul>
                {device.points.map((point) => (
                  <li key={point}>
                    <Check size={13} /> {point}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Testimonials                                                       */
/* ------------------------------------------------------------------ */

const quotes = [
  {
    text: 'I used to spend the first ten minutes after every call rewriting my notes. Now I just open the summary and send it.',
    name: 'Alex M.',
    role: 'Account Executive',
  },
  {
    text: 'The action items are scary accurate. Owners, deadlines — it catches the stuff I would have forgotten by lunch.',
    name: 'Jordan K.',
    role: 'Product Manager',
  },
  {
    text: 'Recording in person was the dealbreaker for us. Half our research interviews happen in a café.',
    name: 'Sam R.',
    role: 'UX Researcher',
  },
  {
    text: 'Ask AI across a quarter of meetings is like having a teammate who never zoned out.',
    name: 'Taylor P.',
    role: 'Engineering Lead',
  },
  {
    text: 'Setup took two minutes. The team stopped arguing about who takes notes in week one.',
    name: 'Chris D.',
    role: 'Operations Manager',
  },
  {
    text: 'Our multilingual calls finally have transcripts everyone can read. Huge for a remote team.',
    name: 'Morgan L.',
    role: 'Customer Success',
  },
];

export function Testimonials() {
  return (
    <section className="section love" id="love">
      <div className="container">
        <Head
          eyebrow="Loved by teams"
          title={
            <>
              People <span className="serif-italic">love</span> not taking notes
            </>
          }
          sub="Thousands of meetings a week, zero frantic typing."
        />
        <Reveal className="love-rating">
          <span className="love-stars" aria-label="Rated 4.9 out of 5">
            {Array.from({ length: 5 }, (_, index) => (
              <Star key={index} size={16} fill="currentColor" />
            ))}
          </span>
          <strong>4.9/5</strong>
          <span>average rating from early users</span>
        </Reveal>
        <div className="love-grid">
          {quotes.map((quote, index) => (
            <Reveal key={quote.name} delay={(index % 3) * 0.07} className="love-card">
              <Quote size={20} className="love-quote" />
              <p>{quote.text}</p>
              <div className="love-person">
                <span className="love-avatar" data-hue={index % 4}>
                  {quote.name.charAt(0)}
                </span>
                <span>
                  <strong>{quote.name}</strong>
                  <small>{quote.role}</small>
                </span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
