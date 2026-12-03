import { useApp } from '../../store/store.js';
import { Icon } from '../../lib/icons.jsx';
import Palette from './Palette.jsx';
import Canvas from './Canvas.jsx';
import Props from './Props.jsx';

export default function Builder() {
  const app = useApp();
  const f = app.curForm();
  if (!f) return null;
  const ro = app.state.user.role === 'super';

  return (
    <>
      <div className="btop">
        <button className="ibtn" title="Back" onClick={() => app.go(ro ? 'audit' : 'forms')}>
          <Icon name="back" />
        </button>
        <input
          className="fname"
          id="formNameInput"
          value={f.name}
          maxLength="60"
          onChange={(e) => app.setFormName(e.target.value)}
        />
        {ro ? null : (
          <button
            className="ibtn sm"
            title="Edit form title"
            aria-label="Edit form title"
            onClick={() => {
              const el = document.getElementById('formNameInput');
              if (el) {
                el.focus();
                el.select();
              }
            }}
          >
            <Icon name="pen" size={13} />
          </button>
        )}
        <span className="mono" style={{ fontSize: 10.5, color: 'var(--mut)' }}>
          {f.fields.length} FIELDS · {f.id.toUpperCase()}
        </span>
        <div className="sp" />
        <span className="savestamp">
          <i />
          SAVED
        </span>
        {ro ? (
          <span className="bdg" style={{ color: 'var(--acc)', borderColor: 'var(--acc)' }}>
            READ-ONLY
          </span>
        ) : null}
        <button className="btn btn-ghost" onClick={() => app.previewForm()}>
          <Icon name="eye" /> {f.published ? 'Live' : 'Preview'}
        </button>
        <button className="btn" onClick={() => app.openShare(f.id)}>
          <Icon name="qr" /> Share
        </button>
        <div className="row" style={{ gap: 8, alignItems: 'center' }}>
          <span
            className="pill"
            id="pubState"
            style={f.published ? { color: 'var(--green)', borderColor: 'var(--green)' } : undefined}
          >
            {f.published ? 'LIVE' : 'DRAFT'}
          </span>
          <div className={'sw ' + (f.published ? 'on' : '')} onClick={() => app.toggleBuilderPublish()} />
        </div>
      </div>
      <div className="bwrap">
        <Palette readOnly={ro} />
        <Canvas form={f} readOnly={ro} />
        <Props />
      </div>
    </>
  );
}
