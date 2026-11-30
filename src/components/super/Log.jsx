import { useApp } from '../../store/store.js';
import FeedRow from '../common/FeedRow.jsx';

export default function Log() {
  const app = useApp();
  return (
    <div>
      <div className="eyebrow">System · audit trail</div>
      <h1 className="disph">Activity feed</h1>
      <div className="card" style={{ marginTop: 16, padding: 20 }}>
        <div className="feed">
          {app.state.db.log.map((l, i) => (
            <FeedRow key={i} l={l} />
          ))}
        </div>
      </div>
    </div>
  );
}
