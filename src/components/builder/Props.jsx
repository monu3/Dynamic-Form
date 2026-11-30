import { useState } from 'react';
import { useApp } from '../../store/store.js';
import { FT, THEMES, PLANS } from '../../lib/plans.js';
import { API } from '../../lib/api.js';
import { Icon } from '../../lib/icons.jsx';

export default function Props() {
  const app = useApp();
  const f = app.curForm();
  const sel = app.selF();
  const [bgBusy, setBgBusy] = useState(false);
  if (!f) return null;

  const plan = PLANS[app.state.user.plan || 'starter'];
  const theme = f.theme || {};

  const uploadBackground = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setBgBusy(true);
    try {
      const { upload } = await API.upload(file, f.id);
      app.setFormTheme({ background: upload.url });
      app.toast('Background updated');
    } catch (err) {
      app.toast(err.message || 'Could not upload that image', 'err');
    } finally {
      setBgBusy(false);
    }
  };

  if (!sel) {
    return (
      <div className="props">
        <div className="props-h" id="propsH">
          Form settings <span style={{ color: 'var(--mut)' }} />
        </div>
        <div className="props-b" id="propsB">
          <div className="pf">
            <span className="lbl">Description</span>
            <textarea
              className="inp"
              rows="2"
              placeholder="Shown under the title…"
              value={f.desc}
              onChange={(e) => app.updateFormProp('desc', e.target.value)}
            />
          </div>
          <div className="pf">
            <span className="lbl">Submit message</span>
            <input className="inp" value={f.submitNote} onChange={(e) => app.updateFormProp('submitNote', e.target.value)} />
          </div>
          <div className="pf">
            <span className="lbl">Accent color</span>
            <div className="row" style={{ gap: 8 }}>
              {THEMES.map((t) => (
                <span
                  key={t}
                  className={'swatch ' + (f.accent === t ? 'on' : '')}
                  style={{ background: t }}
                  onClick={() => app.setAccent(t)}
                />
              ))}
            </div>
          </div>
          <div className="pf">
            <span className="lbl">Background image</span>
            {plan.themes ? (
              <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                <label className="btn btn-ghost sm" style={{ cursor: 'pointer' }}>
                  {bgBusy ? 'Uploading…' : theme.background ? 'Replace image' : 'Upload image'}
                  <input type="file" accept="image/*" hidden disabled={bgBusy} onChange={uploadBackground} />
                </label>
                {theme.background ? (
                  <button className="btn btn-ghost sm" onClick={() => app.setFormTheme({ background: '' })}>
                    Remove
                  </button>
                ) : null}
              </div>
            ) : (
              <button className="btn btn-ghost sm" onClick={() => app.openUpgradeGate()}>
                <Icon name="lock" size={13} /> Pro feature — upgrade
              </button>
            )}
            <span className="hint" style={{ marginTop: 6 }}>JPG or PNG, up to 10 MB.</span>
          </div>
          <div className="pf">
            <span className="lbl">Form layout</span>
            <select
              className="inp"
              value={theme.layout || 'card'}
              disabled={!plan.themes}
              onChange={(e) => app.setFormTheme({ layout: e.target.value })}
            >
              <option value="card">Card</option>
              <option value="wide">Wide</option>
              <option value="boxed">Boxed</option>
            </select>
          </div>
          {theme.background ? (
            <div className="pf">
              <span className="lbl">Image overlay · {theme.overlay ?? 35}%</span>
              <input
                type="range"
                min="0"
                max="80"
                value={theme.overlay ?? 35}
                onChange={(e) => app.setFormTheme({ overlay: Number(e.target.value) })}
              />
            </div>
          ) : null}
          <div className="pf">
            <span className="lbl">Collecting responses</span>
            <div className="row">
              <div className={'sw ' + (f.published ? 'on' : '')} onClick={() => app.togglePropsCollecting()} />
              <span className="hint">Off = the link shows a paused state.</span>
            </div>
          </div>
          <div className="pf">
            <span className="hint">Select a field on the canvas to edit its label, options and validation.</span>
          </div>
        </div>
      </div>
    );
  }

  const isLayout = ['section', 'divider'].includes(sel.type);

  return (
    <div className="props">
      <div className="props-h" id="propsH">
        Field settings <span style={{ color: 'var(--mut)' }}>{FT[sel.type].n}</span>
      </div>
      <div className="props-b" id="propsB">
        <div className="pf">
          <span className="lbl">Label</span>
          <input className="inp" value={sel.label} onChange={(e) => app.updateSelectedProp('label', e.target.value)} />
        </div>
        {isLayout ? null : (
          <>
            <div className="pf">
              <span className="lbl">Hint (optional)</span>
              <input
                className="inp"
                value={sel.hint || ''}
                onChange={(e) => app.updateSelectedProp('hint', e.target.value)}
              />
            </div>
            <div className="pf">
              <span className="lbl">Required</span>
              <div className="row" style={{ gap: 10 }}>
                <div className={'sw ' + (sel.required ? 'on' : '')} onClick={() => app.toggleRequired()} />
                <span className="hint">{sel.required ? 'Respondents must answer.' : 'Optional field.'}</span>
              </div>
            </div>
          </>
        )}
        {sel.min ? (
          <div className="pf">
            <span className="lbl">Minimum value</span>
            <input
              className="inp"
              type="number"
              value={sel.min === true ? '' : sel.min ?? ''}
              onChange={(e) => app.updateSelectedProp('min', e.target.value)}
            />
          </div>
        ) : null}
        {sel.type === 'rating' ? (
          <div className="pf">
            <span className="lbl">Star count</span>
            <select className="inp" value={sel.max} onChange={(e) => app.updateSelectedProp('max', e.target.value)}>
              {[3, 4, 5, 6, 7, 10].map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        ) : null}
        {sel.type === 'currency' ? (
          <div className="pf">
            <span className="lbl">Currency symbol</span>
            <input
              className="inp"
              maxLength="3"
              value={sel.prefix || 'Rs '}
              onChange={(e) => app.updateSelectedProp('prefix', e.target.value)}
            />
          </div>
        ) : null}
        {sel.options ? (
          <div className="pf">
            <span className="lbl">Options</span>
            <div className="optlist">
              {sel.options.map((o, i) => (
                <div className="optrow" key={i}>
                  <input className="inp" value={o} onChange={(e) => app.updateOption(i, e.target.value)} />
                  <button className="ibtn sm" title="Remove option" onClick={() => app.removeOption(i)}>
                    <Icon name="x" size={14} />
                  </button>
                </div>
              ))}
            </div>
            <button className="btn btn-ghost sm" style={{ alignSelf: 'flex-start' }} onClick={() => app.addOption()}>
              <Icon name="plus" size={15} /> Add option
            </button>
          </div>
        ) : null}
        <button
          className="btn btn-danger sm"
          data-del="1"
          style={{ alignSelf: 'flex-start' }}
          onClick={() => app.deleteField(sel.id)}
        >
          <Icon name="trash" size={15} /> Remove field
        </button>
      </div>
    </div>
  );
}
