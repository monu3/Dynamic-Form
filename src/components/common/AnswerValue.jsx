import { Icon } from '../../lib/icons.jsx';
import { kb } from '../../lib/helpers.js';

export default function AnswerValue({ fd, v }) {
  if (v === '' || v == null || (Array.isArray(v) && !v.length)) return <span style={{ color: 'var(--line)' }}>—</span>;
  if (Array.isArray(v)) return <>{v.join(', ')}</>;
  if (fd.type === 'toggle') return <>{v === 'true' ? 'Yes' : 'No'}</>;
  if (fd.type === 'signature')
    return (
      <img
        src={v}
        style={{ border: '1px solid var(--line)', borderRadius: 6, padding: 6, maxHeight: 90, background: '#fff' }}
        alt="signature"
      />
    );
  if (fd.type === 'file' && typeof v === 'object')
    return (
      <span className="row" style={{ gap: 8, alignItems: 'center' }}>
        {v.resourceType === 'image' && v.url ? (
          <img src={v.url} alt="" style={{ width: 34, height: 34, objectFit: 'cover', borderRadius: 5, border: '1px solid var(--line)' }} />
        ) : (
          <Icon name="upl" size={12} />
        )}
        {v.url ? (
          <a className="chip" href={v.url} target="_blank" rel="noreferrer">{v.name}</a>
        ) : (
          <span className="chip">{v.name}</span>
        )}
        <span className="mono" style={{ fontSize: 11, color: 'var(--mut)' }}>{kb(v.size)}</span>
      </span>
    );
  if (fd.type === 'address') return <>{[v.street, v.city, v.zip, v.country].filter(Boolean).join(', ')}</>;
  if (fd.type === 'slider')
    return (
      <>
        <b>{v}</b> / 10
      </>
    );
  if (fd.type === 'rating') return <>{'★'.repeat(Number(v) || 0)}</>;
  if (fd.type === 'color')
    return (
      <span className="row" style={{ gap: 8, alignItems: 'center' }}>
        <i
          style={{
            width: 16,
            height: 16,
            borderRadius: 4,
            background: v,
            border: '1px solid var(--ink)',
            display: 'inline-block'
          }}
        />
        <span className="mono" style={{ fontSize: 12 }}>
          {v}
        </span>
      </span>
    );
  return <>{String(v)}</>;
}
