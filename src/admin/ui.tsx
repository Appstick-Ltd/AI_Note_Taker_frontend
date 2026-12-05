import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

const EASE = [0.22, 1, 0.36, 1] as const;

export function Sparkline({ values, tone = 'violet' }: { values: number[]; tone?: string }) {
  const width = 110;
  const height = 34;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;

  const points = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * width;
      const y = height - 4 - ((value - min) / span) * (height - 8);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const area = `0,${height} ${points} ${width},${height}`;

  return (
    <svg
      className={`spark spark-${tone}`}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <polygon points={area} className="spark-area" />
      <polyline points={points} fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function StatCard({
  label,
  value,
  delta,
  hint,
  icon: Icon,
  tone = 'violet',
  spark,
  index = 0,
}: {
  label: string;
  value: string;
  delta: string;
  hint: string;
  icon: LucideIcon;
  tone?: 'violet' | 'indigo' | 'rose' | 'mint';
  spark?: number[];
  index?: number;
}) {
  const positive = !delta.startsWith('-');

  return (
    <motion.div
      className={`stat-card tone-${tone}`}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.06, ease: EASE }}
      whileHover={{ y: -3 }}
    >
      <div className="stat-top">
        <span className="stat-icon">
          <Icon size={18} />
        </span>
        <span className={`delta ${positive ? 'up' : 'down'}`}>
          {positive ? '▲' : '▼'} {delta.replace('-', '')}
        </span>
      </div>
      <p className="stat-label">{label}</p>
      <div className="stat-value-row">
        <strong>{value}</strong>
        {spark && <Sparkline values={spark} tone={tone} />}
      </div>
      <p className="stat-hint">{hint}</p>
    </motion.div>
  );
}

export function BarChart({
  data,
  tone = 'violet',
  height = 190,
}: {
  data: { label: string; value: number }[];
  tone?: 'violet' | 'indigo';
  height?: number;
}) {
  const max = Math.max(...data.map((item) => item.value));

  return (
    <div className={`bars bars-${tone}`} style={{ height }}>
      {data.map((item, index) => (
        <div className="bar-col" key={item.label}>
          <div className="bar-value">{item.value.toLocaleString()}</div>
          <div className="bar-track">
            <motion.div
              className="bar-fill"
              initial={{ height: 0 }}
              animate={{ height: `${Math.max(6, (item.value / max) * 100)}%` }}
              transition={{ duration: 0.8, delay: 0.05 + index * 0.035, ease: EASE }}
            />
          </div>
          <span className="bar-label">{item.label.replace('Nov ', '')}</span>
        </div>
      ))}
    </div>
  );
}

export function DonutChart({
  segments,
  center,
  caption,
}: {
  segments: { label: string; value: number; color: string }[];
  center: string;
  caption: string;
}) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0) || 1;
  let offset = 0;

  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 130 130" className="donut">
        <circle cx="65" cy="65" r="52" fill="none" stroke="#F1EFFA" strokeWidth="15" />
        {segments.map((segment) => {
          const fraction = segment.value / total;
          const rotation = (offset / total) * 360 - 90;
          offset += segment.value;
          return (
            <motion.circle
              key={segment.label}
              cx="65"
              cy="65"
              r="52"
              fill="none"
              stroke={segment.color}
              strokeWidth="15"
              strokeLinecap="round"
              pathLength={1}
              transform={`rotate(${rotation} 65 65)`}
              initial={{ strokeDasharray: '0 1' }}
              animate={{ strokeDasharray: `${Math.max(fraction - 0.012, 0.005)} ${1 - fraction + 0.012}` }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.15 }}
            />
          );
        })}
        <text x="65" y="62" textAnchor="middle" className="donut-center">
          {center}
        </text>
        <text x="65" y="78" textAnchor="middle" className="donut-caption">
          {caption}
        </text>
      </svg>
      <ul className="donut-legend">
        {segments.map((segment) => (
          <li key={segment.label}>
            <span className="legend-dot" style={{ background: segment.color }} />
            <span className="legend-label">{segment.label}</span>
            <span className="legend-value">{Math.round((segment.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Badge({
  children,
  tone = 'neutral',
}: {
  children: ReactNode;
  tone?: 'neutral' | 'violet' | 'mint' | 'rose' | 'amber' | 'sky';
}) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`switch ${checked ? 'is-on' : ''}`}
      onClick={onChange}
    >
      <motion.span layout transition={{ type: 'spring', stiffness: 500, damping: 32 }} />
    </button>
  );
}

export function Avatar({ name, index = 0 }: { name: string; index?: number }) {
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('');
  const tones = ['a', 'b', 'c', 'd', 'e'];
  return <span className={`avatar avatar-${tones[index % tones.length]}`}>{initials}</span>;
}

export function Panel({
  title,
  subtitle,
  action,
  children,
  className = '',
}: {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.section
      className={`panel ${className}`}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.5, ease: EASE }}
    >
      {(title || action) && (
        <header className="panel-head">
          <div>
            {title && <h2>{title}</h2>}
            {subtitle && <p>{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </motion.section>
  );
}

export function EmptyState({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="empty">
      <strong>{title}</strong>
      <p>{hint}</p>
    </div>
  );
}
