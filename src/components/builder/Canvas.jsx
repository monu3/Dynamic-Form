import { useRef, useState } from 'react';
import { useApp } from '../../store/store.js';
import { FT } from '../../lib/plans.js';
import { Icon } from '../../lib/icons.jsx';
import FieldPreview from './FieldPreview.jsx';
import FormHeader from '../common/FormHeader.jsx';
import { themeClass } from '../../lib/presets.js';

export default function Canvas({ form, readOnly }) {
  const app = useApp();
  const owner = app.state.db.users.find((u) => u.id === form.ownerId) || app.state.user;
  const theme = form.theme || {};
  const cvRef = useRef(null);
  const [dz, setDz] = useState(false);
  const [dropIndex, setDropIndex] = useState(null);

  const indexAt = (clientY) => {
    const cv = cvRef.current;
    if (!cv) return form.fields.length;
    const cards = [...cv.querySelectorAll('.ccard')];
    let idx = form.fields.length;
    cards.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      if (clientY < r.top + r.height / 2) idx = Math.min(idx, i);
    });
    return idx;
  };

  const onDragOver = (e) => {
    e.preventDefault();
    setDz(true);
    setDropIndex(indexAt(e.clientY));
  };

  const onDragLeave = (e) => {
    const cv = cvRef.current;
    if (cv && !cv.contains(e.relatedTarget)) {
      setDz(false);
      setDropIndex(null);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDz(false);
    setDropIndex(null);
    const d = JSON.parse(e.dataTransfer.getData('fw') || 'null');
    if (!d) return;
    const idx = indexAt(e.clientY);
    if (d.from === 'pal') app.insertField(d.type, idx);
    else app.moveField(d.fid, idx);
  };

  const line = <div className="drop-line" id="dropLine" key="drop-line" />;
  const nodes = [];
  form.fields.forEach((fd, i) => {
    if (dz && dropIndex === i) nodes.push(line);
    nodes.push(
      <div
        className={'ccard ' + (app.state.sel === fd.id ? 'sel ' : '') + (fd.width === 'half' ? 'half' : '')}
        key={fd.id}
        draggable={!readOnly}
        onDragStart={(e) => {
          if (readOnly) return;
          e.dataTransfer.setData('fw', JSON.stringify({ from: 'cv', fid: fd.id }));
          e.currentTarget.style.opacity = 0.4;
        }}
        onDragEnd={(e) => {
          e.currentTarget.style.opacity = 1;
        }}
        onClick={(e) => {
          if (e.target.closest('[data-cup],[data-cdn],[data-cdel]')) return;
          app.selectField(fd.id);
        }}
      >
        <span className="grip" title="Drag to reorder">
          <Icon name="grip" size={16} />
        </span>
        <div className="ft">
          <div className="row" style={{ justifyContent: 'space-between', gap: 8 }}>
            <span className="fl">
              {fd.label}
              {fd.required ? <span className="req"> *</span> : null}
            </span>
            <span className="row" style={{ gap: 5 }}>
              <span className="pill">{FT[fd.type].n}</span>
              <button
                className="ibtn sm"
                data-cup
                title="Move up"
                onClick={(e) => {
                  e.stopPropagation();
                  if (!readOnly) app.moveFieldStep(-1, fd.id);
                }}
              >
                <Icon name="up" size={13} />
              </button>
              <button
                className="ibtn sm"
                data-cdn
                title="Move down"
                onClick={(e) => {
                  e.stopPropagation();
                  if (!readOnly) app.moveFieldStep(1, fd.id);
                }}
              >
                <Icon name="down" size={13} />
              </button>
              <button
                className="ibtn sm danger"
                data-cdel
                title="Delete field"
                onClick={(e) => {
                  e.stopPropagation();
                  app.deleteField(fd.id);
                }}
              >
                <Icon name="trash" size={13} />
              </button>
            </span>
          </div>
          <FieldPreview fd={fd} />
        </div>
      </div>
    );
  });
  if (!dz || dropIndex === form.fields.length) nodes.push(line);

  return (
    <div
      className={'canvas ' + themeClass(theme) + (dz ? ' dz' : '')}
      id="canvas"
      ref={cvRef}
      style={{ borderTop: '6px solid ' + form.accent, '--acc': form.accent }}
      onDragOver={readOnly ? undefined : onDragOver}
      onDragLeave={readOnly ? undefined : onDragLeave}
      onDrop={readOnly ? undefined : onDrop}
      onClick={(e) => {
        if (e.target === e.currentTarget || e.target.id === 'dropLine') app.clearSelection();
      }}
    >
      <FormHeader
        form={form}
        owner={owner}
        editable
        flush
        onHeaderClick={() => {
          app.clearSelection();
          setTimeout(() => {
            const el = document.querySelector('input[placeholder="Click to Edit Header"]');
            if (el) { el.focus(); el.select(); }
          }, 0);
        }}
      />
      {form.fields.length ? (
        nodes
      ) : (
        <>
          <div className="empty" style={{ marginTop: 40 }}>
            <div style={{ fontSize: 40 }}>
              <Icon name="plus" size={40} />
            </div>
            <div className="em">Blank canvas</div>
            <p>Drag a field in from the left — or click one to drop it here.</p>
          </div>
          {line}
        </>
      )}
    </div>
  );
}
