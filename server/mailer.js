import nodemailer from 'nodemailer';

export function isMailConfigured(cfg) {
  return Boolean(cfg && cfg.smtp && cfg.smtp.host && cfg.smtp.user && cfg.smtp.pass);
}

// Sends the verification link. Failures are reported, never thrown into the signup request.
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
