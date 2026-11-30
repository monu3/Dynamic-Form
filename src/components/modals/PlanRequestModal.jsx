import { useState } from 'react';
import { useApp } from '../../store/store.js';
import { PLANS, money } from '../../lib/plans.js';
import { Icon } from '../../lib/icons.jsx';

export default function PlanRequestModal({ props, close }) {
  const app = useApp();
  const [plan, setPlan] = useState(props.pref || 'pro');
  const [note, setNote] = useState('');

  return (
    <>
      <div className="m-h">
        <h3 className="disp" style={{ fontSize: 19 }}>
          Request plan change
        </h3>
        <button className="ibtn" onClick={close}>
          <Icon name="x" />
        </button>
      </div>
      <div className="m-b">
        <p className="hint" style={{ marginBottom: 12 }}>
          Requests land in the superuser’s control room for approval.
        </p>
        <div className="pf">
          <span className="lbl">Desired plan</span>
          <select className="inp" value={plan} onChange={(e) => setPlan(e.target.value)}>
            {Object.keys(PLANS).map((k) => (
              <option key={k} value={k}>
                {PLANS[k].name} — {money(PLANS[k].price)}
                {PLANS[k].price ? '/mo' : ''}
              </option>
            ))}
          </select>
        </div>
        <div className="pf">
          <span className="lbl">Note (optional)</span>
          <textarea
            className="inp"
            rows="2"
            placeholder="Context for the superuser…"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
      </div>
      <div className="m-f">
        <button className="btn btn-ghost" onClick={close}>
          Cancel
        </button>
        <button className="btn btn-dark" onClick={() => app.sendPlanRequest(plan, note)}>
          Send request
        </button>
      </div>
    </>
  );
}
