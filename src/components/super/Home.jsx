import { useApp } from '../../store/store.js';
import { PLANS, money } from '../../lib/plans.js';
import { monthKey } from '../../lib/plans.js';
import { Icon } from '../../lib/icons.jsx';
import Spark from '../common/Spark.jsx';
import FeedRow from '../common/FeedRow.jsx';
import AdminRow from '../common/AdminRow.jsx';

export default function SuperHome() {
  const app = useApp();
  const { state } = app;
  const admins = state.db.users.filter((u) => u.role === 'admin');
  const act = admins.filter((a) => a.status === 'active');
  const mrr = act.reduce((s, a) => s + PLANS[a.plan].price, 0);
  const rM = state.db.responses.filter((r) => monthKey(r.ts) === monthKey(Date.now())).length;
  const cnt = { starter: 0, pro: 0, scale: 0 };
  act.forEach((a) => cnt[a.plan]++);
  const tot = Math.max(1, act.length);
  const colors = { starter: '#B9B6A9', pro: '#FF4E1F', scale: '#191A1E' };

  return (
    <>
      <div
        className="row"
        style={{ justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 10 }}
      >
        <div>
          <div className="eyebrow">Control room · {admins.length} accounts</div>
          <h1 className="disph">Workspace pulse</h1>
        </div>
        <button className="btn btn-dark" onClick={() => app.openModal('addAdmin')}>
          <Icon name="plus" /> Add admin
        </button>
      </div>

      <div className="strip">
        <div className="st lead">
          <div className="l">Monthly recurring revenue</div>
          <div className="v">{money(mrr)}</div>
          <div className="d">{act.length} ACTIVE SEATS (INCL. FREE)</div>
        </div>
        <div className="st">
          <div className="l">Admin accounts</div>
          <div className="v">{admins.length}</div>
          <div className="d">{admins.length - act.length} SUSPENDED</div>
        </div>
        <div className="st">
          <div className="l">Forms live</div>
          <div className="v">
            {state.db.forms.filter((f) => f.published).length}
            <small style={{ fontSize: 15, color: 'var(--mut)' }}> / {state.db.forms.length}</small>
          </div>
          <div className="d">ACROSS WORKSPACE</div>
        </div>
        <div className="st">
          <div className="l">Responses this month</div>
          <div className="v">{rM}</div>
          <Spark all />
        </div>
      </div>

      <div className="grid2">
        <div className="card" style={{ padding: 20 }}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className="lbl" style={{ margin: 0 }}>
              Active seat mix
            </span>
            <span className="mono" style={{ fontSize: 10, color: 'var(--mut)' }}>
              BY PLAN
            </span>
          </div>
          <div className="mix" style={{ marginTop: 12 }}>
            <i style={{ width: (cnt.starter / tot) * 100 + '%', background: colors.starter }} />
            <i style={{ width: (cnt.pro / tot) * 100 + '%', background: colors.pro }} />
            <i style={{ width: (cnt.scale / tot) * 100 + '%', background: colors.scale }} />
          </div>
          <div className="row" style={{ gap: 14, marginTop: 12, flexWrap: 'wrap', fontSize: 12.5 }}>
            {Object.entries(cnt).map(([k, c]) => (
              <span className="row" style={{ gap: 6, alignItems: 'center' }} key={k}>
                <i
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 3,
                    background: colors[k],
                    border: '1px solid var(--ink)'
                  }}
                />
                {PLANS[k].name} · <b>{c}</b>
              </span>
            ))}
          </div>
          <div
            className="row"
            style={{
              marginTop: 22,
              borderTop: '1.5px solid var(--line)',
              paddingTop: 16,
              justifyContent: 'space-between'
            }}
          >
            <span className="lbl" style={{ margin: 0 }}>
              Seats at a glance
            </span>
            <button className="btn btn-ghost sm" onClick={() => app.go('admins')}>
              All admins <Icon name="chev" size={14} />
            </button>
          </div>
          <div className="feed" style={{ marginTop: 6 }}>
            {admins.map((a) => (
              <AdminRow key={a.id} a={a} />
            ))}
          </div>
        </div>
        <div className="card" style={{ padding: 20 }}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className="lbl" style={{ margin: 0 }}>
              Recent activity
            </span>
            <button className="btn btn-ghost sm" onClick={() => app.go('log')}>
              Full log <Icon name="chev" size={14} />
            </button>
          </div>
          <div className="feed" style={{ marginTop: 10 }}>
            {state.db.log.slice(0, 7).map((l, i) => (
              <FeedRow key={i} l={l} />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
