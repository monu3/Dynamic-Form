import { useEffect } from 'react';
import { useApp } from '../../store/store.js';
import { fmtD, dl } from '../../lib/helpers.js';
import { Icon } from '../../lib/icons.jsx';

function snippet(r, f) {
  const vals = f
    ? f.fields
        .filter((x) => !['section', 'divider'].includes(x.type))
        .map((x) => {
          const v = r.data[x.id];
          if (v === '' || v == null) return '';
          if (Array.isArray(v)) return v.join(', ');
          if (typeof v === 'object') return x.type === 'file' ? v.name : '…';
          return String(v);
        })
        .filter(Boolean)
    : [];
  const text = vals.slice(0, 2).join(' · ');
  return text || <span style={{ color: 'var(--line)' }}>no answers</span>;
}

function flatVal(f, v) {
  if (v === '' || v == null) return '';
  if (Array.isArray(v)) return v.join('; ');
  if (typeof v === 'object')
    return f.type === 'file' ? v.name : [v.street, v.city, v.zip, v.country].filter(Boolean).join(', ');
  return v;
}

export default function Responses() {
  const app = useApp();
  const { state } = app;
  const u = state.user;
  useEffect(() => {
    app.refreshRemote();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const forms = state.db.forms.filter((f) => f.ownerId === u.id);
  const rsAll = state.db.responses
    .filter((r) => forms.some((f) => f.id === r.formId))
    .sort((a, b) => b.ts - a.ts);
  const rs = state.respForm === 'all' ? rsAll : rsAll.filter((r) => r.formId === state.respForm);

  const exportData = (kind) => {
    const rsx = state.db.responses
      .filter((r) => forms.some((f) => f.id === r.formId) && (state.respForm === 'all' || r.formId === state.respForm))
      .sort((a, b) => b.ts - a.ts);
    if (!rsx.length) {
      app.toast('Nothing to export yet', 'warn');
      return;
    }
    if (kind === 'json') {
      dl(
        'fomo-responses.json',
        JSON.stringify(
          rsx.map((r) => ({
            form: (state.db.forms.find((f) => f.id === r.formId) || {}).name,
            submittedAt: new Date(r.ts).toISOString(),
            source: r.source,
            answers: r.data
          })),
          null,
          2
        ),
        'application/json'
      );
      app.toast('JSON downloaded');
    } else {
      const rows = [['Form', 'Submitted at', 'Source', 'Field', 'Answer']];
      rsx.forEach((r) => {
        const f = state.db.forms.find((x) => x.id === r.formId);
        f.fields
          .filter((x) => !['section', 'divider'].includes(x.type))
          .forEach((x) => rows.push([f.name, new Date(r.ts).toISOString(), r.source, x.label, flatVal(x, r.data[x.id])]));
      });
      dl(
        'fomo-responses.csv',
        rows.map((row) => row.map((v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"').join(',')).join('\n'),
        'text/csv'
      );
      app.toast('CSV downloaded');
    }
  };

  return (
    <>
      <div
        className="row"
        style={{ justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 10 }}
      >
        <div>
          <div className="eyebrow">
            Inbox · {rs.length} response{rs.length === 1 ? '' : 's'}
          </div>
          <h1 className="disph">Responses</h1>
        </div>
        <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
          {forms.length ? (
            <select
              className="inp inp-sm"
              id="respSel"
              value={state.respForm}
              onChange={(e) => app.setRespForm(e.target.value)}
            >
              <option value="all">All forms</option>
              {forms.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          ) : null}
          <button className="btn btn-ghost" onClick={() => exportData('csv')}>
            <Icon name="dl" /> CSV
          </button>
          <button className="btn btn-ghost" onClick={() => exportData('json')}>
            <Icon name="dl" /> JSON
          </button>
          {rs.length ? (
            <button
              className="ibtn danger"
              title="Clear shown responses"
              onClick={() =>
                app.confirmBox(
                  'Clear responses',
                  'All responses currently shown will be permanently deleted.',
                  'Clear',
                  () => app.clearResponses()
                )
              }
            >
              <Icon name="trash" size={15} />
            </button>
          ) : null}
        </div>
      </div>

      {rs.length ? (
        <div className="card" style={{ marginTop: 16, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table className="tbl resp-table" style={{ minWidth: 700 }}>
              <thead>
                <tr>
                  <th className="col-date">Submitted</th>
                  {forms.length > 1 ? <th className="col-form">Form</th> : null}
                  <th className="col-source">Source</th>
                  <th>Answers</th>
                  <th className="col-detail" style={{ textAlign: 'right' }}>Detail</th>
                </tr>
              </thead>
              <tbody>
                {rs.map((r) => {
                  const f = state.db.forms.find((x) => x.id === r.formId);
                  return (
                    <tr key={r.id} style={{ cursor: 'pointer' }} onClick={() => app.openDrawer(r.id)}>
                      <td className="mono col-date" style={{ fontSize: 12 }}>
                        {fmtD(r.ts)}
                      </td>
                      {forms.length > 1 ? <td className="col-form" style={{ fontWeight: 600, fontSize: 13 }}>{f ? f.name : ''}</td> : null}
                      <td className="col-source">
                        {r.source === 'qr' ? (
                          <span className="chip mono" style={{ color: 'var(--acc)', borderColor: 'var(--acc)' }}>
                            QR
                          </span>
                        ) : (
                          <span className="chip mono">LINK</span>
                        )}
                      </td>
                      <td className="col-answers" style={{ fontSize: 13, color: 'var(--mut)', maxWidth: 320 }}>{snippet(r, f)}</td>
                      <td className="col-detail" style={{ textAlign: 'right' }}>
                        <span className="btn btn-ghost sm">
                          View <Icon name="chev" size={13} />
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="empty" style={{ marginTop: 18 }}>
          <div style={{ fontSize: 44 }}>
            <Icon name="inbox" size={44} />
          </div>
          <div className="em">Inbox zero</div>
          <p>Share a form link or QR — responses land here in real time.</p>
        </div>
      )}
    </>
  );
}
