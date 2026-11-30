import { useEffect, useState } from 'react';
import { useApp } from '../../store/store.js';
import { PLANS } from '../../lib/plans.js';
import { Icon } from '../../lib/icons.jsx';
import { confetti } from '../../lib/confetti.js';
import { API } from '../../lib/api.js';
import FillField from './FillField.jsx';

function defaultValue(fd) {
  switch (fd.type) {
    case 'toggle':
      return 'false';
    case 'slider':
      return '5';
    case 'color':
      return '#FF4E1F';
    case 'multiselect':
    case 'checkbox':
      return [];
    case 'address':
      return { street: '', city: '', zip: '', country: '' };
    default:
      return '';
  }
}

function initAnswers(f) {
  const a = {};
  f.fields.forEach((fd) => {
    a[fd.id] = defaultValue(fd);
  });
  return a;
}

function readVal(fd, val) {
  switch (fd.type) {
    case 'checkbox':
    case 'multiselect':
      return Array.isArray(val) ? val : [];
    case 'toggle':
      return val === 'true' ? 'true' : 'false';
    case 'rating':
      return val == null ? '' : String(val);
    case 'slider':
      return val == null ? '5' : String(val);
    case 'signature':
      return val || '';
    case 'file':
      return val && typeof val === 'object' ? { name: val.name, size: val.size } : '';
    case 'address': {
      const o = {
        street: (val && val.street ? val.street : '').trim(),
        city: (val && val.city ? val.city : '').trim(),
        zip: (val && val.zip ? val.zip : '').trim(),
        country: (val && val.country ? val.country : '').trim()
      };
      return o.street || o.city || o.zip || o.country ? o : '';
    }
    default:
      return val == null ? '' : String(val).trim();
  }
}

function typeCheck(fd, v) {
  if (fd.type === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter a valid email address.';
  if (fd.type === 'phone') return (v.match(/\d/g) || []).length >= 7 ? '' : 'Enter a valid phone number.';
  if (fd.type === 'number' || fd.type === 'currency') {
    const n = Number(v);
    if (isNaN(n)) return 'Numbers only.';
    if (fd.min != null && n < Number(fd.min)) return 'Minimum is ' + fd.min + '.';
    return '';
  }
  if (fd.type === 'url') return /^(https?:\/\/)?\S+\.\S+/.test(v) ? '' : 'Enter a valid URL.';
  return '';
}

export default function Fill() {
  const app = useApp();
  const { state } = app;
  const f = state.db.forms.find((x) => x.id === state.fillForm);
  const [answers, setAnswers] = useState(() => (f ? initAnswers(f) : {}));
  const [errors, setErrors] = useState({});
  const [shakeId, setShakeId] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [width, setWidth] = useState(4);

  const fid = f && f.id;

  useEffect(() => {
    if (f) {
      setAnswers(initAnswers(f));
      setErrors({});
      setSubmitted(false);
      setBusy(false);
      setShakeId(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fid]);

  useEffect(() => {
    const onScroll = () => {
      const d = document.documentElement;
      const p = d.scrollTop / (d.scrollHeight - d.clientHeight || 1);
      setWidth(Math.max(4, p * 100));
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => removeEventListener('scroll', onScroll);
  }, []);

  if (!f) return null;

  const owner = state.db.users.find((u) => u.id === f.ownerId) || {};
  const theme = f.theme || {};
  const overlay = Math.max(0, Math.min(80, theme.overlay ?? 35)) / 100;
  const fillStyle = theme.background
    ? {
        backgroundImage: `linear-gradient(rgba(10,8,6,${overlay}), rgba(10,8,6,${overlay})), url("${theme.background}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      }
    : undefined;
  const cardStyle =
    theme.layout === 'wide' ? { maxWidth: 920 } : theme.layout === 'boxed' ? { maxWidth: 760 } : undefined;
  const notLive = !f.published && !state.fillPreview;
  const p = PLANS[owner.plan || 'starter'];
  const overCap = f.published && app.curMonthCount(f.ownerId) >= p.resp;
  const paused = f.published && !f.collecting;
  const getVal = (fd) => (answers[fd.id] !== undefined ? answers[fd.id] : defaultValue(fd));

  const submit = async () => {
    let first = null;
    const data = {};
    const nextErrors = {};

    f.fields.forEach((fd) => {
      if (['section', 'divider'].includes(fd.type)) return;
      const v = readVal(fd, getVal(fd));
      let empty;
      if (fd.type === 'file') empty = !(v && typeof v === 'object' && (v.url || v.name));
      else if (fd.type === 'toggle') empty = v !== 'true';
      else if (Array.isArray(v)) empty = !v.length;
      else empty = v === '' || v == null;

      let err = '';
      if (fd.required && empty) err = 'This field is required.';
      else if (!empty) err = typeCheck(fd, v);

      if (v !== '' && v != null) data[fd.id] = v;
      if (err) {
        nextErrors[fd.id] = err;
        if (!first) first = fd.id;
      }
    });

    setErrors(nextErrors);
    if (first) {
      setShakeId(first);
      setTimeout(() => setShakeId(null), 500);
      requestAnimationFrame(() => {
        const el = document.querySelector('.ff[data-fid="' + first + '"]');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      return;
    }

    // Signatures are stored in Cloudinary; inline data URLs remain a fallback.
    for (const fd of f.fields) {
      const v = data[fd.id];
      if (fd.type === 'signature' && typeof v === 'string' && v.startsWith('data:image/png;base64,')) {
        try {
          const { upload } = await API.uploadDataUrl(v, 'signature.png', f.id);
          data[fd.id] = upload.url;
        } catch (e) {
          app.toast('Signature stored inline (upload unavailable)', 'err');
        }
      }
    }

    setBusy(true);
    try {
      await app.submitResponse(f.id, data, state.fillSrc);
      setSubmitted(true);
      confetti();
    } catch (e) {
      setBusy(false);
      app.toast(e.message || 'Could not submit your response', 'err');
    }
  };

  const back = () => app.leaveFill();

  return (
    <div className="fill" style={fillStyle}>
      <div className="fill-top">
        <button className="btn btn-ghost sm" onClick={back}>
          <Icon name="back" size={15} /> {state.user ? state.user.name.split(' ')[0] + '’s dashboard' : 'Formwright'}
        </button>
        <span className="chip mono">
          <Icon name="lock" size={12} /> SECURE FORM
        </span>
      </div>
      <div className="pbar">
        <i style={{ width: width + '%' }} />
      </div>

      {notLive ? (
        <div className="fcard" style={{ textAlign: 'center', padding: '56px 30px' }}>
          <div className="stamp">NOT LIVE YET</div>
          <p className="hint" style={{ marginTop: 18 }}>
            This form hasn’t been published by its owner.
          </p>
        </div>
      ) : (
        <>
          <div className="fcard" id="fcard" style={cardStyle}>
            {submitted ? (
              <div style={{ textAlign: 'center', padding: '30px 10px 10px' }}>
                <div className="stamp stampd">RECEIVED ✓</div>
                <h2 className="ftitle" style={{ marginTop: 24 }}>
                  Response sent.
                </h2>
                <p className="fdesc" style={{ margin: '10px auto 0', maxWidth: '38ch' }}>
                  {f.submitNote || 'Thanks — your response has been recorded and delivered to the owner’s dashboard.'}
                </p>
                <div
                  className="row"
                  style={{ justifyContent: 'center', gap: 10, marginTop: 26, flexWrap: 'wrap' }}
                >
                  <button
                    className="btn"
                    onClick={() => {
                      setAnswers(initAnswers(f));
                      setErrors({});
                      setSubmitted(false);
                      setBusy(false);
                      setShakeId(null);
                    }}
                  >
                    <Icon name="plus" /> Submit another
                  </button>
                  <button className="btn btn-dark" onClick={back}>
                    {state.user ? 'Back to dashboard' : 'Done'}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="fhead">
                  <div>
                    <div className="eyebrow">{owner.name || 'External form'} · FORMWRIGHT.IO</div>
                    <h2 className="ftitle">{f.name}</h2>
                  </div>
                  {f.published ? (
                    <span className="bdg bdg-live">Collecting</span>
                  ) : (
                    <span className="bdg bdg-draft">Preview</span>
                  )}
                </div>
                {f.desc ? <p className="fdesc">{f.desc}</p> : <div style={{ marginBottom: 14 }} />}
                <form id="fform" noValidate onSubmit={(e) => e.preventDefault()}>
                  {f.fields.map((fd) => (
                    <FillField
                      key={fd.id}
                      fd={fd}
                      value={getVal(fd)}
                      onChange={(v) => setAnswers((a) => ({ ...a, [fd.id]: v }))}
                      error={errors[fd.id]}
                      shake={shakeId === fd.id}
                      formId={f.id}
                    />
                  ))}
                </form>
                {paused || overCap ? null : (
                  <button
                    className="btn btn-dark"
                    id="fsubmit"
                    disabled={busy}
                    style={{ width: '100%', justifyContent: 'center', padding: 14, fontSize: 15 }}
                    onClick={submit}
                  >
                    <Icon name="check" /> Submit response
                  </button>
                )}
                {overCap ? (
                  <p className="hint" style={{ marginTop: 12, color: 'var(--danger)', fontWeight: 600 }}>
                    This form has reached its plan response limit.
                  </p>
                ) : null}
                {paused ? (
                  <div className="row" style={{ marginTop: 12, gap: 10 }}>
                    <span className="bdg bdg-warn">PAUSED</span>
                    <span className="hint">The owner turned off collection — try again later.</span>
                  </div>
                ) : null}
              </>
            )}
          </div>
          <p
            className="mono"
            style={{ marginTop: 16, fontSize: 10, color: 'var(--mut)', letterSpacing: '.16em' }}
          >
            POWERED BY FORMWRIGHT
          </p>
        </>
      )}
    </div>
  );
}
