import { Icon } from '../../lib/icons.jsx';

export default function FilePreviewModal({ props, close }) {
  const { url, name, format, resourceType } = props || {};
  const isPdf = format === 'pdf' || /\.pdf($|\?)/i.test(name || '') || /\/raw\/upload\/.*\.pdf/i.test(url || '');
  const isImage = !isPdf && (resourceType === 'image' || /\.(png|jpe?g|gif|webp|avif|svg)($|\?)/i.test(name || ''));

  return (
    <>
      <div className="m-h">
        <div style={{ minWidth: 0 }}>
          <div className="eyebrow">Submitted file</div>
          <h3 className="disp" style={{ fontSize: 17, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {name || 'Attachment'}
          </h3>
        </div>
        <button className="ibtn" onClick={close}>
          <Icon name="x" />
        </button>
      </div>
      <div className="m-b" style={{ padding: 0 }}>
        {isImage ? (
          <div style={{ background: '#111', display: 'grid', placeItems: 'center', minHeight: 260 }}>
            <img src={url} alt={name || 'Submitted image'} style={{ maxWidth: '100%', maxHeight: '68vh', objectFit: 'contain' }} />
          </div>
        ) : isPdf ? (
          <iframe title={name || 'PDF preview'} src={url + '#toolbar=1'} style={{ width: '100%', height: '68vh', border: 0, background: '#fff' }} />
        ) : (
          <div style={{ padding: '54px 24px', textAlign: 'center' }}>
            <Icon name="doc" size={42} />
            <p className="hint" style={{ marginTop: 12 }}>
              This file type cannot be previewed in the browser. Open or download it to view the document.
            </p>
          </div>
        )}
      </div>
      <div className="m-f">
        <button className="btn btn-ghost" onClick={close}>
          Close
        </button>
        <a className="btn" href={url} target="_blank" rel="noreferrer">
          <Icon name="eye" size={14} /> Open in new tab
        </a>
        <a className="btn btn-dark" href={url} download={name || true} style={{ marginLeft: 'auto' }}>
          <Icon name="dl" size={14} /> Download
        </a>
      </div>
    </>
  );
}
