import { Icon } from '../../lib/icons.jsx';

export default function FieldPreview({ fd }) {
  const t = fd.type;
  const o = fd.options || [];
  const line = (txt) => (
    <div className="mini-line" style={{ maxWidth: Math.max(120, txt.length * 7 + 40) }}>
      {txt}
    </div>
  );

  switch (t) {
    case 'longtext':
      return <div className="mini-block" />;
    case 'number':
      return line((fd.min != null ? fd.min + ' – ' : '') + '0');
    case 'currency':
      return line((fd.prefix || 'Rs ') + '0.00');
    case 'date':
      return line('mm/dd/yyyy');
    case 'time':
      return line('hh:mm AM');
    case 'email':
      return line(fd.ph || 'name@company.com');
    case 'url':
      return line('https://');
    case 'search':
      return line(fd.ph || 'Search…');
    case 'phone':
      return line('+1 …');
    case 'password':
      return line('••••••••');
    case 'text':
      return line(fd.ph || '…');
    case 'select':
      return (
        <div className="mini-line">
          {o[0] || 'Choose…'} <Icon name="down" size={13} />
        </div>
      );
    case 'multiselect':
    case 'checkbox':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5, maxWidth: 260 }}>
          {o.map((x, i) => (
            <div className="mini-row" key={i}>
              <i className="mc" />
              {x}
            </div>
          ))}
        </div>
      );
    case 'radio':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5, maxWidth: 260 }}>
          {o.map((x, i) => (
            <div className="mini-row" key={i}>
              <i className="mc mr" />
              {x}
            </div>
          ))}
        </div>
      );
    case 'toggle':
      return (
        <div className="mini-switch">
          <i />
        </div>
      );
    case 'rating':
      return <div className="mini-star">{'★'.repeat(fd.max || 5)}</div>;
    case 'slider':
      return (
        <div className="mini-slider">
          <i />
        </div>
      );
    case 'signature':
      return (
        <div className="mini-dash">
          <Icon name="pen" size={13} /> draw here
        </div>
      );
    case 'file':
      return (
        <div className="mini-dash">
          <Icon name="upl" size={13} /> drop or browse
        </div>
      );
    case 'address':
      return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, maxWidth: 300 }}>
          <div className="mini-line" style={{ maxWidth: 'none' }}>
            Street
          </div>
          <div className="mini-line" style={{ maxWidth: 'none' }}>
            City
          </div>
          <div className="mini-line" style={{ maxWidth: 'none' }}>
            ZIP
          </div>
          <div className="mini-line" style={{ maxWidth: 'none' }}>
            Country
          </div>
        </div>
      );
    case 'color':
      return <div className="mini-color" />;
    case 'section':
      return <div className="mini-sec">{fd.label}</div>;
    case 'divider':
      return <div className="mini-rule" />;
    default:
      return null;
  }
}
