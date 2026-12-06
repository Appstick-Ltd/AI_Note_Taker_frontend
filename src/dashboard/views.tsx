import { NotebookPen, Pin, Search, Sparkles, Video } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";
import type { ApiMeeting, ApiNote, ApiUser } from "../lib/api";
import { Badge, EmptyState, Panel } from "../admin/ui";
import type { DashboardData } from "./UserApp";
import {
  MeetingDrawer,
  NoteDrawer,
  fmtDate as date,
  fmtDateTime,
  noteTypeMeta,
  platformLabel,
  pretty,
  statusTone,
} from "./Details";

const noteType = noteTypeMeta;

const dateTime = (iso?: string) => fmtDateTime(iso);

function Stat({
  label,
  value,
  hint,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
  tone: string;
}) {
  return (
    <div className={`stat-card tone-${tone}`}>
      <div className="stat-top">
        <span className="stat-icon">
          <Icon size={18} />
        </span>
      </div>
      <p className="stat-label">{label}</p>
      <div className="stat-value-row">
        <strong>{value}</strong>
      </div>
      <p className="stat-hint">{hint}</p>
    </div>
  );
}

function NoteRow({
  note,
  onOpen,
}: {
  note: ApiNote;
  onOpen: (n: ApiNote) => void;
}) {
  const meta = noteType[note.type] ?? noteType.manual;
  const snippet = (
    note.summary ||
    note.content ||
    note.transcription ||
    ""
  ).slice(0, 110);
  return (
    <tr
      className="row-clickable"
      tabIndex={0}
      onClick={() => onOpen(note)}
      onKeyDown={(e) => {
        if (e.key === "Enter") onOpen(note);
      }}
    >
      <td>
        <div className="note-cell">
          <strong>
            {note.is_pinned && <Pin size={12} style={{ marginRight: 6 }} />}
            {note.title || "Untitled note"}
          </strong>
          {snippet && <span>{snippet}</span>}
        </div>
      </td>
      <td>
        <Badge tone={meta.tone}>{meta.label}</Badge>
      </td>
      <td className="muted">
        {(note.tags ?? []).join(", ") || note.category || "—"}
      </td>
      <td className="muted">{date(note.created_at)}</td>
    </tr>
  );
}

export function OverviewView({
  data,
  onOpenNotes,
  onOpenMeetings,
}: {
  data: DashboardData;
  onOpenNotes: () => void;
  onOpenMeetings: () => void;
}) {
  const { user, notes, meetings } = data;
  const [note, setNote] = useState<ApiNote | null>(null);
  const [meeting, setMeeting] = useState<ApiMeeting | null>(null);
  const closeNote = useCallback(() => setNote(null), []);
  const closeMeeting = useCallback(() => setMeeting(null), []);
  const voice = notes.filter((n) => n.type === "voice").length;
  const left = Math.max(user.ai_credits - user.ai_credits_used, 0);

  return (
    <div className="stack">
      <div className="kpi-grid">
        <Stat
          label="Notes"
          value={String(data.notesTotal)}
          hint={`${voice} voice recordings`}
          icon={NotebookPen}
          tone="violet"
        />
        <Stat
          label="Meetings"
          value={String(data.meetingsTotal)}
          hint="Joined by the AI bot"
          icon={Video}
          tone="indigo"
        />
        <Stat
          label="AI credits left"
          value={String(left)}
          hint={`${user.ai_credits_used} used of ${user.ai_credits}`}
          icon={Sparkles}
          tone="mint"
        />
        <Stat
          label="Pinned"
          value={String(notes.filter((n) => n.is_pinned).length)}
          hint="Notes you pinned"
          icon={Pin}
          tone="rose"
        />
      </div>

      <Panel
        title="Recent notes"
        action={
          <button type="button" className="link-btn" onClick={onOpenNotes}>
            View all
          </button>
        }
        className="panel-flush"
      >
        {notes.length === 0 ? (
          <EmptyState
            title="No notes yet"
            hint="Notes you capture in the mobile app show up here."
          />
        ) : (
          <div className="table-wrap">
            <table className="table table-roomy">
              <tbody>
                {notes.slice(0, 5).map((n) => (
                  <NoteRow key={n.id} note={n} onOpen={setNote} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Panel
        title="Recent meetings"
        action={
          <button type="button" className="link-btn" onClick={onOpenMeetings}>
            View all
          </button>
        }
        className="panel-flush"
      >
        {meetings.length === 0 ? (
          <EmptyState
            title="No meetings yet"
            hint="Invite the AI note taker to a meeting from the mobile app."
          />
        ) : (
          <MeetingsTable meetings={meetings.slice(0, 5)} onOpen={setMeeting} />
        )}
      </Panel>

      <NoteDrawer note={note} onClose={closeNote} />
      <MeetingDrawer meeting={meeting} onClose={closeMeeting} />
    </div>
  );
}

export function NotesView({
  notes,
  total,
}: {
  notes: ApiNote[];
  total: number;
}) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<"all" | ApiNote["type"]>("all");
  const [selected, setSelected] = useState<ApiNote | null>(null);
  const closeSelected = useCallback(() => setSelected(null), []);

  const filtered = useMemo(
    () =>
      notes.filter((n) => {
        const hay =
          `${n.title} ${n.summary ?? ""} ${n.content ?? ""} ${(n.tags ?? []).join(" ")}`.toLowerCase();
        return (
          hay.includes(query.toLowerCase()) &&
          (type === "all" || n.type === type)
        );
      }),
    [notes, query, type],
  );

  return (
    <>
      <Panel className="panel-flush">
        <div className="toolbar">
          <div className="field search-field">
            <Search size={16} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notes or tags"
              aria-label="Search notes"
            />
          </div>
          <div className="segmented">
            {(["all", "voice", "scan", "manual"] as const).map((t) => (
              <button
                key={t}
                type="button"
                className={type === t ? "is-active" : ""}
                onClick={() => setType(t)}
              >
                <span className="segmented-label">
                  {t === "all" ? "All" : noteType[t].label}
                </span>
              </button>
            ))}
          </div>
        </div>
        <div className="toolbar-meta">
          <span>
            Showing <strong>{filtered.length}</strong> of {total} notes
          </span>
          <span className="muted">Click a note to open it</span>
        </div>
        {filtered.length === 0 ? (
          <EmptyState
            title="Nothing here yet"
            hint={
              notes.length
                ? "No note matches that search."
                : "Notes you capture in the mobile app show up here."
            }
          />
        ) : (
          <div className="table-wrap">
            <table className="table table-roomy">
              <thead>
                <tr>
                  <th>Note</th>
                  <th>Type</th>
                  <th>Tags</th>
                  <th>Captured</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((n) => (
                  <NoteRow key={n.id} note={n} onOpen={setSelected} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      <NoteDrawer note={selected} onClose={closeSelected} />
    </>
  );
}

function MeetingsTable({
  meetings,
  onOpen,
}: {
  meetings: ApiMeeting[];
  onOpen: (m: ApiMeeting) => void;
}) {
  return (
    <div className="table-wrap">
      <table className="table table-roomy">
        <thead>
          <tr>
            <th>Meeting</th>
            <th>Platform</th>
            <th>Status</th>
            <th>When</th>
          </tr>
        </thead>
        <tbody>
          {meetings.map((m) => (
            <tr
              key={m.id}
              className="row-clickable"
              tabIndex={0}
              onClick={() => onOpen(m)}
              onKeyDown={(e) => {
                if (e.key === "Enter") onOpen(m);
              }}
            >
              <td>
                <div className="note-cell">
                  <strong>{m.title || "Untitled meeting"}</strong>
                  <span>{m.participant_count} participants</span>
                </div>
              </td>
              <td className="muted">{platformLabel[m.platform] ?? "Other"}</td>
              <td>
                <Badge tone={statusTone(m.status)}>{pretty(m.status)}</Badge>
              </td>
              <td className="muted">
                {dateTime(m.started_at ?? m.scheduled_start_at ?? m.created_at)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function MeetingsView({
  meetings,
  total,
}: {
  meetings: ApiMeeting[];
  total: number;
}) {
  const [selected, setSelected] = useState<ApiMeeting | null>(null);
  const closeSelected = useCallback(() => setSelected(null), []);
  return (
    <>
      <Panel className="panel-flush">
        <div className="toolbar-meta">
          <span>
            <strong>{total}</strong> meetings
          </span>
          <span className="muted">Click a meeting to open it</span>
        </div>
        {meetings.length === 0 ? (
          <EmptyState
            title="No meetings yet"
            hint="Invite the AI note taker to a meeting from the mobile app."
          />
        ) : (
          <MeetingsTable meetings={meetings} onOpen={setSelected} />
        )}
      </Panel>
      <MeetingDrawer meeting={selected} onClose={closeSelected} />
    </>
  );
}

export function ProfileView({
  user,
  onSignOut,
}: {
  user: ApiUser;
  onSignOut: () => void;
}) {
  const rows: [string, string][] = [
    ["Name", user.name],
    ["Email", user.email],
    ["Member since", date(user.created_at)],
    [
      "AI credits",
      `${Math.max(user.ai_credits - user.ai_credits_used, 0)} left of ${user.ai_credits}`,
    ],
  ];
  return (
    <Panel title="Account details" className="panel-flush">
      <div className="table-wrap">
        <table className="table table-roomy">
          <tbody>
            {rows.map(([k, v]) => (
              <tr key={k}>
                <td className="muted" style={{ width: 200 }}>
                  {k}
                </td>
                <td>
                  <strong>{v}</strong>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ padding: 18 }}>
        <button type="button" className="link-btn" onClick={onSignOut}>
          Sign out
        </button>
      </div>
    </Panel>
  );
}
