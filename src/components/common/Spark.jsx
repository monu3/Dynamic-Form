import { useApp } from '../../store/store.js';

export default function Spark({ ownerId, all }) {
  const app = useApp();
  const ids = all ? null : app.formIds(ownerId);
  const days = Array.from({ length: 12 }, (_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (11 - i));
    return app.state.db.responses.filter((r) => (ids ? ids.includes(r.formId) : true) && r.ts >= d && r.ts < d + 864e5).length;
  });
  const mx = Math.max(1, ...days);
  return (
    <div className="spark">
      {days.map((n, i) => (
        <i key={i} style={{ height: Math.max(8, (n / mx) * 34) + 'px', animationDelay: i * 40 + 'ms' }} />
      ))}
    </div>
  );
}
