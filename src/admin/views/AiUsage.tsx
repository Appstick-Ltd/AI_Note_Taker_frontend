import { Clock, Gauge, Sparkles } from 'lucide-react';
import { aiEndpoints, aiSeries } from '../../data/mock';
import { Badge, BarChart, Panel, StatCard } from '../ui';

export function AiUsageView() {
  return (
    <div className="view">
      <div className="kpi-grid">
        <StatCard
          index={0}
          label="AI requests"
          value="8,745"
          delta="6.8%"
          hint="last 14 days"
          icon={Sparkles}
          tone="violet"
          spark={[20, 24, 22, 28, 26, 31, 30, 35, 38, 42]}
        />
        <StatCard
          index={1}
          label="Summaries generated"
          value="9,318"
          delta="21.6%"
          hint="AI 2.0 Flash"
          icon={Gauge}
          tone="indigo"
          spark={[10, 16, 14, 20, 24, 22, 28, 33, 31, 39]}
        />
        <StatCard
          index={2}
          label="Whisper minutes"
          value="1,942"
          delta="9.2%"
          hint="p95 transcription 4.8s"
          icon={Clock}
          tone="rose"
          spark={[14, 12, 18, 17, 21, 20, 25, 24, 29, 27]}
        />
        <StatCard
          index={3}
          label="Error rate"
          value="0.6%"
          delta="-0.3%"
          hint="mostly upload retries"
          icon={Gauge}
          tone="mint"
          spark={[30, 26, 28, 22, 24, 18, 20, 16, 15, 12]}
        />
      </div>

      <div className="grid-charts">
        <Panel
          title="AI requests"
          subtitle="Summaries, questions and transcriptions per day"
          action={
            <div className="panel-action">
              <Badge tone="mint">All systems normal</Badge>
            </div>
          }
        >
          <BarChart data={aiSeries} tone="indigo" height={210} />
        </Panel>

        <Panel title="Provider split" subtitle="Where the compute is spent">
          <ul className="provider-list">
            <li>
              <div className="provider-head">
                <strong>AI 2.0 Flash</strong>
                <span>62%</span>
              </div>
              <div className="progress">
                <span style={{ width: '62%' }} />
              </div>
              <p>Summaries, key points and grounded answers</p>
            </li>
            <li>
              <div className="provider-head">
                <strong>Groq Whisper</strong>
                <span>31%</span>
              </div>
              <div className="progress">
                <span style={{ width: '31%' }} />
              </div>
              <p>Speech to text for voice notes</p>
            </li>
            <li>
              <div className="provider-head">
                <strong>Other / retries</strong>
                <span>7%</span>
              </div>
              <div className="progress">
                <span style={{ width: '7%' }} />
              </div>
              <p>Failed uploads and re-runs</p>
            </li>
          </ul>
        </Panel>
      </div>

      <Panel title="Endpoints" subtitle="Traffic and reliability by route">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Endpoint</th>
                <th className="num">Calls</th>
                <th className="num">Median latency</th>
                <th className="num">Success</th>
              </tr>
            </thead>
            <tbody>
              {aiEndpoints.map((endpoint) => (
                <tr key={endpoint.path}>
                  <td>
                    <code className="endpoint">{endpoint.path}</code>
                  </td>
                  <td className="num">{endpoint.calls}</td>
                  <td className="num">{endpoint.latency}</td>
                  <td className="num">
                    <Badge tone={endpoint.success === '100%' ? 'mint' : 'sky'}>{endpoint.success}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
