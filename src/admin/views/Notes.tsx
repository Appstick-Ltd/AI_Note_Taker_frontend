import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Check, Mic, PenLine, ScanLine, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { notes, type AdminNote, type NoteType } from '../../data/mock';
import { Avatar, Badge, EmptyState, Panel } from '../ui';

const typeMeta: Record<NoteType, { label: string; tone: 'violet' | 'sky' | 'amber'; icon: typeof Mic }> = {
  voice: { label: 'Voice', tone: 'violet', icon: Mic },
  scan: { label: 'Scan', tone: 'sky', icon: ScanLine },
  manual: { label: 'Manual', tone: 'amber', icon: PenLine },
};

const filters: { id: 'all' | NoteType; label: string }[] = [
  { id: 'all', label: 'All notes' },
  { id: 'voice', label: 'Voice' },
  { id: 'scan', label: 'Scan' },
  { id: 'manual', label: 'Manual' },
];

export function NotesView() {
  const [query, setQuery] = useState('');
  const [type, setType] = useState<'all' | NoteType>('all');
  const [selected, setSelected] = useState<AdminNote | null>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const filtered = useMemo(
    () =>
      notes.filter((note) => {
        const haystack = `${note.title} ${note.snippet} ${note.owner} ${note.tags.join(' ')}`.toLowerCase();
        return haystack.includes(query.toLowerCase()) && (type === 'all' || note.type === type);
      }),
    [query, type],
  );

  return (
    <>
      <Panel className="panel-flush">
        <div className="toolbar">
          <div className="field search-field">
            <Search size={16} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search notes, owners or tags"
              aria-label="Search notes"
            />
          </div>
          <div className="segmented">
            {filters.map((filter) => (
              <button
                key={filter.id}
                type="button"
                className={type === filter.id ? 'is-active' : ''}
                onClick={() => setType(filter.id)}
              >
                {type === filter.id && (
                  <motion.span layoutId="note-type-pill" className="segmented-pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
                )}
                <span className="segmented-label">
                  {filter.label}
                  <i>
                    {filter.id === 'all'
                      ? notes.length
                      : notes.filter((note) => note.type === filter.id).length}
                  </i>
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="toolbar-meta">
          <span>
            Showing <strong>{filtered.length}</strong> of 27,904 notes
          </span>
          <span className="muted">Click a note to open it</span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState title="Nothing here yet" hint="No note matches that search. Try a wider query." />
        ) : (
          <div className="table-wrap">
            <table className="table table-roomy">
              <thead>
                <tr>
                  <th>Note</th>
                  <th>Type</th>
                  <th>Owner</th>
                  <th>Tags</th>
                  <th className="num">Words</th>
                  <th>Captured</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((note) => {
                  const meta = typeMeta[note.type];
                  const Icon = meta.icon;
                  return (
                    <tr key={note.id} className="row-clickable" onClick={() => setSelected(note)}>
                      <td>
                        <div className="note-cell">
                          <strong>{note.title}</strong>
                          <span>{note.snippet}</span>
                        </div>
                      </td>
                      <td>
                        <Badge tone={meta.tone}>
                          <Icon size={12} /> {meta.label}
                        </Badge>
                      </td>
                      <td className="muted">{note.owner}</td>
                      <td>
                        <div className="tag-row">
                          {note.tags.slice(0, 2).map((tag) => (
                            <span key={tag} className="tag tag-soft">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="num">{note.words}</td>
                      <td className="muted">{note.created}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <AnimatePresence>
        {selected && (
          <>
            <motion.div
              className="drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
            />
            <motion.aside
              className="drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            >
              <header className="drawer-head">
                <button type="button" className="icon-btn" onClick={() => setSelected(null)} aria-label="Close note">
                  <ArrowLeft size={18} />
                </button>
                <div>
                  <Badge tone={typeMeta[selected.type].tone}>{typeMeta[selected.type].label} note</Badge>
                  <h2>{selected.title}</h2>
                  <p>
                    Captured {selected.created} · {selected.words} words
                  </p>
                </div>
                <button type="button" className="icon-btn" onClick={() => setSelected(null)} aria-label="Dismiss">
                  <X size={18} />
                </button>
              </header>

              <div className="drawer-body">
                <div className="drawer-owner">
                  <Avatar name={selected.owner} />
                  <div>
                    <strong>{selected.owner}</strong>
                    <span>{selected.ownerEmail}</span>
                  </div>
                </div>

                <section>
                  <h3>AI summary</h3>
                  <p className="drawer-summary">{selected.summary}</p>
                </section>

                <section>
                  <h3>Key points</h3>
                  <ul className="drawer-points">
                    {selected.keyPoints.map((point) => (
                      <li key={point}>
                        <Check size={14} />
                        {point}
                      </li>
                    ))}
                  </ul>
                </section>

                <section>
                  <h3>Tags</h3>
                  <div className="tag-row">
                    {selected.tags.map((tag) => (
                      <span key={tag} className="tag tag-violet">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </section>

                <section>
                  <h3>Original capture</h3>
                  <p className="drawer-raw">{selected.snippet}</p>
                </section>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
