import { useState } from 'react';
import { useApp } from '../store/store.js';
import { API } from '../lib/api.js';
import { Icon } from '../lib/icons.jsx';

export default function ForgotPassword({ onBack }) {
  const app = useApp();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(null);

  const submit = async () => {
    const em = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return app.toast('Enter a valid email address', 'err');
    setBusy(true);
    try {
      const result = await API.forgotPassword(em);
      setSent({ email: em, devResetUrl: result.devResetUrl || '' });
      app.toast('If that email has an account, a reset link was sent');
    } catch (e) {
      app.toast(e.message || 'Could not send the reset email', 'err');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="lg-auth">
      <button className="btn btn-ghost sm" onClick={onBack} style={{ marginBottom: 14 }}>
        <Icon name="chev" size={14} /> Back to sign in
      </button>
      <div className="eyebrow">Account recovery</div>
      <h2 className="disp" style={{ fontSize: 24, margin: '4px 0 8px' }}>
        {sent ? 'Check your email' : 'Forgot your password?'}
      </h2>
      {sent ? (
        <>
          <p className="hint" style={{ lineHeight: 1.55 }}>
            If <b>{sent.email}</b> has a FOMO account, a reset link is on its way. The link expires in 60 minutes.
          </p>
          {sent.devResetUrl ? (
            <a className="btn btn-dark" style={{ width: '100%', justifyContent: 'center', marginTop: 16 }} href={sent.devResetUrl}>
              Open reset link (dev)
            </a>
          ) : null}
          <button className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center', marginTop: 10 }} onClick={() => setSent(null)}>
            Try another email
          </button>
        </>
      ) : (
        <>
          <p className="hint" style={{ lineHeight: 1.55, marginBottom: 16 }}>
            Enter your account email and we’ll send a secure link to set a new password.
          </p>
          <div className="fld">
            <label className="lbl">Email <span className="req">*</span></label>
            <input
              className="inp"
              type="email"
              autoComplete="email"
              required
              value={email}
              placeholder="you@company.com"
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
            />
          </div>
          <button
            className="btn btn-dark"
            disabled={busy}
            style={{ width: '100%', justifyContent: 'center', padding: 13, marginTop: 16, fontSize: 15 }}
            onClick={submit}
          >
            {busy ? 'Sending…' : 'Send reset link'}
          </button>
        </>
      )}
    </div>
  );
}
