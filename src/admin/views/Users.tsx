import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { users as seedUsers } from '../../data/mock';
import { Avatar, Badge, EmptyState, Panel, Switch } from '../ui';

export function UsersView() {
  const [rows, setRows] = useState(seedUsers);
  const [query, setQuery] = useState('');
  const [plan, setPlan] = useState<'all' | 'member' | 'guest'>('all');
  const [status, setStatus] = useState<'all' | 'active' | 'inactive'>('all');

  const filtered = useMemo(
    () =>
      rows.filter((user) => {
        const matchesQuery =
          user.name.toLowerCase().includes(query.toLowerCase()) ||
          user.email.toLowerCase().includes(query.toLowerCase()) ||
          user.country.toLowerCase().includes(query.toLowerCase());
        const matchesPlan = plan === 'all' || user.plan === plan;
        const matchesStatus =
          status === 'all' || (status === 'active' ? user.active : !user.active);
        return matchesQuery && matchesPlan && matchesStatus;
      }),
    [rows, query, plan, status],
  );

  const toggleActive = (id: string) => {
    setRows((current) =>
      current.map((user) => (user.id === id ? { ...user, active: !user.active } : user)),
    );
  };

  return (
    <Panel className="panel-flush">
      <div className="toolbar">
        <div className="field search-field">
          <Search size={16} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, email or country"
            aria-label="Search users"
          />
        </div>
        <div className="toolbar-filters">
          <select
            className="field select"
            value={plan}
            onChange={(event) => setPlan(event.target.value as typeof plan)}
            aria-label="Filter by plan"
          >
            <option value="all">All plans</option>
            <option value="member">Members</option>
            <option value="guest">Guests</option>
          </select>
          <select
            className="field select"
            value={status}
            onChange={(event) => setStatus(event.target.value as typeof status)}
            aria-label="Filter by status"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      <div className="toolbar-meta">
        <span>
          Showing <strong>{filtered.length}</strong> of 4,812 accounts
        </span>
        <span className="muted">Guests can capture 2 notes each</span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No accounts match those filters" hint="Try a different search or reset the filters." />
      ) : (
        <div className="table-wrap">
          <table className="table table-roomy">
            <thead>
              <tr>
                <th>User</th>
                <th>Plan</th>
                <th className="num">Notes</th>
                <th className="num">AI calls</th>
                <th>Country</th>
                <th>Joined</th>
                <th>Last active</th>
                <th className="num">Active</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user, index) => (
                <tr key={user.id} className={user.active ? '' : 'is-dim'}>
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
                  <td className="num">{user.aiRequests}</td>
                  <td className="muted">{user.country}</td>
                  <td className="muted">{user.joined}</td>
                  <td className="muted">{user.lastActive}</td>
                  <td className="num">
                    <Switch
                      checked={user.active}
                      onChange={() => toggleActive(user.id)}
                      label={`Toggle ${user.name}`}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
