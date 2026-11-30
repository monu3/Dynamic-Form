import { ago } from '../../lib/helpers.js';

export default function FeedRow({ l }) {
  return (
    <div className="fd">
      <span className="dot" />
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 14 }}>{l.text}</div>
      </div>
      <span className="dt">{ago(l.ts)}</span>
    </div>
  );
}
