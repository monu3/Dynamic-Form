import { useState } from 'react';
import { useApp } from '../store/store.js';
import { PLANS, money } from '../lib/plans.js';
import { Icon, Logo } from '../lib/icons.jsx';

const TOOLS = [
  {
    id: 'builder',
    icon: 'doc',
    label: 'Form Builder',
    kicker: 'Design, publish and share in minutes.',
    title: 'Customer Feedback',
    desc: 'Tell us how we did. One minute, no account needed.',
    fields: ['How was your experience?', 'What should we improve first?', 'Anything else on your mind?']
  },
  {
    id: 'files',
    icon: 'upl',
    label: 'File Uploads',
    kicker: 'Collect images, PDFs and documents securely.',
    title: 'Job Application',
    desc: 'Send us your CV and portfolio. We review every application.',
    fields: ['Full name', 'Email address', 'Upload CV / Resume', 'Portfolio link']
  },
  {
    id: 'responses',
    icon: 'inbox',
    label: 'Responses',
    kicker: 'Every answer in one searchable inbox.',
    title: 'Feedback Inbox',
    desc: 'Responses arrive in real time with files attached.',
    fields: ['Rating — 5 stars', 'Design · Speed · Support', 'File upload · sample.pdf', 'Export CSV or JSON']
  },
  {
    id: 'templates',
    icon: 'grid',
    label: 'Templates',
    kicker: 'Start from a ready-made form, not a blank page.',
    title: 'Event RSVP',
    desc: 'Collect attendance, guests and meal preferences.',
    fields: ['Full name', 'Will you attend?', 'Number of guests', 'Meal preference']
  },
  {
    id: 'qr',
    icon: 'qr',
    label: 'QR Delivery',
    kicker: 'Print it, share it, scan it.',
    title: 'Workshop Registration',
    desc: 'Scan the QR code to reserve your seat.',
    fields: ['Full name', 'Email', 'Ticket type', 'Dietary needs']
  },
  {
    id: 'billing',
    icon: 'card',
    label: 'eSewa Billing',
    kicker: 'NPR plans with eSewa checkout.',
    title: 'Pro Workspace',
    desc: 'Upgrade when your forms start working harder.',
    fields: ['25 forms', '2,000 responses / month', 'Custom banner & layout', 'Rs 499 / month']
  }
];

const AUDIENCE = [
  {
    title: 'Teams & Organizations',
    copy: 'Replace scattered Google Forms, spreadsheets and email threads with one workspace your whole team can use.',
    icon: 'users',
    tone: 'green',
    big: true
  },
  {
    title: 'NGOs & Event Organizers',
    copy: 'Registration, RSVP, volunteer sign-ups and documents — collected in one place, ready to export.',
    icon: 'pin',
    tone: 'blue'
  },
  {
    title: 'Agencies & Freelancers',
    copy: 'Client intake, job applications and approvals under your own branded public URL.',
    icon: 'pen',
    tone: 'orange'
  }
];

const SHOWCASE = [
  { name: 'Event RSVP', accent: '#8fe6a9', tag: 'Registration' },
  { name: 'Job Application', accent: '#89a8ff', tag: 'Hiring' },
  { name: 'Customer Feedback', accent: '#ffb27d', tag: 'Survey' },
  { name: 'Workshop Sign-up', accent: '#c7a6ff', tag: 'Events' },
  { name: 'Booking / Order', accent: '#ffd36e', tag: 'Orders' }
];

export default function Landing() {
  const app = useApp();
  const [tool, setTool] = useState(TOOLS[0]);
  const start = () => app.openAuth('register');
  const signIn = () => app.openAuth('login');

  return (
    <div className="fl-root">
      <nav className="fl-nav">
        <button className="fl-brand" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <Logo />
          <span>FOMO</span>
        </button>
        <div className="fl-links">
          <a href="#product">Product</a>
          <a href="#people">Who it's for</a>
          <a href="#made">Examples</a>
          <a href="#pricing">Pricing</a>
          <button onClick={() => app.go('contact')}>Contact</button>
        </div>
        <div className="fl-nav-actions">
          <button className="fl-linkbtn" onClick={signIn}>Log in</button>
          <button className="fl-linkbtn fl-hide-sm" onClick={() => app.go('contact')}>Talk to us</button>
          <button className="fl-btn fl-btn-green" onClick={start}>Get started</button>
          <span className="fl-lang">EN</span>
        </div>
      </nav>

      <header className="fl-hero">
        <div className="fl-orb fl-orb-1"><Icon name="doc" size={34} /></div>
        <div className="fl-orb fl-orb-2"><Icon name="upl" size={32} /></div>
        <div className="fl-orb fl-orb-3"><Icon name="qr" size={30} /></div>
        <div className="fl-orb fl-orb-4"><Icon name="inbox" size={30} /></div>
        <div className="fl-orb fl-orb-5"><Icon name="card" size={30} /></div>

        <div className="fl-hero-inner">
          <span className="fl-badge"><i /> FREE STARTER PLAN</span>
          <h1>
            Your form and response
            <br />
            powerhouse.
          </h1>
          <p className="fl-hero-sub">
            Build forms, collect files and signatures, and turn every response into action —
            with the help of your own branded public URL.
          </p>
          <div className="fl-tool-pill">
            <b>{tool.label}</b>
            <span>{tool.kicker}</span>
          </div>
          <div className="fl-hero-ctas">
            <button className="fl-btn fl-btn-green fl-btn-lg" onClick={start}>Start free</button>
            <a className="fl-btn fl-btn-outline fl-btn-lg" href="#product">See how it works ↓</a>
          </div>
        </div>
      </header>

      <section id="product" className="fl-section">
        <div className="fl-section-head">
          <h2>Pick a tool. Watch it work.</h2>
          <p>Six tools, one job. Switch between them to see how a single form moves from blank page to signed response.</p>
        </div>
        <div className="fl-tabs">
          {TOOLS.map((t) => (
            <button
              key={t.id}
              className={'fl-tab' + (t.id === tool.id ? ' on' : '')}
              onClick={() => setTool(t)}
            >
              <span><Icon name={t.icon} size={16} /></span>
              {t.label}
            </button>
          ))}
        </div>
        <div className="fl-preview">
          <div className="fl-preview-top">
            <span className="fl-dots"><i /><i /><i /></span>
            <span className="fl-url mono">form.monusiddhique.com.np / your-org / {tool.id}</span>
            <span className="fl-live"><i /> LIVE</span>
          </div>
          <div className="fl-preview-body">
            <div className="fl-preview-side">
              <span className="fl-side-label">FIELDS</span>
              {['Short text', 'Email', 'Dropdown', 'File upload', 'Signature', 'Rating'].map((x, i) => (
                <div className={'fl-side-item' + (i === 2 ? ' on' : '')} key={x}>
                  <i />
                  {x}
                  <b>+</b>
                </div>
              ))}
            </div>
            <div className="fl-preview-form">
              <div className="fl-form-banner" style={{ background: `linear-gradient(135deg, ${['#8fe6a9', '#89a8ff', '#ffb27d', '#c7a6ff', '#ffd36e', '#ff9a8b'][TOOLS.indexOf(tool) % 6]}, #0b0f0d 90%)` }}>
                <span>FORM HEADER</span>
              </div>
              <div className="fl-form-body">
                <h3>{tool.title}</h3>
                <p>{tool.desc}</p>
                <div className="fl-form-fields">
                  {tool.fields.map((f, i) => (
                    <div className="fl-field" key={f}>
                      <span>{f}</span>
                      <i className={i === 2 ? 'select' : ''}>{i === 2 ? 'Choose…' : ''}</i>
                    </div>
                  ))}
                </div>
                <div className="fl-form-submit">Submit response <Icon name="chev" size={13} /></div>
              </div>
            </div>
          </div>
          <div className="fl-preview-foot">
            <span>Files, signatures and documents detected automatically.</span>
            <span>LEARN MORE →</span>
          </div>
        </div>
      </section>

      <section id="people" className="fl-section">
        <div className="fl-section-head">
          <h2>Built for people who collect responses, not just send links.</h2>
          <p>If your work involves registrations, applications, feedback or approvals, FOMO replaces four separate tools with one.</p>
        </div>
        <div className="fl-people">
          {AUDIENCE.map((a) => (
            <article className={'fl-person fl-tone-' + a.tone + (a.big ? ' fl-person-big' : '')} key={a.title}>
              <div className="fl-person-glow" />
              <Icon name={a.icon} size={a.big ? 46 : 34} />
              <div>
                <h3>{a.title}</h3>
                <p>{a.copy}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="made" className="fl-section">
        <div className="fl-section-head">
          <h2>Made with FOMO.</h2>
          <p>Real forms, applications and feedback loops — every layout below comes straight out of the product.</p>
        </div>
        <div className="fl-gallery">
          {SHOWCASE.map((s, i) => (
            <article className={'fl-shot' + (i < 2 ? ' fl-shot-lg' : '')} key={s.name}>
              <div className="fl-shot-card" style={{ '--shot': s.accent }}>
                <div className="fl-shot-banner" />
                <div className="fl-shot-body">
                  <span className="fl-shot-tag">{s.tag}</span>
                  <h3>{s.name}</h3>
                  <div className="fl-shot-line" />
                  <div className="fl-shot-line short" />
                  <div className="fl-shot-input" />
                  <div className="fl-shot-input short" />
                  <div className="fl-shot-btn">Submit</div>
                </div>
              </div>
              <span className="fl-shot-name">{s.name}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="fl-proof">
        <div className="fl-quote">
          <p>“We replaced three tools with one workspace. Registration, files and follow-up now live in the same place.”</p>
          <span>Operations lead · Kathmandu</span>
        </div>
        <div className="fl-metrics">
          <div><b>1 min</b><span>from blank form to live link</span></div>
          <div><b>24</b><span>field types, files and signatures</span></div>
        </div>
      </section>

      <section id="pricing" className="fl-final">
        <div className="fl-final-card">
          <h2>Start your first form today.</h2>
          <p>Build on the free starter plan. Upgrade when your forms start working harder, with NPR pricing and eSewa checkout.</p>
          <div className="fl-final-ctas">
            <button className="fl-btn fl-btn-green fl-btn-lg" onClick={start}>Start free</button>
            <button className="fl-btn fl-btn-outline fl-btn-lg" onClick={signIn}>Sign in</button>
          </div>
          <span className="fl-final-note">Free starter plan · No card needed · Your data stays yours</span>
        </div>
      </section>

      <section className="fl-pricing-strip" id="pricing-cards">
        {Object.entries(PLANS).map(([k, p]) => (
          <div className={'fl-price-card' + (k === 'pro' ? ' hot' : '')} key={k}>
            <span>{p.name}</span>
            <b>{money(p.price)}{p.price ? <small>/mo</small> : null}</b>
            <p>{p.blurb}</p>
            <em>{p.forms >= 999999 ? 'Unlimited' : p.forms} forms · {p.resp.toLocaleString('en-NP')} responses</em>
            <button className={'fl-btn ' + (k === 'pro' ? 'fl-btn-green' : 'fl-btn-outline')} onClick={start}>
              {p.price ? 'Choose plan' : 'Start free'}
            </button>
          </div>
        ))}
      </section>

      <footer id="contact" className="fl-footer">
        <div className="fl-footer-brand">
          <div className="fl-brand"><Logo /><span>FOMO</span></div>
          <p>From blank form to signed response.</p>
          <span className="fl-copy">© 2026 FOMO. All rights reserved.</span>
        </div>
        <div className="fl-footer-col">
          <b>Product</b>
          <a href="#product">Form builder</a>
          <a href="#product">Templates</a>
          <a href="#product">File uploads</a>
          <a href="#product">QR delivery</a>
        </div>
        <div className="fl-footer-col">
          <b>Company</b>
          <a href="#pricing">Pricing</a>
          <a href="#people">Who it's for</a>
          <a href="#made">Examples</a>
          <button onClick={() => app.go('contact')}>Contact</button>
        </div>
        <div className="fl-footer-col">
          <b>Get started</b>
          <button onClick={start}>Start free</button>
          <button onClick={signIn}>Sign in</button>
          <a href="mailto:support@fomo.app">support@fomo.app</a>
        </div>
      </footer>
    </div>
  );
}
