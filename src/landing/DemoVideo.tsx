import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Check,
  FileText,
  Mic,
  Pause,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

const SCENES = [
  { id: 'capture', label: 'Capture', stamp: '00:00', heading: 'Record on your device' },
  { id: 'transcript', label: 'Transcribe', stamp: '00:32', heading: 'Speaker-aware transcript' },
  { id: 'summary', label: 'Summarise', stamp: '01:14', heading: 'Summary and next steps' },
] as const;

const SCENE_MS = 6200;
const EASE = [0.22, 1, 0.36, 1] as const;

const WAVE = Array.from(
  { length: 64 },
  (_, index) => 0.3 + Math.abs(Math.sin(index * 1.7)) * 0.7,
);

const TRANSCRIPT = [
  {
    who: 'Maya Chen',
    role: 'Product',
    time: '00:03',
    accent: 'violet',
    text: 'Let’s lead with the annual plan, then revisit seat-based pricing next quarter.',
  },
  {
    who: 'Daniel Okafor',
    role: 'Engineering',
    time: '00:18',
    accent: 'mint',
    text: 'Agreed. I’ll close the offline recording issue before Friday’s review.',
  },
  {
    who: 'Priya Nair',
    role: 'Design',
    time: '00:34',
    accent: 'rose',
    text: 'I’ll finalise the onboarding copy and share the updated flow this afternoon.',
  },
];

const ACTIONS = [
  { task: 'Ship the annual pricing plan', owner: 'Growth' },
  { task: 'Finalise onboarding copy', owner: 'Design' },
  { task: 'Resolve offline recording bug', owner: 'Engineering' },
];

function CaptureScene() {
  return (
    <div className="demo-panel demo-capture">
      <div className="demo-rec-head">
        <span className="demo-live">
          <span className="demo-live-dot" />
          Recording
        </span>
        <span className="demo-rec-chip">
          <Mic size={12} /> On this device · no bot joined
        </span>
        <span className="demo-rec-time">00:12:40</span>
      </div>

      <div className="demo-rec-card">
        <div className="demo-rec-meta">
          <strong>Q4 roadmap sync</strong>
          <span>6 speakers · English · auto-detected</span>
        </div>
        <div className="demo-wave" aria-hidden="true">
          {WAVE.map((height, index) => (
            <i
              key={index}
              style={{
                height: `${height * 100}%`,
                animationDelay: `${(index % 16) * 0.09}s`,
                animationDuration: `${1.2 + (index % 5) * 0.16}s`,
              }}
            />
          ))}
        </div>
      </div>

      <div className="demo-capture-row">
        <div className="demo-capture-note">
          <ShieldCheck size={16} />
          <div>
            <strong>Private by default</strong>
            <span>Encrypted before it is stored.</span>
          </div>
        </div>
        <div className="demo-capture-note">
          <FileText size={16} />
          <div>
            <strong>Captured automatically</strong>
            <span>Notes ready the moment you stop.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function TranscriptScene() {
  return (
    <div className="demo-panel demo-transcript">
      <div className="demo-panel-head">
        <span className="demo-tag">
          <FileText size={12} /> Live transcript
        </span>
        <span className="demo-panel-meta">3 speakers · 00:12:40</span>
      </div>

      <div className="demo-lines">
        {TRANSCRIPT.map((line, index) => (
          <motion.div
            className="demo-line"
            key={line.who}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 + index * 0.16, ease: EASE }}
          >
            <span className={`demo-avatar ${line.accent}`}>{line.who.charAt(0)}</span>
            <div className="demo-line-body">
              <div className="demo-line-head">
                <strong>{line.who}</strong>
                <span>{line.role}</span>
                <em>{line.time}</em>
              </div>
              <p>{line.text}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function SummaryScene() {
  return (
    <div className="demo-panel demo-summary">
      <div className="demo-summary-main">
        <span className="demo-tag">
          <Sparkles size={12} /> AI summary
        </span>
        <p className="demo-summary-text">
          The team will lead with the annual plan, finalise onboarding copy, and resolve the offline
          recording bug before Friday’s review.
        </p>

        <h5 className="demo-mini-title">Action items</h5>
        <ul className="demo-actions">
          {ACTIONS.map((item, index) => (
            <motion.li
              key={item.task}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.15 + index * 0.1 }}
            >
              <span className="demo-check">
                <Check size={10} />
              </span>
              <span>{item.task}</span>
              <em>{item.owner}</em>
            </motion.li>
          ))}
        </ul>
      </div>

      <div className="demo-summary-side">
        <div className="demo-ask">
          <span className="demo-ask-q">
            <Search size={13} /> What did we decide about pricing?
          </span>
          <p>
            Launch the annual plan first, then revisit seat-based pricing after the security review.
          </p>
          <div className="demo-cites">
            <span>
              <FileText size={11} /> Q4 roadmap sync
            </span>
            <span>
              <FileText size={11} /> Renewal call — Northwind
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

const SCENE_BODIES: Record<(typeof SCENES)[number]['id'], ReactNode> = {
  capture: <CaptureScene />,
  transcript: <TranscriptScene />,
  summary: <SummaryScene />,
};

export function DemoPlayer() {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const fillRef = useRef<HTMLSpanElement>(null);
  const progress = useRef(0);

  useEffect(() => {
    if (reduceMotion) setPlaying(false);
  }, [reduceMotion]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const start = performance.now() - progress.current * SCENE_MS;

    const loop = (now: number) => {
      const value = Math.min((now - start) / SCENE_MS, 1);
      progress.current = value;
      if (fillRef.current) fillRef.current.style.width = `${value * 100}%`;

      if (value >= 1) {
        progress.current = 0;
        setIndex((current) => (current + 1) % SCENES.length);
        return;
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, index]);

  const selectScene = (next: number) => {
    progress.current = 0;
    if (fillRef.current) fillRef.current.style.width = '0%';
    setIndex(next);
    setPlaying(true);
  };

  const scene = SCENES[index];

  return (
    <div className="demo-shell">
      <div className="demo-chrome">
        <span className="demo-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="demo-chrome-title">Product tour · AI Note Tracker</span>
        <span className="demo-chrome-badge">
          <Sparkles size={11} /> Live demo
        </span>
      </div>

      <div className="demo-stage">
        <AnimatePresence mode="wait">
          <motion.div
            key={scene.id}
            className="demo-scene"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            {SCENE_BODIES[scene.id]}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="demo-bar">
        <button
          type="button"
          className="demo-play"
          onClick={() => setPlaying((value) => !value)}
          aria-label={playing ? 'Pause tour' : 'Play tour'}
        >
          {playing ? <Pause size={15} /> : <Play size={15} fill="currentColor" />}
        </button>

        <div className="demo-progress">
          <span ref={fillRef} className="demo-progress-fill" />
        </div>

        <span className="demo-stamp">{scene.stamp} · {scene.heading}</span>
      </div>

      <div className="demo-chapters" role="tablist" aria-label="Tour chapters">
        {SCENES.map((item, chapterIndex) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={chapterIndex === index}
            className={`demo-chapter ${chapterIndex === index ? 'is-active' : ''}`}
            onClick={() => selectScene(chapterIndex)}
          >
            <span className="demo-chapter-num">{chapterIndex + 1}</span>
            {item.label}
          </button>
        ))}
        {reduceMotion && <span className="demo-muted">Reduced motion</span>}
      </div>
    </div>
  );
}

const TOUR_CLIPS = [
  { src: '/app/tour-a.mp4', poster: '/app/tour-a.jpg' },
  { src: '/app/tour-b.mp4', poster: '/app/tour-b.jpg' },
];

const LAST_KEY = 'tour:last-clip';
let lastClip: number | null = null;

function readLast(): number | null {
  if (lastClip !== null) return lastClip;
  try {
    const v = Number(window.localStorage.getItem(LAST_KEY));
    return Number.isInteger(v) && v >= 0 && v < TOUR_CLIPS.length && window.localStorage.getItem(LAST_KEY) !== null ? v : null;
  } catch {
    return null;
  }
}

function writeLast(i: number) {
  lastClip = i;
  try {
    window.localStorage.setItem(LAST_KEY, String(i));
  } catch {
    /* ignore */
  }
}

/**
 * Plays the product clips one after another, forever (never the same clip twice in a row).
 * The very first clip is random on a first visit; later mounts start with the clip that was NOT played last.
 */
export function TourVideo({ autoPlay = false }: { autoPlay?: boolean }) {
  const [failed, setFailed] = useState(false);
  const [index, setIndex] = useState(() => {
    const last = readLast();
    return last === null ? Math.floor(Math.random() * TOUR_CLIPS.length) : (last + 1) % TOUR_CLIPS.length;
  });
  const ref = useRef<HTMLVideoElement>(null);
  const first = useRef(true);

  useEffect(() => {
    writeLast(index);
    const el = ref.current;
    if (!el) return;
    if (first.current) {
      first.current = false;
      if (!autoPlay) return;
    }
    el.load();
    el.play().catch(() => {});
  }, [index, autoPlay]);

  if (failed) return <DemoPlayer />;

  const clip = TOUR_CLIPS[index];

  return (
    <div className="tour-video">
      <video
        ref={ref}
        className="tour-video-el"
        poster={clip.poster}
        controls
        playsInline
        muted
        autoPlay={autoPlay}
        preload="auto"
        onEnded={() => setIndex((i) => (i + 1) % TOUR_CLIPS.length)}
        onError={() => setFailed(true)}
        aria-label="AI Note Tracker product tour"
      >
        <source src={clip.src} type="video/mp4" />
      </video>
    </div>
  );
}

export function DemoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="demo-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          role="presentation"
        >
          <motion.div
            className="demo-modal-inner"
            role="dialog"
            aria-modal="true"
            aria-label="Product tour"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.35, ease: EASE }}
            onClick={(event) => event.stopPropagation()}
          >
            <button type="button" className="demo-modal-close" onClick={onClose} aria-label="Close tour">
              <X size={18} />
            </button>
            <TourVideo autoPlay />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
