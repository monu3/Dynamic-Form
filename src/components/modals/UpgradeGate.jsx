import { useApp } from '../../store/store.js';
import { PLANS } from '../../lib/plans.js';
import { Icon } from '../../lib/icons.jsx';

export default function UpgradeGate({ close }) {
  const app = useApp();
  const p = PLANS[app.state.user.plan] || PLANS.starter;
  return (
    <>
      <div className="m-h">
        <h3 className="disp" style={{ fontSize: 20 }}>
          Plan limit reached
        </h3>
        <button className="ibtn" onClick={close}>
          <Icon name="x" />
        </button>
      </div>
      <div className="m-b" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 38, color: 'var(--acc)' }}>
          <Icon name="lock" size={38} />
        </div>
        <p style={{ font: "800 18px 'Bricolage Grotesque'", margin: '12px 0 6px' }}>
          Your {p.name} plan allows {p.forms} form{p.forms > 1 ? 's' : ''}.
        </p>
        <p className="hint">
          Upgrade to <b>Pro</b> for 25 forms, QR delivery and custom accents — or request a change and your superuser
          approves it.
        </p>
        <div className="row" style={{ justifyContent: 'center', marginTop: 22, gap: 10 }}>
          <button className="btn btn-ghost" onClick={close}>
            Maybe later
          </button>
          <button
            className="btn"
            onClick={() => {
              close();
              app.go('plan');
            }}
          >
            Compare plans
          </button>
          <button
            className="btn btn-dark"
            onClick={() => {
              close();
              app.openPlanRequest('pro');
            }}
          >
            Request upgrade
          </button>
        </div>
      </div>
    </>
  );
}
