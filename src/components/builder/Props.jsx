import { useApp } from '../../store/store.js';
import { FT } from '../../lib/plans.js';
import { THANKS_TEMPLATES } from '../../lib/presets.js';
import { Icon } from '../../lib/icons.jsx';

export default function Props() {
  const app = useApp();
  const f = app.curForm();
  const sel = app.selF();
  if (!f) return null;

  const theme = f.theme || {};
  const thanksStyle = theme.thanksStyle || 'classic';

  if (!sel) {
    return (
      <div className="props">
        <div className="props-h" id="propsH">
          Form settings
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
