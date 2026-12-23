import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, MoreHorizontal } from 'lucide-react';

export function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="heading-action">{action}</div>}
    </div>
  );
}

export function Avatar({ employee, size = 'md' }) {
  const initials = employee.initials || employee.name?.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase() || '—';
  return <span className={`avatar avatar-${employee.color || 'lilac'} avatar-${size}`}>{initials}</span>;
}

export function StatusBadge({ status }) {
  const tone = status === 'Active' ? 'success' : status === 'On leave' ? 'warning' : 'neutral';
  return <span className={`status-badge ${tone}`}><span className="status-dot" />{status}</span>;
}

export function MetricCard({ label, value, change, note, icon: Icon, tone = 'purple', index = 0 }) {
  const isPositive = !String(change).startsWith('-');
  return (
    <motion.article className={`metric-card metric-${tone}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06, duration: 0.35 }}>
      <div className="metric-top">
        <div className="metric-icon">{Icon && <Icon size={18} strokeWidth={1.8} />}</div>
        <button className="icon-button metric-menu" aria-label={`More options for ${label}`}><MoreHorizontal size={19} /></button>
      </div>
      <div className="metric-label">{label}</div>
      <div className="metric-value">{value}</div>
      <div className="metric-foot">
        <span className={`metric-change ${isPositive ? 'positive' : 'negative'}`}>
          {isPositive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}{change}
        </span>
        <span>{note}</span>
      </div>
    </motion.article>
  );
}

export function SampleNotice({ children = 'Preview workspace · Sample data is shown for design purposes and is separate from your employee API.' }) {
  return <div className="sample-notice"><span className="sample-sparkle">✦</span><span>{children}</span></div>;
}

export function EmptyState({ title, description, action }) {
  return <div className="empty-state"><div className="empty-state-mark">✦</div><h3>{title}</h3><p>{description}</p>{action}</div>;
}
