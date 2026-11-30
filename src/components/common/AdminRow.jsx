import { useApp } from '../../store/store.js';
import { ini } from '../../lib/helpers.js';
import PlanBadge from './PlanBadge.jsx';

export default function AdminRow({ a }) {
  const app = useApp();
  return (
    <div className="fd" style={{ cursor: 'pointer' }} onClick={() => app.go('admins')}>
      <span className="ava" style={{ width: 30, height: 30, fontSize: 11, background: 'hsl(' + a.hue + ' 60% 38%)' }}>
        {ini(a.name)}
      </span>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, fontSize: 13.5 }}>
          {a.name}{' '}
          {a.status === 'suspended' ? (
            <span className="bdg bdg-warn" style={{ fontSize: 9 }}>
              Suspended
            </span>
          ) : null}
        </div>
        <div className="mono" style={{ fontSize: 10.5, color: 'var(--mut)' }}>
          {a.email}
        </div>
      </div>
      <PlanBadge k={a.plan} />
      <span className="mono" style={{ fontSize: 11, color: 'var(--mut)' }}>
        {app.respTotal(a.id)} resp
      </span>
    </div>
  );
}
