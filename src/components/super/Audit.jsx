import { useApp } from '../../store/store.js';
import { ago } from '../../lib/helpers.js';
import { Icon } from '../../lib/icons.jsx';
import PlanBadge from '../common/PlanBadge.jsx';

export default function Audit() {
  const app = useApp();
  const { state } = app;

  return (
    <>
      <div
        className="row"
        style={{ justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 10 }}
      >
        <div>
          <div className="eyebrow">Oversight · {state.db.forms.length} forms in workspace</div>
          <h1 className="disph">Form audit</h1>
        </div>
        <span className="hint">Kill any form’s collection with one toggle.</span>
      </div>

      <div className="card" style={{ marginTop: 16, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="tbl" style={{ minWidth: 840 }}>
            <thead>
              <tr>
                <th>Form</th>
                <th>Owner</th>
                <th>Plan</th>
                <th>Responses</th>
                <th>Live</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {state.db.forms.map((f) => {
                const o = state.db.users.find((u) => u.id === f.ownerId) || { name: '—', email: '', plan: null };
                return (
                  <tr key={f.id}>
                    <td>
                      <div className="row" style={{ gap: 10 }}>
                        <i
                          style={{
                            width: 11,
                            height: 11,
                            borderRadius: 3,
                            background: f.accent,
                            border: '1px solid var(--ink)'
                          }}
                        />
                        <div>
                          <div style={{ fontWeight: 600 }}>{f.name}</div>
                          <div className="mono" style={{ fontSize: 10, color: 'var(--mut)' }}>
                            {f.fields.length} fields · {ago(f.createdAt)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{o.name}</div>
                      <div className="mono" style={{ fontSize: 10.5, color: 'var(--mut)' }}>
                        {o.email || ''}
                      </div>
                    </td>
                    <td>{o.plan ? <PlanBadge k={o.plan} /> : '—'}</td>
                    <td className="mono" style={{ fontSize: 12.5 }}>
                      {state.db.responses.filter((r) => r.formId === f.id).length}
                    </td>
                    <td>
                      <div
                        className={'sw ' + (f.published ? 'on' : '')}
                        style={{ transform: 'scale(.88)' }}
                        onClick={() => app.toggleAuditForm(f.id)}
                      />
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="row" style={{ justifyContent: 'flex-end', gap: 6 }}>
                        <button
                          className="ibtn"
                          title="Inspect in builder"
                          onClick={() => app.inspectForm(f.id)}
                        >
                          <Icon name="eye" size={15} />
                        </button>
                        <button className="ibtn" title="Share" onClick={() => app.openShare(f.id)}>
                          <Icon name="qr" size={15} />
                        </button>
                        <button
                          className="ibtn danger"
                          title="Delete form"
                          onClick={() =>
                            app.confirmBox(
                              'Delete form',
                              '“' + f.name + '” and its responses will be permanently deleted from the workspace.',
                              'Delete form',
                              () => app.deleteForm(f.id)
                            )
                          }
                        >
                          <Icon name="trash" size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
