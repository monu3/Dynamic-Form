import { useState } from 'react';
import { useApp } from '../store/store.js';
import { API } from '../lib/api.js';
import { Logo } from '../lib/icons.jsx';
import PasswordInput from './common/PasswordInput.jsx';

export default function ForcePasswordChange() {
  const app = useApp();
  const u = app.state.user;
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (busy) return;
    if (!current) return app.toast('Enter your current password', 'err');
    if (next.length < 8) return app.toast('New password must be at least 8 characters', 'err');
    if (next !== confirm) return app.toast('Passwords do not match', 'err');
    setBusy(true);
    try {
      const { user } = await API.req('POST', '/api/auth/change-password', {
        currentPassword: current,
        newPassword: next
      });
      app.mergeUser(user);
      app.toast('Password updated — welcome to FOMO');
    } catch (e) {
      app.toast(e.message || 'Could not update the password', 'err');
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
        <div className="eyebrow" style={{ marginTop: 24 }}>First sign-in</div>
        <h1 className="disp" style={{ fontSize: 27, margin: '4px 0 8px' }}>Set your own password</h1>
        <p className="hint" style={{ lineHeight: 1.5, marginBottom: 18 }}>
          {u?.name ? `Hi ${u.name.split(' ')[0]}. ` : ''}
          Your account was created with a temporary password. Replace it to continue.
        </p>
        <div className="fld">
          <label className="lbl">Current password <span className="req">*</span></label>
          <PasswordInput
            autoComplete="current-password"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            placeholder="Temporary password"
          />
        </div>
        <div className="fld">
          <label className="lbl">New password <span className="req">*</span></label>
          <PasswordInput
            autoComplete="new-password"
            value={next}
            onChange={(e) => setNext(e.target.value)}
            placeholder="8+ characters"
          />
        </div>
        <div className="fld">
          <label className="lbl">Confirm new password <span className="req">*</span></label>
          <PasswordInput
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Repeat password"
            onKeyDown={(e) => e.key === 'Enter' && submit()}
          />
        </div>
        <button
          className="btn btn-dark"
          disabled={busy}
          style={{ width: '100%', justifyContent: 'center', padding: 13, marginTop: 16, fontSize: 15 }}
          onClick={submit}
        >
          {busy ? 'Updating…' : 'Update password'}
        </button>
        <button
          className="btn btn-ghost"
          style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
          onClick={() =>
            app.confirmBox('Sign out?', 'You will need to sign in again to access your workspace.', 'Sign out', () => app.logout())
          }
        >
          Sign out
        </button>
      </div>
    </div>
  );
}
