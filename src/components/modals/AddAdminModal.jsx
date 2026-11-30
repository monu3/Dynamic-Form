import { useState } from 'react';
import { useApp } from '../../store/store.js';
import { PLANS, money } from '../../lib/plans.js';
import { Icon } from '../../lib/icons.jsx';

export default function AddAdminModal({ close }) {
  const app = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [plan, setPlan] = useState('starter');

  const submit = () => {
    const n = name.trim();
    const e = email.trim();
    if (!n || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) {
      app.toast('Name and a valid email are required', 'err');
      return;
    }
    if (app.state.db.users.some((u) => u.email.toLowerCase() === e.toLowerCase())) {
      app.toast('That email already exists', 'err');
      return;
    }
    app.createAdmin(n, e, plan);
  };

  return (
    <>
      <div className="m-h">
        <h3 className="disp" style={{ fontSize: 19 }}>
          Add admin account
        </h3>
        <button className="ibtn" onClick={close}>
          <Icon name="x" />
        </button>
      </div>
      <div className="m-b">
        <div className="pf">
          <span className="lbl">Full name</span>
          <input className="inp" placeholder="e.g. Ravi Shah" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="pf">
          <span className="lbl">Email</span>
          <input className="inp" placeholder="ravi@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="pf">
          <span className="lbl">Starting plan</span>
          <select className="inp" value={plan} onChange={(e) => setPlan(e.target.value)}>
            {Object.entries(PLANS).map(([k, q]) => (
              <option key={k} value={k}>
                {q.name} — {money(q.price)}
                {q.price ? '/mo' : ''}
              </option>
            ))}
          </select>
        </div>
        <p className="hint" style={{ marginTop: 10 }}>
          Temporary password <b>demo123</b> — they’ll be prompted to change it.
        </p>
      </div>
      <div className="m-f">
        <button className="btn btn-ghost" onClick={close}>
          Cancel
        </button>
        <button className="btn btn-dark" onClick={submit}>
          <Icon name="plus" /> Create account
        </button>
      </div>
    </>
  );
}
