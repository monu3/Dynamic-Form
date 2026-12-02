import { useApp } from '../../store/store.js';
import { PLANS, money } from '../../lib/plans.js';
import { ini } from '../../lib/helpers.js';
import { Icon } from '../../lib/icons.jsx';

export default function Admins() {
  const app = useApp();
  const { state } = app;
  const admins = state.db.users.filter((u) => u.role === 'admin');

  return (
    <>
      <div
        className="row"
        style={{ justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 10 }}
      >
        <div>
          <div className="eyebrow">Directory · {admins.length} accounts</div>
          <h1 className="disph">Admin accounts</h1>
        </div>
        <button className="btn btn-dark" onClick={() => app.openModal('addAdmin')}>
          <Icon name="plus" /> Add admin
        </button>
      </div>

      <div className="card" style={{ marginTop: 16, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="tbl" style={{ minWidth: 780 }}>
            <thead>
              <tr>
                <th>Admin</th>
                <th>Plan</th>
                <th>Status</th>
                <th>MRR</th>
                <th>Responses</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {admins.map((a) => {
                const p = PLANS[a.plan];
                return (
                  <tr key={a.id}>
                    <td>
                      <div className="row" style={{ gap: 10 }}>
                        <span
                          className="ava"
                          style={{ width: 34, height: 34, fontSize: 12, background: 'hsl(' + a.hue + ' 60% 38%)' }}
                        >
                          {ini(a.name)}
                        </span>
                        <div>
                          <div style={{ fontWeight: 600 }}>{a.name}</div>
                          <div className="mono" style={{ fontSize: 10.5, color: 'var(--mut)' }}>
                            {a.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <select
                        className="inp inp-sm"
                        value={a.plan}
                        onChange={(e) => app.updateAdminPlan(a.id, e.target.value)}
                      >
                        {Object.entries(PLANS).map(([k, q]) => (
                          <option key={k} value={k}>
                            {q.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      {a.status === 'active' ? (
                        <span className="bdg bdg-live">Active</span>
                      ) : (
                        <span className="bdg bdg-warn">Suspended</span>
                      )}
                    </td>
                    <td className="mono" style={{ fontSize: 12.5 }}>
                      {p.price ? money(p.price) : '—'}
                    </td>
                    <td className="mono" style={{ fontSize: 12.5 }}>
                      {app.respTotal(a.id)}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="row" style={{ justifyContent: 'flex-end', gap: 6 }}>
                        <button
                          className="ibtn"
                          title={a.status === 'active' ? 'Suspend' : 'Reactivate'}
                          onClick={() => {
                            const suspending = a.status === 'active';
                            app.confirmBox(
                              suspending ? 'Suspend account?' : 'Reactivate account?',
                              suspending
                                ? a.name + ' will lose access and their forms will stop collecting responses.'
                                : a.name + ' will regain access to their workspace.',
                              suspending ? 'Suspend' : 'Reactivate',
                              () => app.toggleAdminStatus(a.id)
                            );
                          }}
                        >
                          {a.status === 'active' ? <Icon name="pause" size={15} /> : <Icon name="play" size={15} />}
                        </button>
                        <button
                          className="ibtn"
                          title="Reset password"
                          onClick={() =>
                            app.confirmBox(
                              'Reset password?',
                              a.name + ' will receive a temporary password and must set a new one on their next sign-in.',
                              'Reset password',
                              () => app.resetAdminPassword(a.id)
                            )
                          }
                        >
                          <Icon name="key" size={15} />
                        </button>
                        <button
                          className="ibtn danger"
                          title="Delete account"
                          onClick={() =>
                            app.confirmBox(
                              'Delete account',
                              a.name + ' (' + a.email + ') and all of their forms + ' + app.respTotal(a.id) +
                                ' responses will be permanently deleted.',
                              'Delete account',
                              () => app.deleteAdmin(a.id)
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
      <p className="hint" style={{ marginTop: 12 }}>
        Plan changes apply instantly — suspended admins lose access and their forms stop collecting.
      </p>
    </>
  );
}
