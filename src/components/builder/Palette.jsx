import { Fragment } from 'react';
import { useApp } from '../../store/store.js';
import { FT, CATS, CATN } from '../../lib/plans.js';
import { Icon } from '../../lib/icons.jsx';

export default function Palette({ readOnly }) {
  const app = useApp();

  return (
    <div className="pal">
      <div className="pal-h">
        Fields <span style={{ color: 'var(--mut)' }}>24 TYPES</span>
      </div>
      <div className="pal-b">
        {CATS.map((c) => (
          <Fragment key={c}>
            <div className="pgrp">{CATN[c]}</div>
            {Object.entries(FT)
              .filter(([, v]) => v.cat === c)
              .map(([k, v]) => (
                <div
                  className="pitem"
                  key={k}
                  draggable={!readOnly}
                  onClick={() => {
                    if (!readOnly) app.addField(k);
                  }}
                  onDragStart={(e) => {
                    if (!readOnly) e.dataTransfer.setData('fw', JSON.stringify({ from: 'pal', type: k }));
                  }}
                >
                  <span className="ic">
                    <Icon name={v.ic} size={15} />
                  </span>
                  <span>{v.n}</span>
                  <span className="pl">
                    <Icon name="plus" size={14} />
                  </span>
                </div>
              ))}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
