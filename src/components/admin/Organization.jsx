import { useApp } from '../../store/store.js';

export default function Organization() {
  const app = useApp();
  const u = app.state.user;

  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <div className="eyebrow">Workspace</div>
          <h1 className="disph">Organization</h1>
        </div>
      </div>

      <div className="card org-card" style={{ padding: 22, marginTop: 18 }}>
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
      </div>
    </>
  );
}
