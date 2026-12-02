import nodemailer from 'nodemailer';

export function isMailConfigured(cfg) {
  return Boolean(cfg && cfg.smtp && cfg.smtp.host && cfg.smtp.user && cfg.smtp.pass);
}

// Sends the verification link. Failures are reported, never thrown into the signup request.
const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

export async function sendContactEmail(cfg, { name, email, subject, message }) {
  if (!isMailConfigured(cfg)) return { sent: false, reason: 'not-configured' };
  const transport = nodemailer.createTransport({
    host: cfg.smtp.host,
    port: cfg.smtp.port,
    secure: cfg.smtp.secure,
    auth: { user: cfg.smtp.user, pass: cfg.smtp.pass },
    connectionTimeout: 15000,
    greetingTimeout: 15000
  });
  try {
    await transport.sendMail({
      from: cfg.smtp.from,
      to: cfg.contactEmail,
      replyTo: email,
      subject: '[FOMO Contact] ' + (subject || 'New message from ' + name),
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      html: `
        <div style="font-family:Inter,Arial,sans-serif;max-width:620px;margin:0 auto;padding:24px;color:#191A1E">
          <h2 style="margin:0 0 4px">New FOMO contact message</h2>
          <p style="color:#5C5F68;margin:0 0 20px">Reply directly to this email to reach the sender.</p>
          <table style="width:100%;border-collapse:collapse;margin-bottom:18px">
            <tr><td style="padding:6px 0;color:#5C5F68;width:80px">Name</td><td style="padding:6px 0;font-weight:700">${esc(name)}</td></tr>
            <tr><td style="padding:6px 0;color:#5C5F68">Email</td><td style="padding:6px 0">${esc(email)}</td></tr>
            <tr><td style="padding:6px 0;color:#5C5F68">Subject</td><td style="padding:6px 0">${esc(subject || '—')}</td></tr>
          </table>
          <div style="background:#F6F4EE;border-radius:10px;padding:16px;line-height:1.65;white-space:pre-wrap">${esc(message)}</div>
        </div>
      `
    });
    return { sent: true };
  } catch (e) {
    console.error('[mail] Contact email failed:', e && e.message);
    return { sent: false, reason: 'send-failed' };
  }
}

function answerText(v) {
  if (v == null || v === '') return '—';
  if (Array.isArray(v)) return v.join(', ');
  if (typeof v === 'object') {
    if (v.name && (v.url || v.size)) return v.name + (v.url ? ' (file)' : '');
    return [v.street, v.city, v.zip, v.country].filter(Boolean).join(', ') || '—';
  }
  return String(v);
}

export async function sendSubmissionNotification(cfg, { owner, form, fields, data, source }) {
  if (!isMailConfigured(cfg) || !owner || !owner.email) return { sent: false, reason: 'not-configured' };
  const rows = (fields || [])
    .filter((f) => !['section', 'divider'].includes(f.type))
    .map((f) => ({ label: f.label || f.type, value: answerText(data[f.id]) }));
  const emailField = (fields || []).find((f) => f.type === 'email' && data[f.id]);
  const nameField =
    (fields || []).find((f) => f.type === 'text' && /name/i.test(f.label || '') && data[f.id]) ||
    (fields || []).find((f) => f.type === 'text' && data[f.id]);
  const respondentEmail = emailField ? String(data[emailField.id] || '') : '';
  const respondentName = nameField ? String(data[nameField.id] || '') : '';

  const transport = nodemailer.createTransport({
    host: cfg.smtp.host,
    port: cfg.smtp.port,
    secure: cfg.smtp.secure,
    auth: { user: cfg.smtp.user, pass: cfg.smtp.pass },
    connectionTimeout: 15000,
    greetingTimeout: 15000
  });
  try {
    await transport.sendMail({
      from: cfg.smtp.from,
      to: owner.email,
      ...(respondentEmail ? { replyTo: respondentEmail } : {}),
      subject: '[FOMO] New response — ' + form.name,
      text:
        `New response for ${form.name}\n` +
        (respondentName ? `Name: ${respondentName}\n` : '') +
        (respondentEmail ? `Email: ${respondentEmail}\n` : '') +
        `Source: ${source}\n\n` +
        rows.map((r) => `${r.label}: ${r.value}`).join('\n') +
        `\n\nOpen the dashboard to review the full response.`,
      html: `
        <div style="font-family:Inter,Arial,sans-serif;max-width:640px;margin:0 auto;padding:24px;color:#191A1E">
          <div style="font-weight:800;font-size:18px;margin-bottom:18px">FOMO</div>
          <h2 style="margin:0 0 6px">New response</h2>
          <p style="color:#5C5F68;margin:0 0 18px">${esc(form.name)} · ${esc(source === 'qr' ? 'QR scan' : 'link')}</p>
          ${respondentName || respondentEmail ? `<p style="margin:0 0 16px"><b>${esc(respondentName || 'Respondent')}</b>${respondentEmail ? ` · ${esc(respondentEmail)}` : ''}</p>` : ''}
          <table style="width:100%;border-collapse:collapse">
            ${rows.slice(0, 40).map((r) => `<tr><td style="padding:7px 0;color:#5C5F68;vertical-align:top;width:38%">${esc(r.label)}</td><td style="padding:7px 0;font-weight:600">${esc(r.value)}</td></tr>`).join('')}
          </table>
        </div>
      `
    });
    return { sent: true };
  } catch (e) {
    console.error('[mail] Submission notification failed:', e && e.message);
    return { sent: false, reason: 'send-failed' };
  }
}

export async function sendVerificationEmail(cfg, { to, name, url }) {
  if (!isMailConfigured(cfg)) {
    console.warn('[mail] SMTP is not configured. Verification URL for ' + to + ': ' + url);
    return { sent: false, reason: 'not-configured' };
  }

  const transport = nodemailer.createTransport({
    host: cfg.smtp.host,
    port: cfg.smtp.port,
    secure: cfg.smtp.secure,
    auth: { user: cfg.smtp.user, pass: cfg.smtp.pass },
    connectionTimeout: 15000,
    greetingTimeout: 15000
  });

  const safeName = String(name || 'there').replace(/[<>&"]/g, '');
  try {
    await transport.sendMail({
      from: cfg.smtp.from,
      to,
      subject: 'Verify your FOMO account',
      text: `Hi ${safeName},\n\nVerify your FOMO admin account:\n${url}\n\nThis link expires in 24 hours. If you did not create this account, ignore this email.`,
      html: `
        <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:28px;color:#191A1E">
          <div style="font-weight:800;font-size:20px;letter-spacing:-.02em">FOMO</div>
          <h2 style="margin:24px 0 8px;font-size:24px">Verify your email</h2>
          <p style="color:#5C5F68;line-height:1.6">Hi ${safeName}, confirm this email address to activate your FOMO admin workspace.</p>
          <p style="margin:24px 0">
            <a href="${url}" style="background:#191A1E;color:#fff;text-decoration:none;padding:13px 20px;border-radius:8px;font-weight:700;display:inline-block">Verify email</a>
          </p>
          <p style="color:#5C5F68;font-size:12px;line-height:1.6">This link expires in 24 hours. If the button does not work, copy this URL:<br><span style="word-break:break-all">${url}</span></p>
        </div>
      `
    });
    return { sent: true };
  } catch (e) {
    console.error('[mail] Verification email failed:', e && e.message);
    return { sent: false, reason: 'send-failed' };
  }
}
