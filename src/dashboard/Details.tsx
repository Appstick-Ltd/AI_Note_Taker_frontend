import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Check, ExternalLink, Pin, X } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { dataApi } from '../lib/api';
import type { ApiMeeting, ApiMeetingDetail, ApiNote } from '../lib/api';
import { Badge } from '../admin/ui';

type Tone = 'neutral' | 'violet' | 'mint' | 'rose' | 'amber' | 'sky';

export const noteTypeMeta: Record<ApiNote['type'], { label: string; tone: Tone }> = {
  voice: { label: 'Voice', tone: 'violet' },
  scan: { label: 'Scan', tone: 'sky' },
  manual: { label: 'Manual', tone: 'amber' },
};

export const platformLabel: Record<ApiMeeting['platform'], string> = {
  google_meet: 'Google Meet',
  zoom: 'Zoom',
  teams: 'Microsoft Teams',
  unknown: 'Other',
};

export const statusTone = (status: string): Tone => {
  if (status === 'completed') return 'mint';
  if (['recording', 'joining', 'waiting_for_admission', 'processing'].includes(status)) return 'violet';
  if (['scheduled', 'created'].includes(status)) return 'sky';
  if (['failed', 'rejected', 'permission_denied', 'disconnected'].includes(status)) return 'rose';
  return 'neutral';
};

export const pretty = (s: string) => s.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
export const fmtDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
export const fmtDateTime = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })
    : '—';

const clock = (ms: number) => {
  const total = Math.max(Math.floor(ms / 1000), 0);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};
const duration = (seconds?: number) => {
  if (!seconds) return null;
  const m = Math.floor(seconds / 60);
  return m ? `${m}m ${seconds % 60}s` : `${seconds}s`;
};

function Drawer({
  open,
  onClose,
  label,
  badge,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  badge: ReactNode;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            className="drawer"
            role="dialog"
            aria-label={label}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
          >
            <header className="drawer-head">
              <button type="button" className="icon-btn" onClick={onClose} aria-label={`Close ${label}`}>
                <ArrowLeft size={18} />
              </button>
              <div>
                {badge}
                <h2>{title}</h2>
                <p>{subtitle}</p>
              </div>
              <button type="button" className="icon-btn" onClick={onClose} aria-label="Dismiss">
                <X size={18} />
              </button>
            </header>
            <div className="drawer-body">{children}</div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3>{title}</h3>
      {children}
    </section>
  );
}

const Empty = ({ children }: { children: ReactNode }) => <p className="drawer-empty">{children}</p>;

function Points({ items }: { items: string[] }) {
  return (
    <ul className="drawer-points">
      {items.map((point, i) => (
        <li key={`${i}-${point}`}>
          <Check size={14} />
          {point}
        </li>
      ))}
    </ul>
  );
}

function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="drawer-facts">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

// Fetches the full record whenever `id` changes; the list payload is shown meanwhile.
function useDetail<T>(id: string | undefined, load: (id: string) => Promise<T>) {
  const [state, setState] = useState<{ id?: string; data?: T; error?: string }>({});
  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    load(id)
      .then((data) => !cancelled && setState({ id, data }))
      .catch((e: Error) => !cancelled && setState({ id, error: e.message }));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  const current = state.id === id;
  return { data: current ? state.data : undefined, error: current ? state.error : undefined, loading: !!id && !(current && (state.data || state.error)) };
}

export function NoteDrawer({ note, onClose }: { note: ApiNote | null; onClose: () => void }) {
  // Keep the last note around so the content doesn't vanish during the exit animation.
  const [last, setLast] = useState<ApiNote | null>(note);
  useEffect(() => {
    if (note) setLast(note);
  }, [note]);

  const detail = useDetail(note?.id, dataApi.note);
  const n: ApiNote | null = last ? { ...last, ...(detail.data && detail.data.id === last.id ? detail.data : {}) } : null;
  const meta = n ? (noteTypeMeta[n.type] ?? noteTypeMeta.manual) : noteTypeMeta.manual;
  const body = n?.content || n?.transcription;
  const len = duration(n?.audio_duration_seconds);

  return (
    <Drawer
      open={!!note}
      onClose={onClose}
      label="note"
      badge={
        <span style={{ display: 'inline-flex', gap: 6 }}>
          <Badge tone={meta.tone}>{meta.label} note</Badge>
          {n?.is_pinned && (
            <Badge tone="rose">
              <Pin size={11} /> Pinned
            </Badge>
          )}
        </span>
      }
      title={n?.title || 'Untitled note'}
      subtitle={n ? `Captured ${fmtDate(n.created_at)}${len ? ` · ${len} recording` : ''}` : ''}
    >
      {n && (
        <>
          {detail.error && <p className="drawer-error">Couldn’t load the full note. Showing what we have. ({detail.error})</p>}
          <Section title="AI summary">
            {n.summary ? <p className="drawer-summary">{n.summary}</p> : <Empty>{detail.loading ? 'Loading…' : 'No summary generated for this note yet.'}</Empty>}
          </Section>
          <Section title="Key points">
            {n.key_points?.length ? <Points items={n.key_points} /> : <Empty>{detail.loading ? 'Loading…' : 'No key points.'}</Empty>}
          </Section>
          {!!n.action_items?.length && (
            <Section title="Action items">
              <Points items={n.action_items} />
            </Section>
          )}
          <Section title="Details">
            <Facts
              rows={[
                ['Type', meta.label],
                ['Category', n.category || '—'],
                ['Created', fmtDateTime(n.created_at)],
                ['Last updated', fmtDateTime(n.updated_at)],
              ]}
            />
          </Section>
          <Section title="Tags">
            {n.tags?.length ? (
              <div className="tag-row">
                {n.tags.map((tag) => (
                  <span key={tag} className="tag tag-violet">
                    #{tag}
                  </span>
                ))}
              </div>
            ) : (
              <Empty>No tags.</Empty>
            )}
          </Section>
          <Section title={n.type === 'voice' ? 'Transcription' : 'Original capture'}>
            {body ? <p className="drawer-raw" style={{ whiteSpace: 'pre-wrap' }}>{body}</p> : <Empty>{detail.loading ? 'Loading…' : 'Nothing captured.'}</Empty>}
          </Section>
        </>
      )}
    </Drawer>
  );
}

export function MeetingDrawer({ meeting, onClose }: { meeting: ApiMeeting | null; onClose: () => void }) {
  const [last, setLast] = useState<ApiMeeting | null>(meeting);
  useEffect(() => {
    if (meeting) setLast(meeting);
  }, [meeting]);

  const detail = useDetail<ApiMeetingDetail>(meeting?.id, dataApi.meeting);
  const m: ApiMeeting | null = last ? { ...last, ...(detail.data?.meeting?.id === last.id ? detail.data.meeting : {}) } : null;
  const d = detail.data;
  const summary = d?.summary;
  const items = d?.action_items ?? [];
  const transcript = d?.transcript_preview ?? [];

  return (
    <Drawer
      open={!!meeting}
      onClose={onClose}
      label="meeting"
      badge={m && <Badge tone={statusTone(m.status)}>{pretty(m.status)}</Badge>}
      title={m?.title || 'Untitled meeting'}
      subtitle={m ? `${platformLabel[m.platform] ?? 'Other'} · ${m.participant_count} participants` : ''}
    >
      {m && (
        <>
          {detail.error && <p className="drawer-error">Couldn’t load the full meeting. Showing what we have. ({detail.error})</p>}
          <Section title="Details">
            <Facts
              rows={[
                ['Platform', platformLabel[m.platform] ?? 'Other'],
                ['Status', pretty(m.status)],
                ['Scheduled', fmtDateTime(m.scheduled_start_at)],
                ['Started', fmtDateTime(m.started_at)],
                ['Ended', fmtDateTime(m.ended_at)],
                ['Participants', String(m.participant_count)],
                ['Created', fmtDateTime(m.created_at)],
                [
                  'Link',
                  m.meeting_url ? (
                    <a className="drawer-link" href={m.meeting_url} target="_blank" rel="noopener noreferrer">
                      Open meeting <ExternalLink size={12} />
                    </a>
                  ) : (
                    '—'
                  ),
                ],
              ]}
            />
          </Section>

          <Section title="AI summary">
            {summary?.executive_summary ? (
              <p className="drawer-summary">{summary.executive_summary}</p>
            ) : (
              <Empty>{detail.loading ? 'Loading…' : 'No summary yet. It appears once the meeting has been processed.'}</Empty>
            )}
          </Section>
          {!!summary?.key_points?.length && (
            <Section title="Key points">
              <Points items={summary.key_points} />
            </Section>
          )}
          {!!summary?.decisions?.length && (
            <Section title="Decisions">
              <Points items={summary.decisions} />
            </Section>
          )}
          {!!summary?.open_questions?.length && (
            <Section title="Open questions">
              <Points items={summary.open_questions} />
            </Section>
          )}
          {!!summary?.topics?.length && (
            <Section title="Topics">
              <div className="tag-row">
                {summary.topics.map((t) => (
                  <span key={t} className="tag tag-violet">
                    #{t}
                  </span>
                ))}
              </div>
            </Section>
          )}

          <Section title="Action items">
            {items.length ? (
              <ul className="drawer-points">
                {items.map((item) => (
                  <li key={item.id} style={item.completed ? { opacity: 0.6, textDecoration: 'line-through' } : undefined}>
                    <Check size={14} />
                    <span>
                      {item.description}
                      {(item.assignee || item.deadline) && (
                        <small className="drawer-sub"> {[item.assignee, item.deadline].filter(Boolean).join(' · ')}</small>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>{detail.loading ? 'Loading…' : 'No action items.'}</Empty>
            )}
          </Section>

          <Section title="Transcript preview">
            {transcript.length ? (
              <div className="drawer-transcript">
                {transcript.map((t) => (
                  <p key={t.id}>
                    <b>{t.speaker_name || t.speaker_label || 'Speaker'}</b>
                    <i>{clock(t.start_ms)}</i> {t.text}
                  </p>
                ))}
              </div>
            ) : (
              <Empty>{detail.loading ? 'Loading…' : 'No transcript available.'}</Empty>
            )}
          </Section>
        </>
      )}
    </Drawer>
  );
}
