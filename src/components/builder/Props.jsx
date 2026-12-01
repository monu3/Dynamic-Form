import { useState } from 'react';
import { useApp } from '../../store/store.js';
import { FT, THEMES, PLANS } from '../../lib/plans.js';
import { API } from '../../lib/api.js';
import { PRESETS, HEADER_STYLES, THANKS_TEMPLATES } from '../../lib/presets.js';
import { Icon } from '../../lib/icons.jsx';

export default function Props() {
  const app = useApp();
  const f = app.curForm();
  const sel = app.selF();
  const [headerBusy, setHeaderBusy] = useState(false);
  if (!f) return null;

  const plan = PLANS[app.state.user.plan || 'starter'];
  const theme = f.theme || {};
  const thanksStyle = theme.thanksStyle || 'classic';

  const uploadHeader = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setHeaderBusy(true);
    try {
      const { upload } = await API.upload(file, f.id);
      app.setFormTheme({ headerImage: upload.url });
      app.toast('Header image updated');
    } catch (err) {
      app.toast(err.message || 'Could not upload that image', 'err');
    } finally {
      setHeaderBusy(false);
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
            <span className="lbl">Theme preset</span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
              {PRESETS.map((p) => (
                <button
                  type="button"
                  key={p.id}
                  className={'preset-card' + (theme.preset === p.id ? ' on' : '')}
                  onClick={() => app.setPreset(p)}
                >
                  <i style={{ background: p.accent }} />
                  <b>{p.name}</b>
                  <small>{p.blurb}</small>
                </button>
              ))}
            </div>
          </div>
          <div className="pf">
            <span className="lbl">Header style</span>
            <select
              className="inp"
              value={theme.headerStyle || 'solid'}
              onChange={(e) => app.setFormTheme({ headerStyle: e.target.value })}
            >
              {HEADER_STYLES.map(([k, label]) => (
                <option key={k} value={k}>{label}</option>
              ))}
            </select>
          </div>
          <div className="row" style={{ gap: 8 }}>
            <div className="pf" style={{ flex: 1 }}>
              <span className="lbl">Surface</span>
              <select className="inp" value={theme.surface || 'white'} onChange={(e) => app.setFormTheme({ surface: e.target.value })}>
                <option value="white">White</option>
                <option value="paper">Paper</option>
                <option value="tint">Tint</option>
              </select>
            </div>
            <div className="pf" style={{ flex: 1 }}>
              <span className="lbl">Corners</span>
              <select className="inp" value={theme.radius || 'soft'} onChange={(e) => app.setFormTheme({ radius: e.target.value })}>
                <option value="sharp">Sharp</option>
                <option value="soft">Soft</option>
                <option value="round">Round</option>
              </select>
            </div>
          </div>
          <div className="row" style={{ gap: 8 }}>
            <div className="pf" style={{ flex: 1 }}>
              <span className="lbl">Shadow</span>
              <select className="inp" value={theme.shadow || 'hard'} onChange={(e) => app.setFormTheme({ shadow: e.target.value })}>
                <option value="flat">Flat</option>
                <option value="soft">Soft</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <div className="pf" style={{ flex: 1 }}>
              <span className="lbl">Density</span>
              <select className="inp" value={theme.density || 'comfortable'} onChange={(e) => app.setFormTheme({ density: e.target.value })}>
                <option value="compact">Compact</option>
                <option value="comfortable">Comfortable</option>
                <option value="spacious">Spacious</option>
              </select>
            </div>
          </div>
          <div className="pf">
            <span className="lbl">Type pairing</span>
            <select className="inp" value={theme.font || 'modern'} onChange={(e) => app.setFormTheme({ font: e.target.value })}>
              <option value="modern">Modern sans</option>
              <option value="editorial">Editorial serif</option>
              <option value="mono">Mono accents</option>
            </select>
          </div>
          <div className="pf">
            <span className="lbl">Form header text</span>
            <input
              className="inp"
              maxLength="120"
              value={theme.headerText || ''}
              placeholder="Click to Edit Header"
              onChange={(e) => app.setFormTheme({ headerText: e.target.value })}
            />
          </div>
          <div className="pf">
            <span className="lbl">Form banner override</span>
            {plan.themes ? (
              <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                <label className="btn btn-ghost sm" style={{ cursor: 'pointer' }}>
                  {headerBusy ? 'Uploading…' : theme.headerImage ? 'Replace image' : 'Upload image'}
                  <input type="file" accept="image/*" hidden disabled={headerBusy} onChange={uploadHeader} />
                </label>
                {theme.headerImage ? (
                  <button className="btn btn-ghost sm" onClick={() => app.setFormTheme({ headerImage: '' })}>
                    Remove
                  </button>
                ) : null}
              </div>
            ) : (
              <button className="btn btn-ghost sm" onClick={() => app.openUpgradeGate()}>
                <Icon name="lock" size={13} /> Pro feature — upgrade
              </button>
            )}
            <span className="hint" style={{ marginTop: 6 }}>Leave empty to use your organization banner.</span>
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
              <option value="split">Split intro + fields</option>
            </select>
          </div>
          <div className="pf">
            <span className="lbl">Completion page</span>
            <select
              className="inp"
              value={thanksStyle}
              onChange={(e) => app.setFormTheme({ thanksStyle: e.target.value })}
            >
              {THANKS_TEMPLATES.map(([k, label]) => (
                <option key={k} value={k}>{label}</option>
              ))}
            </select>
          </div>
          <div className="pf">
            <span className="lbl">Thanks title</span>
            <input
              className="inp"
              maxLength="120"
              placeholder="Response sent."
              value={theme.thanksTitle || ''}
              onChange={(e) => app.setFormTheme({ thanksTitle: e.target.value })}
            />
          </div>
          <div className="pf">
            <span className="lbl">Thanks message</span>
            <textarea
              className="inp"
              rows="2"
              maxLength="500"
              placeholder="Defaults to the submit message."
              value={theme.thanksBody || ''}
              onChange={(e) => app.setFormTheme({ thanksBody: e.target.value })}
            />
          </div>
          {thanksStyle === 'redirect' ? (
            <div className="pf">
              <span className="lbl">Redirect URL</span>
              <input
                className="inp mono"
                placeholder="https://your-site.com/thank-you"
                value={theme.redirectUrl || ''}
                onChange={(e) => app.setFormTheme({ redirectUrl: e.target.value })}
              />
              <span className="hint" style={{ marginTop: 6 }}>Opens 4 seconds after submission.</span>
            </div>
          ) : null}
          <div className="pf">
            <span className="lbl">Share after submit</span>
            <div className="row" style={{ gap: 10 }}>
              <div
                className={'sw ' + (theme.thanksShare ? 'on' : '')}
                onClick={() => app.setFormTheme({ thanksShare: !theme.thanksShare })}
              />
              <span className="hint">Show WhatsApp, Facebook and copy-link buttons.</span>
            </div>
          </div>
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
        {sel.type === 'section' ? (
          <div className="pf">
            <span className="lbl">Section style</span>
            <select
              className="inp"
              value={sel.sectionStyle || 'plain'}
              onChange={(e) => app.updateSelectedProp('sectionStyle', e.target.value)}
            >
              <option value="plain">Plain</option>
              <option value="tinted">Tinted</option>
              <option value="line">Line</option>
            </select>
          </div>
        ) : null}
        {isLayout ? null : (
          <div className="pf">
            <span className="lbl">Field width</span>
            <select
              className="inp"
              value={sel.width || 'full'}
              onChange={(e) => app.updateSelectedProp('width', e.target.value)}
            >
              <option value="full">Full width</option>
              <option value="half">Half width</option>
            </select>
          </div>
        )}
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
