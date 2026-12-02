import { useRef, useState } from 'react';
import { API } from '../../lib/api.js';
import { Icon, StarIcon } from '../../lib/icons.jsx';
import { kb } from '../../lib/helpers.js';
import SignaturePad from './SignaturePad.jsx';
import PasswordInput from '../common/PasswordInput.jsx';

function phFor(t) {
  return { email: 'name@example.com', phone: '+1 555 010 2304', url: 'https://', search: 'Search…', number: '0' }[t] || '';
}

export default function FillField({ fd, value, onChange, error, shake, formId }) {
  const fileRef = useRef(null);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const req = fd.required && !['section', 'divider'].includes(fd.type);
  const label = (t) => (
    <label className="lbl">
      {t}
      {req ? <span className="req"> *</span> : null}
    </label>
  );
  const hint = fd.hint ? <div className="hint">{fd.hint}</div> : null;

  if (fd.type === 'section')
    return (
      <div className="ff" data-fid={fd.id}>
        <div className={'ff-sec sec-' + (fd.sectionStyle || 'plain')}>{fd.label}</div>
      </div>
    );
  if (fd.type === 'divider') return <hr className="ff-div" />;

  let ctrl = null;
  switch (fd.type) {
    case 'longtext':
      ctrl = (
        <textarea
          className="inp"
          name={fd.id}
          rows="3"
          placeholder={fd.ph || 'Type here…'}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      );
      break;
    case 'select':
      ctrl = (
        <select className="inp" name={fd.id} value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
          <option value="">Choose…</option>
          {(fd.options || []).map((o, i) => (
            <option key={i} value={o}>
              {o}
            </option>
          ))}
        </select>
      );
      break;
    case 'multiselect':
    case 'checkbox':
      ctrl = (fd.options || []).map((o, i) => (
        <label className="opt" key={i}>
          <input
            type="checkbox"
            name={fd.id}
            value={o}
            checked={Array.isArray(value) && value.includes(o)}
            onChange={(e) => {
              const arr = Array.isArray(value) ? [...value] : [];
              if (e.target.checked) arr.push(o);
              else {
                const idx = arr.indexOf(o);
                if (idx >= 0) arr.splice(idx, 1);
              }
              onChange(arr);
            }}
          />
          {o}
        </label>
      ));
      break;
    case 'radio':
      ctrl = (fd.options || []).map((o, i) => (
        <label className="opt" key={i}>
          <input
            type="radio"
            name={fd.id}
            value={o}
            checked={value === o}
            onChange={() => onChange(o)}
          />
          {o}
        </label>
      ));
      break;
    case 'toggle':
      ctrl = (
        <>
          <div className="row" style={{ gap: 12, alignItems: 'center' }}>
            <div
              className={'sw' + (value === 'true' ? ' on' : '')}
              onClick={() => onChange(value === 'true' ? 'false' : 'true')}
            />
            <span className="mono" style={{ fontSize: 11, color: 'var(--mut)' }}>
              {value === 'true' ? 'On' : 'Off'}
            </span>
          </div>
          <input type="hidden" name={fd.id} value={value ?? 'false'} readOnly />
        </>
      );
      break;
    case 'rating':
      ctrl = (
        <>
          <div className="stars">
            {Array.from({ length: fd.max || 5 }, (_, i) => (
              <button
                type="button"
                className={'starbtn' + (Number(value) >= i + 1 ? ' lit' : '')}
                data-i={i + 1}
                key={i}
                onClick={() => onChange(String(i + 1))}
              >
                <StarIcon />
              </button>
            ))}
          </div>
          <input type="hidden" name={fd.id} value={value ?? ''} readOnly />
        </>
      );
      break;
    case 'slider':
      ctrl = (
        <>
          <div
            className="row"
            style={{
              justifyContent: 'space-between',
              font: "500 11px 'JetBrains Mono'",
              color: 'var(--mut)'
            }}
          >
            <span>0</span>
            <span>10</span>
          </div>
          <input
            type="range"
            className="rng"
            min="0"
            max="10"
            value={value ?? '5'}
            name={fd.id}
            onChange={(e) => onChange(e.target.value)}
          />
          <span className="mono" style={{ fontSize: 12, color: 'var(--mut)' }}>
            value → <b style={{ color: 'var(--acc)' }}>{value ?? '5'}</b>
          </span>
        </>
      );
      break;
    case 'signature':
      ctrl = <SignaturePad fd={fd} value={value ?? ''} onChange={onChange} />;
      break;
        case 'file': {
      ctrl = (
        <>
          <label
            className="filelab"
            id={'fl-' + fd.id}
            onClick={(e) => {
              e.preventDefault();
              if (!uploadBusy) fileRef.current?.click();
            }}
          >
            <Icon name="upl" />{' '}
            {uploadBusy
              ? 'Uploading…'
              : value ? (
                <>
                  {value.name}{' '}
                  <span className="mono" style={{ fontSize: 11, color: 'var(--mut)' }}>
                    ({kb(value.size)})
                  </span>
                </>
              ) : (
                'Choose a file…'
              )}
          </label>
          <input
            ref={fileRef}
            type="file"
            name={fd.id}
            hidden
            disabled={uploadBusy}
            onChange={async (e) => {
              const file = e.target.files[0];
              e.target.value = '';
              if (!file) return;
              setUploadBusy(true);
              setUploadError('');
              try {
                const { upload } = await API.upload(file, formId);
                onChange(upload);
              } catch (err) {
                onChange('');
                setUploadError(err.message || 'Upload failed. Please try again.');
              } finally {
                setUploadBusy(false);
              }
            }}
          />
          {value && value.url ? (
            <a className="chip" href={value.url} target="_blank" rel="noreferrer" style={{ marginTop: 8 }}>
              {value.resourceType === 'image' ? 'View image' : 'Open file'}
            </a>
          ) : null}
          {uploadError ? <div className="ferr">{uploadError}</div> : null}
        </>
      );
      break;
    }
    case 'address':
      ctrl = (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <input
            className="inp"
            data-a="street"
            placeholder="Street address"
            style={{ gridColumn: '1/3' }}
            value={(value && value.street) || ''}
            onChange={(e) => onChange({ ...(value || {}), street: e.target.value })}
          />
          <input
            className="inp"
            data-a="city"
            placeholder="City"
            value={(value && value.city) || ''}
            onChange={(e) => onChange({ ...(value || {}), city: e.target.value })}
          />
          <input
            className="inp"
            data-a="zip"
            placeholder="ZIP"
            value={(value && value.zip) || ''}
            onChange={(e) => onChange({ ...(value || {}), zip: e.target.value })}
          />
          <input
            className="inp"
            data-a="country"
            placeholder="Country"
            style={{ gridColumn: '1/3' }}
            value={(value && value.country) || ''}
            onChange={(e) => onChange({ ...(value || {}), country: e.target.value })}
          />
        </div>
      );
      break;
    case 'color':
      ctrl = (
        <div className="row" style={{ gap: 12, alignItems: 'center' }}>
          <input
            type="color"
            className="inpcolor"
            name={fd.id}
            value={value || '#FF4E1F'}
            onChange={(e) => onChange(e.target.value)}
          />
          <span className="mono" style={{ fontSize: 12 }}>
            {value || '#FF4E1F'}
          </span>
        </div>
      );
      break;
    case 'password':
      ctrl = (
        <PasswordInput
          name={fd.id}
          placeholder={fd.ph || '••••••••'}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      );
      break;
    default: {
      const isNum = fd.type === 'number' || fd.type === 'currency';
      const input = (
        <input
          className="inp"
          name={fd.id}
          type={isNum ? 'number' : fd.type}
          min={fd.min != null ? fd.min : undefined}
          placeholder={fd.ph || phFor(fd.type)}
          step={isNum ? 'any' : undefined}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      );
      ctrl =
        fd.type === 'currency' ? (
          <div className="curbox">
            <span className="curp">{fd.prefix || 'Rs '}</span>
            {input}
          </div>
        ) : (
          input
        );
      break;
    }
  }

  return (
    <div className={'ff' + (error ? ' bad' : '') + (shake ? ' shake' : '')} data-fid={fd.id}>
      {label(fd.label)}
      {hint}
      {ctrl}
      <div className="ferr">{error || ''}</div>
    </div>
  );
}
