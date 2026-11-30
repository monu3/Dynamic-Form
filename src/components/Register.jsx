import { useEffect, useState } from 'react';
import { useApp } from '../store/store.js';
import { API } from '../lib/api.js';
import { slugify } from '../lib/slug.js';
import { Icon } from '../lib/icons.jsx';

export default function Register({ onBack }) {
  const app = useApp();
  const [terms, setTerms] = useState(null);
  const [showTerms, setShowTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    orgName: '',
    orgSlug: '',
    orgSlugTouched: false,
    name: '',
    email: '',
    phone: '',
    password: '',
    confirm: '',
    accepted: false
  });

  useEffect(() => {
    API.req('GET', '/api/terms')
      .then(setTerms)
      .catch(() => {});
  }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const orgSlug = form.orgSlugTouched ? form.orgSlug : slugify(form.orgName);

  const submit = async () => {
    if (busy) return;
    if (!form.orgName.trim()) return app.toast('Organization name is required', 'err');
    if (!orgSlug) return app.toast('Choose an organization URL', 'err');
    if (!form.name.trim()) return app.toast('Your name is required', 'err');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return app.toast('Enter a valid email', 'err');
    if (form.password.length < 8) return app.toast('Password must be at least 8 characters', 'err');
    if (form.password !== form.confirm) return app.toast('Passwords do not match', 'err');
    if (!form.accepted) return app.toast('Please accept the terms and conditions', 'err');

    setBusy(true);
    try {
      await API.register({
        orgName: form.orgName.trim(),
        orgSlug,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        termsAccepted: true,
        termsVersion: terms ? terms.version : undefined
      });
      await app.login(form.email.trim(), form.password);
      app.toast('Account created — welcome to Formwright');
    } catch (e) {
      app.toast(e.message || 'Could not create the account', 'err');
      setBusy(false);
    }
  };

  return (
    <div className="lg-auth">
      <button className="btn btn-ghost sm" onClick={onBack} style={{ marginBottom: 14 }}>
        <Icon name="chev" size={14} /> Back to sign in
      </button>
      <div className="eyebrow">Start free</div>
      <h2 className="disp" style={{ fontSize: 24, margin: '4px 0 16px' }}>
        Create your workspace
      </h2>

      <div className="row" style={{ gap: 10, alignItems: 'flex-end' }}>
        <div className="fld" style={{ flex: 1.4 }}>
          <label className="lbl">Organization</label>
          <input
            className="inp"
            value={form.orgName}
            placeholder="Coastal Studio"
            onChange={(e) => set('orgName', e.target.value)}
          />
        </div>
        <div className="fld" style={{ flex: 1 }}>
          <label className="lbl">Public URL</label>
          <input
            className="inp mono"
            value={orgSlug}
            placeholder="coastal-studio"
            onChange={(e) => setForm((f) => ({ ...f, orgSlug: slugify(e.target.value), orgSlugTouched: true }))}
          />
        </div>
      </div>
      <div className="hint" style={{ marginTop: -6, marginBottom: 10 }}>
        Forms will live at <span className="mono">/{orgSlug || 'your-org'}/form-name</span>
      </div>

      <div className="fld">
        <label className="lbl">Your name</label>
        <input className="inp" value={form.name} placeholder="Avery Chen" onChange={(e) => set('name', e.target.value)} />
      </div>
      <div className="row" style={{ gap: 10 }}>
        <div className="fld" style={{ flex: 1.3 }}>
          <label className="lbl">Email</label>
          <input
            className="inp"
            type="email"
            value={form.email}
            placeholder="you@company.com"
            onChange={(e) => set('email', e.target.value)}
          />
        </div>
        <div className="fld" style={{ flex: 1 }}>
          <label className="lbl">Phone (optional)</label>
          <input className="inp" value={form.phone} placeholder="98XXXXXXXX" onChange={(e) => set('phone', e.target.value)} />
        </div>
      </div>
      <div className="row" style={{ gap: 10 }}>
        <div className="fld" style={{ flex: 1 }}>
          <label className="lbl">Password</label>
          <input
            className="inp"
            type="password"
            value={form.password}
            placeholder="8+ characters"
            onChange={(e) => set('password', e.target.value)}
          />
        </div>
        <div className="fld" style={{ flex: 1 }}>
          <label className="lbl">Confirm</label>
          <input
            className="inp"
            type="password"
            value={form.confirm}
            placeholder="Repeat password"
            onChange={(e) => set('confirm', e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
          />
        </div>
      </div>

      <label className="row" style={{ gap: 9, alignItems: 'flex-start', margin: '10px 0 4px', cursor: 'pointer' }}>
        <input
          type="checkbox"
          checked={form.accepted}
          onChange={(e) => set('accepted', e.target.checked)}
          style={{ marginTop: 3 }}
        />
        <span className="hint" style={{ lineHeight: 1.45 }}>
          I agree to the{' '}
          <button
            type="button"
            style={{ border: 0, background: 'none', padding: 0, color: 'inherit', textDecoration: 'underline', cursor: 'pointer', font: 'inherit' }}
            onClick={(e) => {
              e.preventDefault();
              setShowTerms((v) => !v);
            }}
          >
            terms and privacy policy
          </button>{' '}
          {terms ? <span className="mono">(v{terms.version})</span> : null} on behalf of this organization.
        </span>
      </label>

      {showTerms ? (
        <div
          className="card"
          style={{ padding: 14, maxHeight: 210, overflow: 'auto', margin: '8px 0 12px', background: 'var(--soft, #f6f4ef)' }}
        >
          {terms ? (
            terms.sections.map((s) => (
              <div key={s.heading} style={{ marginBottom: 10 }}>
                <div className="lbl">{s.heading}</div>
                <div className="hint" style={{ lineHeight: 1.5 }}>{s.body}</div>
              </div>
            ))
          ) : (
            <div className="hint">Loading terms…</div>
          )}
        </div>
      ) : null}

      <button
        className="btn btn-dark"
        disabled={busy}
        style={{ width: '100%', justifyContent: 'center', padding: 13, marginTop: 12, fontSize: 15 }}
        onClick={submit}
      >
        {busy ? (
          <>
            <span className="spin" /> Creating…
          </>
        ) : (
          <>
            Create account <Icon name="chev" size={15} />
          </>
        )}
      </button>
      <div className="lg-foot" style={{ marginTop: 14 }}>
        <Icon name="lock" size={12} /> FREE STARTER PLAN — NO CARD NEEDED
      </div>
    </div>
  );
}
