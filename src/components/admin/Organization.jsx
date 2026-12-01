import { useState } from 'react';
import { useApp } from '../../store/store.js';
import { API } from '../../lib/api.js';
import { Icon } from '../../lib/icons.jsx';

export default function Organization() {
  const app = useApp();
  const u = app.state.user;
  const [busy, setBusy] = useState(false);

  const upload = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const { user } = await API.uploadOrgBanner(file);
      app.mergeUser(user);
      app.toast('Organization banner updated');
    } catch (err) {
      app.toast(err.message || 'Could not upload the banner', 'err');
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      const { user } = await API.removeOrgBanner();
      app.mergeUser(user);
      app.toast('Organization banner removed', 'warn');
    } catch (err) {
      app.toast(err.message || 'Could not remove the banner', 'err');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <div className="eyebrow">Workspace</div>
          <h1 className="disph">Organization</h1>
        </div>
      </div>

      <div className="card org-card" style={{ padding: 22, marginTop: 18, display: 'grid', gridTemplateColumns: '1.15fr .85fr', gap: 24 }}>
        <div>
          <div className="pf">
            <span className="lbl">Organization name</span>
            <div className="inp" style={{ background: 'var(--paper)', color: 'var(--mut)' }}>{u.orgName || u.name}</div>
          </div>
          <div className="pf">
            <span className="lbl">Public URL</span>
            <div className="inp mono" style={{ background: 'var(--paper)', color: 'var(--mut)' }}>
              /{u.orgSlug || 'your-org'}/form-name
            </div>
          </div>
          <div className="pf">
            <span className="lbl">Organization banner</span>
            <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
              <label className="btn btn-dark sm" style={{ cursor: 'pointer' }}>
                {busy ? 'Uploading…' : u.bannerImage ? 'Replace banner' : 'Upload banner'}
                <input type="file" accept="image/*" hidden disabled={busy} onChange={upload} />
              </label>
              {u.bannerImage ? (
                <button className="btn btn-ghost sm" disabled={busy} onClick={remove}>
                  Remove
                </button>
              ) : null}
            </div>
            <span className="hint" style={{ marginTop: 7 }}>
              JPG or PNG, up to 10 MB. This image appears at the top of every form unless that form sets its own header image.
            </span>
          </div>
        </div>

        <div>
          <span className="lbl">Banner preview</span>
          <div
            style={{
              marginTop: 6,
              height: 210,
              borderRadius: 14,
              overflow: 'hidden',
              border: '1.5px solid var(--ink)',
              background: '#0d0d0d',
              position: 'relative',
              boxShadow: '5px 5px 0 rgba(25,26,30,.12)'
            }}
          >
            {u.bannerImage ? (
              <img src={u.bannerImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <div
                className="hint"
                style={{ color: 'rgba(255,255,255,.55)', height: '100%', display: 'grid', placeItems: 'center', padding: 20, textAlign: 'center' }}
              >
                <span>
                  <Icon name="upl" size={20} />
                  <br />
                  No organization banner yet
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
