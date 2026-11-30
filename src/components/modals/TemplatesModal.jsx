import { useApp } from '../../store/store.js';
import { TEMPLATES } from '../../lib/templates.js';
import { Icon } from '../../lib/icons.jsx';

export default function TemplatesModal({ close }) {
  const app = useApp();

  return (
    <>
      <div className="m-h">
        <div>
          <div className="eyebrow">Start faster</div>
          <h3 className="disp" style={{ fontSize: 19, marginTop: 2 }}>
            Form templates
          </h3>
        </div>
        <button className="ibtn" onClick={close}>
          <Icon name="x" />
        </button>
      </div>
      <div className="m-b">
        <p className="hint" style={{ marginBottom: 14 }}>
          Every template is fully editable. Fields, colours and the public link are yours after you pick one.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {TEMPLATES.map((t) => (
            <div key={t.id} className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span
                className="mono"
                style={{ fontSize: 9.5, letterSpacing: '.12em', color: t.accent, textTransform: 'uppercase' }}
              >
                {t.fields.length} fields
              </span>
              <div style={{ fontWeight: 800, fontSize: 14 }}>{t.name}</div>
              <div className="hint" style={{ flex: 1, lineHeight: 1.45 }}>{t.desc}</div>
              <button
                className="btn btn-dark sm"
                style={{ alignSelf: 'flex-start' }}
                onClick={() => {
                  app.newFormFromTemplate(t);
                  close();
                }}
              >
                Use template <Icon name="chev" size={13} />
              </button>
            </div>
          ))}
        </div>
      </div>
      <div className="m-f">
        <button className="btn btn-ghost" onClick={close}>
          Cancel
        </button>
        <button
          className="btn"
          style={{ marginLeft: 'auto' }}
          onClick={() => {
            close();
            app.newForm();
          }}
        >
          Start blank <Icon name="plus" size={14} />
        </button>
      </div>
    </>
  );
}
