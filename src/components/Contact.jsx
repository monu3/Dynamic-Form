import { useState } from 'react';
import { useApp } from '../store/store.js';
import { API } from '../lib/api.js';
import { Icon, Logo } from '../lib/icons.jsx';

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M12 .8A11.2 11.2 0 0 0 .8 12a11.2 11.2 0 0 0 7.7 10.6c.6.1.8-.2.8-.5v-2c-3.1.7-3.8-1.3-3.8-1.3-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.8-1.6-2.5-.3-5.1-1.3-5.1-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.1 1.2a10.7 10.7 0 0 1 5.6 0C17.3 4.5 18.3 4.8 18.3 4.8c.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.6 5.4-5.1 5.7.4.4.8 1.1.8 2.2v3.3c0 .3.2.6.8.5A11.2 11.2 0 0 0 23.2 12 11.2 11.2 0 0 0 12 .8Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function Contact() {
  const app = useApp();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '', website: '' });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async () => {
    if (busy) return;
    if (!form.name.trim()) return app.toast('Your name is required', 'err');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return app.toast('Enter a valid email address', 'err');
    if (form.message.trim().length < 10) return app.toast('Please write a slightly longer message', 'err');
    setBusy(true);
    try {
      await API.sendContact({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
        website: form.website
      });
      setSent(true);
      setForm({ name: '', email: '', subject: '', message: '', website: '' });
      app.toast('Message sent — I will reply by email');
    } catch (e) {
      app.toast(e.message || 'Could not send your message', 'err');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fl-root ct-page">
      <nav className="fl-nav">
        <button className="fl-brand" onClick={() => app.go('landing')}>
          <Logo />
          <span>FOMO</span>
        </button>
        <div className="fl-links">
          <button onClick={() => app.go('landing')}>Home</button>
          <button onClick={() => app.go('contact')}>Contact</button>
        </div>
        <div className="fl-nav-actions">
          <button className="fl-linkbtn" onClick={() => app.openAuth('login')}>Log in</button>
          <button className="fl-btn fl-btn-green" onClick={() => app.openAuth('register')}>Get started</button>
        </div>
      </nav>

      <main className="ct-main">
        <section className="ct-info">
          <span className="fl-badge"><i /> CONTACT</span>
          <h1>Let’s talk.</h1>
          <p>
            Questions about a plan, a form you are building, or a custom workflow?
            Send a message and I’ll reply directly by email.
          </p>

          <div className="ct-direct">
            <a href="mailto:monu9800564411@gmail.com">
              <span><Icon name="mail" size={18} /></span>
              <div><b>Email</b><em>monu9800564411@gmail.com</em></div>
              <Icon name="chev" size={15} />
            </a>
            <a href="tel:+9779800564411">
              <span><Icon name="phone" size={18} /></span>
              <div><b>Phone</b><em>9800564411</em></div>
              <Icon name="chev" size={15} />
            </a>
          </div>

          <div className="ct-social">
            <a href="https://github.com/monu3" target="_blank" rel="noreferrer">
              <GitHubIcon />
              <div><b>GitHub</b><span>github.com/monu3</span></div>
            </a>
            <a href="https://www.instagram.com/monusiddhiki/" target="_blank" rel="noreferrer">
              <InstagramIcon />
              <div><b>Instagram</b><span>@monusiddhiki</span></div>
            </a>
            <a href="https://monusiddhique.com.np" target="_blank" rel="noreferrer">
              <span><Icon name="link" size={18} /></span>
              <div><b>Portfolio</b><span>monusiddhique.com.np</span></div>
            </a>
          </div>
        </section>

        <section className="ct-card">
          {sent ? (
            <div className="ct-success">
              <div className="stamp stampd">MESSAGE SENT</div>
              <h2>Thanks for reaching out.</h2>
              <p>Your message is in my inbox. I’ll reply to the email address you provided.</p>
              <button className="fl-btn fl-btn-green" onClick={() => setSent(false)}>Send another message</button>
            </div>
          ) : (
            <>
              <div className="ct-card-head">
                <span className="fl-badge"><i /> COMPOSE A MESSAGE</span>
                <h2>Send an email</h2>
              </div>
              <div className="ct-form">
                <div className="ct-row">
                  <label>
                    <span>Name <b className="req">*</b></span>
                    <input className="ct-input" value={form.name} required onChange={(e) => set('name', e.target.value)} placeholder="Your name" />
                  </label>
                  <label>
                    <span>Email <b className="req">*</b></span>
                    <input className="ct-input" type="email" value={form.email} required onChange={(e) => set('email', e.target.value)} placeholder="you@example.com" />
                  </label>
                </div>
                <label>
                  <span>Subject</span>
                  <input className="ct-input" value={form.subject} onChange={(e) => set('subject', e.target.value)} placeholder="What is this about?" />
                </label>
                <label>
                  <span>Message <b className="req">*</b></span>
                  <textarea className="ct-input ct-textarea" rows="6" value={form.message} required onChange={(e) => set('message', e.target.value)} placeholder="Tell me what you need..." />
                </label>
                <label className="ct-honeypot" aria-hidden="true">
                  Website
                  <input tabIndex="-1" autoComplete="off" value={form.website} onChange={(e) => set('website', e.target.value)} />
                </label>
                <button className="fl-btn fl-btn-green ct-submit" disabled={busy} onClick={submit}>
                  {busy ? 'Sending…' : 'Send message'} <Icon name="chev" size={14} />
                </button>
                <span className="ct-note">Messages go directly to monu9800564411@gmail.com.</span>
              </div>
            </>
          )}
        </section>
      </main>

      <footer className="ct-footer">
        <div className="fl-brand"><Logo /><span>FOMO</span></div>
        <span>© 2026 FOMO. Built in Nepal.</span>
        <button onClick={() => app.go('landing')}>Back to home</button>
      </footer>
    </div>
  );
}
