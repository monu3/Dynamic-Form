import { useApp } from '../store/store.js';
import { PLANS, money } from '../lib/plans.js';
import { TEMPLATES } from '../lib/templates.js';
import { Icon, Logo } from '../lib/icons.jsx';

const FEATURES = [
  ['bolt', 'Publish in minutes', 'Drag fields, pick a template, share the link. No code and no setup call.'],
  ['lock', 'Files and signatures', 'Uploads go to Cloudinary from the server, so credentials never reach the browser.'],
  ['qr', 'Link or QR delivery', 'Every form gets a clean /organization/form URL plus a QR code for print.'],
  ['pulse', 'Responses you can use', 'Live counts, per-field answers, CSV export and a searchable response drawer.'],
  ['pin', 'Built for Nepal', 'NPR pricing, eSewa checkout, Nepali phone fields and organization URLs.'],
  ['users', 'Roles that fit', 'Admins run their own workspace; the superuser control room handles accounts and audit.']
];

export default function Landing() {
  const app = useApp();
  const start = () => app.openAuth('register');
  const signIn = () => app.openAuth('login');

  return (
    <div className="landing">
      <nav className="land-nav">
        <button className="land-brand" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <Logo />
          <span>Formwright</span>
        </button>
        <div className="land-links">
          <a href="#features">Features</a>
          <a href="#templates">Templates</a>
          <a href="#pricing">Pricing</a>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <button className="btn btn-ghost" onClick={signIn}>Sign in</button>
          <button className="btn btn-dark" onClick={start}>Start free</button>
        </div>
      </nav>

      <header className="land-hero">
        <div className="land-hero-copy">
          <div className="eyebrow">FORM STUDIO FOR NEPAL</div>
          <h1 className="land-h1">
            Forms that look like
            <br />
            <em>your organization.</em>
          </h1>
          <p className="land-sub">
            Build registration forms, feedback surveys and job applications, then share them at
            <span className="mono"> /your-organization/form-name</span>. Paid plans start at Rs 499
            and checkout with eSewa.
          </p>
          <div className="row" style={{ gap: 10, marginTop: 24, flexWrap: 'wrap' }}>
            <button className="btn btn-dark" style={{ padding: '13px 20px', fontSize: 15 }} onClick={start}>
              Create your workspace <Icon name="chev" size={15} />
            </button>
            <button className="btn" style={{ padding: '13px 20px', fontSize: 15 }} onClick={signIn}>
              See a live demo
            </button>
          </div>
          <div className="land-trust">
            <span><Icon name="check" size={13} /> Free starter plan</span>
            <span><Icon name="check" size={13} /> eSewa payments</span>
            <span><Icon name="check" size={13} /> No card needed</span>
          </div>
        </div>

        <div className="land-hero-card">
          <div className="land-form-top">
            <span className="mono">/coastal-studio/event-rsvp</span>
            <span className="bdg bdg-live">Collecting</span>
          </div>
          <div className="land-form-body">
            <div className="eyebrow">COASTAL RUN · OCT 12</div>
            <h3 className="disph" style={{ fontSize: 26, margin: '5px 0 4px' }}>Event RSVP</h3>
            <p className="hint">Tell us if you can make it. One minute, no account needed.</p>
            <div className="land-mini-field">
              <span className="lbl">Full name</span>
              <div className="land-mini-input">Sita Sharma</div>
            </div>
            <div className="land-mini-field">
              <span className="lbl">Will you attend?</span>
              <div className="row" style={{ gap: 6 }}>
                <span className="land-pill on">Yes</span>
                <span className="land-pill">No</span>
                <span className="land-pill">Maybe</span>
              </div>
            </div>
            <div className="land-mini-field">
              <span className="lbl">Number of guests</span>
              <div className="land-mini-input">2</div>
            </div>
            <div className="land-mini-submit">Submit RSVP <Icon name="chev" size={13} /></div>
          </div>
          <div className="land-form-foot">
            <Icon name="lock" size={11} /> SECURE FORM · FORMWRIGHT
          </div>
        </div>
      </header>

      <section id="features" className="land-section">
        <div className="land-section-head">
          <div className="eyebrow">WHY FORMWRIGHT</div>
          <h2 className="land-h2">Everything a small team needs. Nothing it does not.</h2>
        </div>
        <div className="land-grid-3">
          {FEATURES.map(([icon, title, body]) => (
            <div className="land-feature" key={title}>
              <div className="land-icon"><Icon name={icon} size={19} /></div>
              <div style={{ fontWeight: 800, margin: '10px 0 5px' }}>{title}</div>
              <p className="hint" style={{ lineHeight: 1.55 }}>{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="templates" className="land-section land-soft">
        <div className="land-section-head">
          <div className="eyebrow">READY-MADE STARTERS</div>
          <h2 className="land-h2">Start from a template, not a blank page.</h2>
          <p className="hint" style={{ marginTop: 8 }}>Every template is editable and gets its own public URL.</p>
        </div>
        <div className="land-grid-3">
          {TEMPLATES.map((t) => (
            <div className="land-template" key={t.id}>
              <span className="mono" style={{ fontSize: 9.5, letterSpacing: '.12em', color: t.accent }}>
                {t.fields.length} FIELDS
              </span>
              <div style={{ fontWeight: 800, margin: '7px 0 4px' }}>{t.name}</div>
              <p className="hint" style={{ lineHeight: 1.5, minHeight: 38 }}>{t.desc}</p>
              <button className="btn btn-ghost sm" style={{ marginTop: 10 }} onClick={start}>
                Use this template <Icon name="chev" size={12} />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section id="pricing" className="land-section">
        <div className="land-section-head">
          <div className="eyebrow">NPR PRICING</div>
          <h2 className="land-h2">Simple plans. Pay with eSewa.</h2>
          <p className="hint" style={{ marginTop: 8 }}>Monthly, cancel by not renewing. Prices include the listed plan limits.</p>
        </div>
        <div className="land-grid-4">
          {Object.entries(PLANS).map(([key, p]) => (
            <div className={'land-price' + (key === 'pro' ? ' hot' : '')} key={key}>
              {key === 'pro' ? <span className="bdg bdg-live" style={{ fontSize: 9 }}>POPULAR</span> : null}
              <div className="mono" style={{ fontSize: 11, letterSpacing: '.1em', color: 'var(--mut)' }}>{p.name.toUpperCase()}</div>
              <div className="land-amount">{money(p.price)}<small>{p.price ? '/mo' : ''}</small></div>
              <div className="hint" style={{ minHeight: 34 }}>{p.blurb}</div>
              <div className="land-price-lines">
                <span>{p.forms >= 999999 ? 'Unlimited' : p.forms} forms</span>
                <span>{p.resp.toLocaleString('en-NP')} responses / mo</span>
                <span>{p.themes ? 'Custom backgrounds' : 'Basic fields'}</span>
                <span>{p.qr ? 'QR delivery' : 'Link delivery'}</span>
              </div>
              <button className={'btn ' + (key === 'pro' ? 'btn-dark' : 'btn-ghost')} style={{ width: '100%', justifyContent: 'center' }} onClick={start}>
                {p.price ? 'Choose ' + p.name : 'Start free'}
              </button>
            </div>
          ))}
        </div>
        <p className="hint" style={{ textAlign: 'center', marginTop: 16 }}>
          Paid plans renew for 30 days after each successful eSewa payment. No automatic card charge.
        </p>
      </section>

      <section className="land-cta">
        <div>
          <div className="eyebrow" style={{ color: 'rgba(255,255,255,.65)' }}>READY WHEN YOU ARE</div>
          <h2 className="land-h2" style={{ color: '#fff', margin: '4px 0 8px' }}>Your next form takes a minute.</h2>
          <p style={{ color: 'rgba(255,255,255,.72)', margin: 0 }}>Create a free workspace, pick a template, publish your link.</p>
        </div>
        <button className="btn" style={{ padding: '13px 20px', fontSize: 15 }} onClick={start}>
          Start free <Icon name="chev" size={15} />
        </button>
      </section>

      <footer className="land-footer">
        <div className="row" style={{ gap: 9 }}>
          <Logo />
          <b>Formwright</b>
        </div>
        <div className="hint">Made for teams in Nepal · support@formwright.app</div>
        <div className="row" style={{ gap: 14 }}>
          <button className="land-link" onClick={signIn}>Sign in</button>
          <button className="land-link" onClick={start}>Create account</button>
        </div>
      </footer>
    </div>
  );
}
