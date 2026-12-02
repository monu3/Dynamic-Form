import { useState } from 'react';
import { useApp } from '../store/store.js';
import { API } from '../lib/api.js';
import { Icon, Logo } from '../lib/icons.jsx';
import PasswordInput from './common/PasswordInput.jsx';

export default function ResetPassword() {
  const app = useApp();
  const token = new URLSearchParams(location.search).get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async () => {
    if (busy) return;
    if (password.length < 8) return app.toast('Password must be at least 8 characters', 'err');
    if (password !== confirm) return app.toast('Passwords do not match', 'err');
    setBusy(true);
    try {
      await API.resetPassword(token, password);
      setDone(true);
      app.toast('Password updated — you can sign in');
    } catch (e) {
      app.toast(e.message || 'Could not reset the password', 'err');
      setBusy(false);
    }
  };

  return (
    <div className="login" style={{ minHeight: '100vh' }}>
      <div className="lg-auth" style={{ maxWidth: 460, margin: '0 auto', width: '100%' }}>
        <div className="row" style={{ gap: 10, alignItems: 'center' }}>
          <Logo />
          <span style={{ font: "800 18px 'Bricolage Grotesque'" }}>FOMO</span>
        </div>
        <div className="eyebrow" style={{ marginTop: 24 }}>Password reset</div>
        <h2 className="disp" style={{ fontSize: 25, margin: '4px 0 12px' }}>
          {done ? 'Password updated' : 'Set a new password'}
        </h2>
        {!token ? (
          <>
            <p className="hint">This reset link is missing its token.</p>
            <button className="btn btn-dark" style={{ width: '100%', justifyContent: 'center', marginTop: 14 }} onClick={() => app.openAuth('login')}>
              Back to sign in
            </button>
          </>
        ) : done ? (
          <>
            <p className="hint" style={{ lineHeight: 1.55 }}>Your password has been changed. Sign in with the new password.</p>
            <button className="btn btn-dark" style={{ width: '100%', justifyContent: 'center', marginTop: 16 }} onClick={() => app.openAuth('login')}>
              Sign in <Icon name="chev" size={14} />
            </button>
          </>
        ) : (
          <>
            <p className="hint" style={{ lineHeight: 1.55, marginBottom: 16 }}>
              Choose a new password for your FOMO account.
            </p>
            <div className="fld">
              <label className="lbl">New password <span className="req">*</span></label>
              <PasswordInput autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="8+ characters" />
            </div>
            <div className="fld">
              <label className="lbl">Confirm password <span className="req">*</span></label>
              <PasswordInput
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Repeat password"
                onKeyDown={(e) => e.key === 'Enter' && submit()}
              />
            </div>
            <button className="btn btn-dark" disabled={busy} style={{ width: '100%', justifyContent: 'center', padding: 13, marginTop: 16, fontSize: 15 }} onClick={submit}>
              {busy ? 'Updating…' : 'Update password'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
