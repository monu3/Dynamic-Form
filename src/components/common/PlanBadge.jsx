import { PLANS } from '../../lib/plans.js';

export default function PlanBadge({ k }) {
  const map = { starter: 'var(--mut)', pro: 'var(--acc)', scale: 'var(--ink)', root: 'var(--green)' };
  const c = map[k] || 'var(--mut)';
  return (
    <span className="bdg" style={{ color: c, borderColor: c }}>
      {k === 'root' ? 'ROOT' : PLANS[k] ? PLANS[k].name.toUpperCase() : String(k || '').toUpperCase()}
    </span>
  );
}
