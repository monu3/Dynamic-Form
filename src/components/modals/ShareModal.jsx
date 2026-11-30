import { useState } from 'react';
import { useApp } from '../../store/store.js';
import { PLANS } from '../../lib/plans.js';
import { slugify } from '../../lib/slug.js';
import { Icon } from '../../lib/icons.jsx';
import QRCode from '../common/QRCode.jsx';

export default function ShareModal({ props, close }) {
  const app = useApp();
  const { state } = app;
  const f = state.db.forms.find((x) => x.id === props.fid);
  if (!f) return null;

  const u = state.user;
  const own = state.db.users.find((x) => x.id === f.ownerId) || u;
  const p = PLANS[own.plan || 'starter'];
  const orgSlug = own.orgSlug || slugify(own.orgName || own.name);
  const formSlug = f.slug || slugify(f.name);
  const link = orgSlug && formSlug ? location.origin + '/' + orgSlug + '/' + formSlug : location.origin + '/f/' + f.id;
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
    } catch (e) {}
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <>
      <div className="m-h">
        <div>
          <div className="eyebrow">Delivery</div>
          <h3 className="disp" style={{ fontSize: 19, marginTop: 2 }}>
            Share “{f.name}”
          </h3>
        </div>
        <button className="ibtn" onClick={close}>
          <Icon name="x" />
        </button>
      </div>
      <div className="m-b">
        <div className="pf" style={{ marginBottom: 18 }}>
          <span className="lbl">Form link</span>
          <div className="row" style={{ gap: 8 }}>
            <input
              className="inp mono"
              id="shLink"
              value={link}
              readOnly
              style={{ flex: 1, fontSize: 12.5 }}
              onFocus={(e) => e.target.select()}
            />
            <button className="btn" style={{ whiteSpace: 'nowrap' }} onClick={copy}>
              {copied ? (
                <>
                  <Icon name="check" /> Copied
                </>
              ) : (
                <>
                  <Icon name="copy" /> Copy
                </>
              )}
            </button>
          </div>
        </div>
        <div className="row" style={{ gap: 18, alignItems: 'flex-start' }}>
          <div style={{ textAlign: 'center', flexShrink: 0 }}>
            {p.qr ? (
              <>
                <QRCode seed={f.id} link={link} />
                <div className="mono" style={{ fontSize: 10, color: 'var(--mut)', marginTop: 7, letterSpacing: '.12em' }}>
                  SCAN TO OPEN
                </div>
              </>
            ) : (
              <>
                <div className="qrlock">
                  <Icon name="lock" />
                  <span>
                    QR delivery is a <b>Pro</b> feature
                  </span>
                </div>
                <div className="mono" style={{ fontSize: 10, color: 'var(--mut)', marginTop: 7, letterSpacing: '.12em' }}>
                  UPGRADE TO UNLOCK
                </div>
              </>
            )}
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 9 }}>
            <button className="btn" onClick={() => app.openFillFromShare(f.id, 'link')}>
              <Icon name="eye" /> Open live form
            </button>
            <button className="btn btn-ghost" onClick={() => app.openFillFromShare(f.id, 'qr')}>
              <Icon name="qr" /> Simulate a QR scan
            </button>
            <div style={{ marginTop: 6 }}>
              <span className="lbl">Collecting responses</span>
              <div className="row" style={{ gap: 10 }}>
                <div
                  className={'sw' + (f.collecting ? ' on' : '')}
                  onClick={() => app.toggleShareCollecting(f.id)}
                />
                <span className="hint">Off = link shows a paused state.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="m-f">
        <button className="btn btn-ghost" onClick={close}>
          Close
        </button>
        {!p.qr ? (
          <button
            className="btn"
            onClick={() => {
              close();
              app.openUpgradeGate();
            }}
          >
            Request upgrade
          </button>
        ) : null}
        <button className="btn btn-dark" style={{ marginLeft: 'auto' }} onClick={() => app.openFillFromShare(f.id, 'link')}>
          Go live
        </button>
      </div>
    </>
  );
}
