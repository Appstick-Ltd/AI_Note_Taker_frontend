import {
  Activity,
  Bot,
  NotebookPen,
  Sparkles,
  Users as UsersIcon,
} from 'lucide-react';
import { useState } from 'react';
import { notesSeries, aiSeries, captureMix, users } from '../../data/mock';
import { Avatar, Badge, BarChart, DonutChart, Panel, StatCard } from '../ui';

export function Overview({ onOpenUsers }: { onOpenUsers: () => void }) {
  const [range, setRange] = useState<'7' | '14'>('14');
  const series = notesSeries.slice(-Number(range));

  return (
    <div className="view">
      <div className="kpi-grid">
        <StatCard
          index={0}
          label="Total members"
          value="4,812"
          delta="12.4%"
          hint="vs. 4,281 last month"
          icon={UsersIcon}
          tone="violet"
          spark={[18, 22, 20, 26, 24, 31, 29, 36, 40, 44]}
        />
        <StatCard
          index={1}
          label="Notes captured"
          value="27,904"
          delta="8.1%"
          hint="1,978 captured today"
          icon={NotebookPen}
          tone="indigo"
          spark={[24, 21, 28, 26, 33, 30, 36, 34, 41, 46]}
        />
        <StatCard
          index={2}
          label="AI summaries"
          value="9,318"
          delta="21.6%"
          hint="AI 2.0 Flash"
          icon={Sparkles}
          tone="rose"
          spark={[12, 18, 16, 24, 27, 25, 32, 38, 36, 44]}
        />
        <StatCard
          index={3}
          label="Active today"
          value="1,204"
          delta="-3.2%"
          hint="Guests included"
          icon={Activity}
          tone="mint"
          spark={[38, 41, 36, 40, 34, 37, 33, 35, 30, 32]}
        />
      </div>

      <div className="grid-charts">
        <Panel
          title="Notes captured"
          subtitle="Last 14 days across voice, scan and manual entry"
          action={
            <div className="panel-action">
              <span className="legend-inline">
                <i className="legend-dot violet" /> notes
              </span>
              <select
                className="mini-select"
                value={range}
                onChange={(event) => setRange(event.target.value as '7' | '14')}
                aria-label="Chart range"
              >
                <option value="14">14 days</option>
                <option value="7">7 days</option>
              </select>
            </div>
          }
        >
          <BarChart data={series} />
        </Panel>

        <Panel title="Capture mix" subtitle="Share of notes by capture mode">
          <DonutChart segments={captureMix} center="27.9k" caption="notes" />
        </Panel>
      </div>

      <div className="grid-bottom">
        <Panel
          title="Recent signups"
          subtitle="Newest members and guest sessions"
          action={
            <button type="button" className="link-btn" onClick={onOpenUsers}>
              View all
            </button>
          }
        >
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Plan</th>
                  <th>Notes</th>
                  <th>Last active</th>
                </tr>
              </thead>
              <tbody>
                {users.slice(0, 5).map((user, index) => (
                  <tr key={user.id}>
                    <td>
                      <div className="user-cell">
                        <Avatar name={user.name} index={index} />
                        <div>
                          <strong>{user.name}</strong>
                          <span>{user.email}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <Badge tone={user.plan === 'member' ? 'violet' : 'neutral'}>{user.plan}</Badge>
                    </td>
                    <td className="num">{user.notes}</td>
                    <td className="muted">{user.lastActive}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="AI engine" subtitle="Providers and today’s traffic">
          <div className="engine-list">
            <div className="engine-row">
              <span className="engine-icon violet">
                <Sparkles size={16} />
              </span>
              <div>
                <strong>AI 2.0 Flash</strong>
                <span>Summaries, key points, grounded answers</span>
              </div>
              <Badge tone="mint">Operational</Badge>
            </div>
            <div className="engine-row">
              <span className="engine-icon rose">
                <Bot size={16} />
              </span>
              <div>
                <strong>Groq Whisper</strong>
                <span>Speech to text · p95 4.8s</span>
              </div>
              <Badge tone="mint">Operational</Badge>
            </div>
            <div className="engine-row">
              <span className="engine-icon indigo">
                <Activity size={16} />
              </span>
              <div>
                <strong>API health</strong>
                <span>Fiber · 38ms median response</span>
              </div>
              <Badge tone="sky">Healthy</Badge>
            </div>
          </div>
          <div className="mini-bars">
            <div className="mini-bars-head">
              <span>AI requests · 14 days</span>
              <strong>8,745</strong>
            </div>
            <BarChart data={aiSeries} tone="indigo" height={96} />
          </div>
        </Panel>
      </div>
    </div>
  );
}
