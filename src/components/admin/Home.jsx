import { useApp } from '../../store/store.js';
import { PLANS } from '../../lib/plans.js';
import { ago } from '../../lib/helpers.js';
import { Icon } from '../../lib/icons.jsx';
import Spark from '../common/Spark.jsx';

export default function Home() {
  const app = useApp();
  const { state } = app;
  const u = state.user;
  const p = PLANS[u.plan];
  const forms = state.db.forms.filter((f) => f.ownerId === u.id);
  const rs = state.db.responses.filter((r) => forms.some((f) => f.id === r.formId));
  const nm = app.monthCount(u.id);
  const live = forms.filter((f) => f.published).length;
  const h = new Date().getHours();
  const g = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  const recent = [...rs].slice(-5).reverse();

  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <div className="eyebrow">
            {new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
          </div>
          <h1 className="disph">
            {g}, {u.name.split(' ')[0]}.
          </h1>
        </div>
        <div className="row" style={{ gap: 10 }}>
          <button className="btn btn-ghost" onClick={() => app.go('responses')}>
            <Icon name="inbox" /> Responses
          </button>
          <button className="btn btn-dark" onClick={() => app.newForm()}>
            <Icon name="plus" /> New form
          </button>
        </div>
      </div>

      <div className="strip">
        <div className="st lead">
          <div className="l">Responses this month</div>
          <div className="v">{nm}</div>
          <Spark ownerId={u.id} all={false} />
          <div className="d">
            PLAN CAP {p.resp.toLocaleString()} · {Math.max(0, p.resp - nm).toLocaleString()} LEFT
          </div>
        </div>
        <div className="st">
          <div className="l">Live forms</div>
          <div className="v">
            {live}
            <small style={{ fontSize: 15, color: 'var(--mut)' }}> / {forms.length}</small>
          </div>
          <div className="d">IN YOUR LIBRARY</div>
        </div>
        <div className="st">
          <div className="l">All-time responses</div>
          <div className="v">{rs.length}</div>
          <div className="d">ACROSS {forms.length} FORMS</div>
        </div>
        <div className="st">
          <div className="l">Plan usage</div>
          <div className="v">{Math.min(100, Math.round((nm / p.resp) * 100))}%</div>
          <div className={'ubar ' + (nm / p.resp > 0.8 ? 'warn' : '')} style={{ marginTop: 10 }}>
            <i style={{ width: Math.min(100, (nm / p.resp) * 100) + '%' }} />
          </div>
        </div>
      </div>

      <div className="grid2">
        <div className="card" style={{ padding: 20 }}>
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
            <span className="lbl" style={{ margin: 0 }}>
              Your forms
            </span>
            <button className="btn btn-ghost sm" onClick={() => app.go('forms')}>
              Library <Icon name="chev" size={14} />
            </button>
          </div>
          {forms.length ? (
            forms.slice(0, 4).map((f) => (
              <div className="fd" key={f.id}>
                <span
                  style={{
                    display: 'block',
                    flexShrink: 0,
                    width: 10,
                    height: 10,
                    borderRadius: 3,
                    background: f.accent,
                    border: '1px solid var(--ink)',
                    marginTop: 6
                  }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{f.name}</div>
                  <div className="mono" style={{ fontSize: 10.5, color: 'var(--mut)' }}>
                    {f.fields.length} fields · {state.db.responses.filter((r) => r.formId === f.id).length} responses
                  </div>
                </div>
                {f.published ? <span className="bdg bdg-live">Live</span> : <span className="bdg bdg-draft">Draft</span>}
              </div>
            ))
          ) : (
            <div className="empty" style={{ padding: 30 }}>
              <div className="em">No forms yet</div>
              <button className="btn btn-dark" onClick={() => app.newForm()}>
                Create your first form
              </button>
            </div>
          )}
        </div>
        <div className="card" style={{ padding: 20 }}>
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
            <span className="lbl" style={{ margin: 0 }}>
              Latest responses
            </span>
            <span className="chip mono">REAL-TIME</span>
          </div>
          <div className="feed">
            {recent.length ? (
              recent.map((r) => {
                const f = forms.find((x) => x.id === r.formId);
                return (
                  <div className="fd" key={r.id}>
                    <span className="dot" />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 13.5 }}>{f ? f.name : ''}</div>
                      <div className="mono" style={{ fontSize: 10.5, color: 'var(--mut)' }}>
                        {r.source === 'qr' ? 'QR scan' : 'Link click'} · {ago(r.ts)} · {Object.keys(r.data).length}{' '}
                        answers
                      </div>
                    </div>
                    <button className="btn btn-ghost sm" onClick={() => app.openDrawer(r.id)}>
                      View
                    </button>
                  </div>
                );
              })
            ) : (
              <p className="hint" style={{ padding: '20px 0' }}>
                Responses land here the moment they arrive — via link or QR.
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
