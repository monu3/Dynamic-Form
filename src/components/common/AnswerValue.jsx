import { useApp } from '../../store/store.js';
import { Icon } from '../../lib/icons.jsx';
import { kb } from '../../lib/helpers.js';
import { cloudinaryPdfPage, isImageFile, isPdfFile } from '../../lib/files.js';

export default function AnswerValue({ fd, v }) {
  const app = useApp();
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
  if (fd.type === 'file' && typeof v === 'object') {
    const isPdf = isPdfFile(v);
    const isImage = isImageFile(v);
    const thumb = isPdf ? cloudinaryPdfPage(v.url, 1) : isImage ? v.url : '';
    const open = () => {
      if (!v.url) return;
      app.openModal('file', {
        url: v.url,
        name: v.name,
        format: v.format,
        resourceType: v.resourceType,
        pages: v.pages
      });
    };
    return (
      <div className="file-answer">
        <button type="button" className="file-thumb" onClick={open} disabled={!v.url}>
          {thumb ? (
            <img src={thumb} alt={v.name || 'Submitted file'} />
          ) : (
            <span className="file-icon">
              <Icon name={isPdf ? 'doc' : 'upl'} size={18} />
            </span>
          )}
        </button>
        <div style={{ minWidth: 0 }}>
          <button type="button" className="file-name" onClick={open} disabled={!v.url}>
            {v.name}
          </button>
          <div className="mono" style={{ fontSize: 10.5, color: 'var(--mut)' }}>
            {isPdf ? 'PDF' : isImage ? 'IMAGE' : 'DOCUMENT'} · {kb(v.size)}
            {!v.url ? ' · upload again for preview' : ''}
          </div>
        </div>
        {v.url ? (
          <button type="button" className="btn btn-ghost sm" onClick={open}>
            Preview
          </button>
        ) : null}
      </div>
    );
  }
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
