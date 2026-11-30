import { useApp } from '../../store/store.js';
import { PLANS } from '../../lib/plans.js';
import { ago } from '../../lib/helpers.js';
import { Icon } from '../../lib/icons.jsx';

function FormCard({ f, p }) {
  const app = useApp();
  const rc = app.state.db.responses.filter((r) => r.formId === f.id).length;
  const over = f.published && app.monthCount(f.ownerId) >= p.resp;

  return (
    <div className="fcard2">
      <div className="fc-top" style={{ background: f.accent }} />
      <div className="fc-b">
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div className="fc-name">{f.name}</div>
          {over ? (
            <span className="bdg bdg-warn">Cap hit</span>
          ) : f.published ? (
            <span className="bdg bdg-live">Live</span>
          ) : (
            <span className="bdg bdg-draft">Draft</span>
          )}
        </div>
        {f.desc ? (
          <p className="hint" style={{ marginTop: -6 }}>
            {f.desc}
          </p>
        ) : null}
        <div className="fc-m">
          <span className="chip mono">{f.fields.length} fields</span>
          <span className="chip mono">{rc} resp</span>
          <span className="chip mono">{ago(f.createdAt)}</span>
        </div>
        <div className="fc-f">
          <button className="btn sm" onClick={() => app.openBuilder(f.id)}>
            <Icon name="pen" size={14} /> Build
          </button>
          <button className="btn btn-ghost sm" onClick={() => app.openShare(f.id)}>
            <Icon name="qr" size={14} /> Share
          </button>
          <button className="btn btn-ghost sm" onClick={() => app.openResponsesFor(f.id)}>
            <Icon name="inbox" size={14} /> Inbox
          </button>
        </div>
        <div
          className="row"
          style={{ justifyContent: 'space-between', borderTop: '1px solid var(--line)', paddingTop: 10, marginTop: 'auto' }}
        >
          <div className="row" style={{ gap: 8, alignItems: 'center' }}>
            <span className="mono" style={{ fontSize: 10, color: 'var(--mut)', letterSpacing: '.1em' }}>
              LIVE
            </span>
            <div
              className={'sw ' + (f.published ? 'on' : '')}
              style={{ transform: 'scale(.85)' }}
              onClick={() => app.togglePublishForm(f.id)}
            />
          </div>
          <div className="row" style={{ gap: 6 }}>
            <button className="ibtn sm" title="Duplicate" onClick={() => app.duplicateForm(f.id)}>
              <Icon name="copy" size={14} />
            </button>
            <button
              className="ibtn sm danger"
              title="Delete"
              onClick={() =>
                app.confirmBox(
                  'Delete form',
                  '“' + f.name + '” and its ' + rc + ' responses will be permanently deleted.',
                  'Delete form',
                  () => app.deleteForm(f.id)
                )
              }
            >
              <Icon name="trash" size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Forms() {
  const app = useApp();
  const u = app.state.user;
  const p = PLANS[u.plan];
  const forms = app.state.db.forms.filter((f) => f.ownerId === u.id);
  const full = forms.length >= p.forms;

  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <div>
          <div className="eyebrow">
            Library · {forms.length} form{forms.length === 1 ? '' : 's'}
          </div>
          <h1 className="disph">Your forms</h1>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <button className="btn" onClick={() => app.openModal('templates')}>
            <Icon name="doc" /> Templates
          </button>
          {full ? (
            <button className="btn" onClick={() => app.openUpgradeGate()}>
              <Icon name="lock" /> Plan limit — upgrade
            </button>
          ) : (
            <button className="btn btn-dark" onClick={() => app.newForm()}>
              <Icon name="plus" /> New form
            </button>
          )}
        </div>
      </div>
      {forms.length ? (
        <div className="fgrid" style={{ marginTop: 18 }}>
          {forms.map((f) => (
            <FormCard key={f.id} f={f} p={p} />
          ))}
        </div>
      ) : (
        <div className="empty" style={{ marginTop: 18 }}>
          <div style={{ fontSize: 44 }}>
            <Icon name="doc" size={44} />
          </div>
          <div className="em">Nothing here yet</div>
          <p>Every great survey starts as an empty canvas.</p>
          <button className="btn btn-dark" onClick={() => app.newForm()}>
            <Icon name="plus" /> Build your first form
          </button>
        </div>
      )}
    </>
  );
}
