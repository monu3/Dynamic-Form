import { useApp } from '../../store/store.js';
import { PLANS } from '../../lib/plans.js';
import { Icon } from '../../lib/icons.jsx';

export default function Plan() {
  const app = useApp();
  const { state } = app;
  const u = state.user;
  const p = PLANS[u.plan];
  const nf = state.db.forms.filter((f) => f.ownerId === u.id).length;
  const nt = app.respTotal(u.id);
  const nm = app.monthCount(u.id);
  const pct = (a, b) => Math.min(100, Math.round((a / b) * 100));

  return (
    <>
      <div
        className="row"
        style={{ justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 10 }}
      >
        <div>
          <div className="eyebrow">Subscription</div>
          <h1 className="disph">Your plan</h1>
        </div>
        <button className="btn btn-dark" onClick={() => app.openPlanRequest('pro')}>
          <Icon name="bolt" /> Request plan change
        </button>
      </div>

      <div
        className="card"
        style={{ padding: 22, marginTop: 18, display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: 24 }}
      >
        <div>
          <span
            className="bdg"
            style={{ color: 'var(--acc)', borderColor: 'var(--acc)', transform: 'rotate(-2deg)' }}
          >
            CURRENT PLAN
          </span>
          <div style={{ font: "800 34px 'Bricolage Grotesque'", margin: '10px 0 2px' }}>{p.name}</div>
          <div className="mono" style={{ fontSize: 12, color: 'var(--mut)' }}>
            {p.price ? '$' + p.price + ' / MONTH' : 'FREE FOREVER'} · {p.blurb.toUpperCase()}
          </div>
          <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 9, fontSize: 13.5 }}>
            {[
              ['qr', 'QR code delivery'],
              ['themes', 'Custom accents'],
              ['api', 'API & webhooks']
            ].map(([k, l]) => (
              <div className="row" style={{ gap: 8 }} key={k}>
                {p[k] ? <Icon name="check" size={15} style={{ color: 'var(--green)' }} /> : <Icon name="x" size={15} style={{ color: 'var(--line)' }} />}
                <span style={p[k] ? undefined : { color: 'var(--mut)' }}>{l}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <span className="lbl">Forms</span>
          <div className="vbig">
            {nf} <small>/ {p.forms === 999999 ? '∞' : p.forms}</small>
          </div>
          <div className={'ubar ' + (pct(nf, p.forms) > 80 ? 'warn' : '')} style={{ marginTop: 8 }}>
            <i style={{ width: pct(nf, p.forms) + '%' }} />
          </div>
          <p className="hint" style={{ marginTop: 10 }}>
            {p.forms === 999999 ? 'Unlimited forms.' : 'You have ' + (p.forms - nf) + ' slot' + (p.forms - nf === 1 ? '' : 's') + ' left.'}
          </p>
        </div>
        <div>
          <span className="lbl">Responses this month</span>
          <div className="vbig">
            {nm} <small>/ {p.resp.toLocaleString()}</small>
          </div>
          <div className={'ubar ' + (pct(nm, p.resp) > 80 ? 'warn' : '')} style={{ marginTop: 8 }}>
            <i style={{ width: pct(nm, p.resp) + '%' }} />
          </div>
          <p className="hint" style={{ marginTop: 10 }}>
            All-time: {nt} responses collected.
          </p>
        </div>
      </div>

      <div className="plans">
        {['starter', 'pro', 'scale'].map((k) => {
          const q = PLANS[k];
          return (
            <div className={'plan ' + (k === u.plan ? 'cur' : '') + (k === 'pro' ? ' hot' : '')} key={k}>
              <div className="pn">{q.name}</div>
              <div className="pp">
                {q.price ? '$' + q.price : 'Free'}
                <small>{q.price ? ' /MO' : ' FOREVER'}</small>
              </div>
              <ul>
                {[
                  ['Forms', q.forms === 999999 ? 'Unlimited' : q.forms + ' forms'],
                  ['Responses / mo', q.resp.toLocaleString()],
                  ['QR delivery', q.qr ? 'Included' : '—'],
                  ['Custom accents', q.themes ? 'Included' : '—'],
                  ['API & webhooks', q.api ? 'Included' : '—']
                ].map(([l, v]) => (
                  <li className={v && v !== '—' ? '' : 'no'} key={l}>
                    {v && v !== '—' ? (
                      <Icon name="check" size={14} style={{ color: 'var(--acc)' }} />
                    ) : (
                      <Icon name="x" size={14} style={{ color: 'var(--line)' }} />
                    )}
                    <span>
                      {l}
                      {typeof v === 'string' && v !== 'Included' && v !== '—' ? ' — ' + v : ''}
                    </span>
                  </li>
                ))}
              </ul>
              {k === u.plan ? (
                <span
                  className="bdg"
                  style={{ color: 'var(--ink)', borderColor: 'var(--ink)', alignSelf: 'flex-start' }}
                >
                  You are here
                </span>
              ) : (
                <button
                  className="btn btn-ghost sm"
                  style={{ alignSelf: 'flex-start' }}
                  onClick={() => app.openPlanRequest(k)}
                >
                  Switch to {q.name}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
