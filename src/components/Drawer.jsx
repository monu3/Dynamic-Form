import { useEffect, useState } from 'react';
import { useApp } from '../store/store.js';
import { fmtD } from '../lib/helpers.js';
import { Icon } from '../lib/icons.jsx';
import AnswerValue from './common/AnswerValue.jsx';

export default function Drawer() {
  const app = useApp();
  const rid = app.state.drawer;
  const [current, setCurrent] = useState(null);
  const [on, setOn] = useState(false);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    if (rid) {
      setCurrent(rid);
      setHidden(false);
      const raf = requestAnimationFrame(() => setOn(true));
      return () => cancelAnimationFrame(raf);
    }
    setOn(false);
    const t = setTimeout(() => {
      setHidden(true);
      setCurrent(null);
    }, 300);
    return () => clearTimeout(t);
  }, [rid]);

  if (!current) return <div className="dr" id="drawer" hidden />;

  const r = app.state.db.responses.find((x) => x.id === current);
  const f = r ? app.state.db.forms.find((x) => x.id === r.formId) : null;
  if (!r || !f) return <div className="dr" id="drawer" hidden={hidden} />;

  const rows = f.fields
    .filter((x) => !['section', 'divider'].includes(x.type))
    .map((fd) => (
      <div className="dv" key={fd.id}>
        <span className="dl">{fd.label}</span>
        <span className="dd">
          <AnswerValue fd={fd} v={r.data[fd.id]} />
        </span>
      </div>
    ));

  const raw = JSON.stringify({ timestamp: new Date(r.ts).toISOString(), source: r.source, ...r.data }, null, 2);

  return (
    <div className={'dr' + (on ? ' on' : '')} id="drawer" hidden={hidden}>
      <div className="dr-h">
        <div>
          <div className="eyebrow">Response</div>
          <h3 className="disp" style={{ fontSize: 17, marginTop: 2 }}>
            {f.name}
          </h3>
        </div>
        <button className="ibtn" onClick={() => app.closeDrawer()}>
          <Icon name="x" />
        </button>
      </div>
      <div className="dr-b">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="chip">{fmtD(r.ts)}</span>
          <span className="chip">{r.source === 'qr' ? 'via QR code' : 'via link'}</span>
        </div>
        {rows.length ? rows : <p className="hint">No captured fields.</p>}
        <div>
          <span className="lbl">Raw JSON</span>
          <pre className="jsonb">{raw}</pre>
        </div>
      </div>
      <div className="m-f" style={{ borderTop: '1.5px solid var(--line)' }}>
        <button
          className="btn btn-ghost"
          onClick={() => {
            try {
              navigator.clipboard.writeText(JSON.stringify(r.data, null, 2));
            } catch (e) {}
            app.toast('JSON copied');
          }}
        >
          <Icon name="copy" /> JSON
        </button>
        <button
          className="btn btn-danger"
          onClick={() =>
            app.confirmBox(
              'Delete response',
              'This response will be permanently removed.',
              'Delete',
              () => app.deleteResponse(r.id)
            )
          }
        >
          <Icon name="trash" /> Delete
        </button>
      </div>
    </div>
  );
}
