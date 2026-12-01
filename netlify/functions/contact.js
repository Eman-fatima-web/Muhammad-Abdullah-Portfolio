/**
 * Contact form backend (Node.js).
 * Runs as a Netlify Function at  /api/contact  (see netlify.toml redirect)
 * and is also used by server.js for local development / any Node host.
 *
 * Required environment variables:
 *   GMAIL_USER          Gmail address that SENDS the mail      e.g. chabdullahc080@gmail.com
 *   GMAIL_APP_PASSWORD  16-character Google "App password"    (NOT your normal Gmail password)
 * Optional:
 *   CONTACT_TO          where messages are delivered (default: GMAIL_USER)
 *   SMTP_HOST / SMTP_PORT   use another SMTP provider instead of Gmail
 */
'use strict';

const MAX = { name: 100, email: 150, subject: 150, message: 3000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* best-effort rate limit (per warm function instance): 5 messages / 10 minutes / IP */
const hits = new Map();
function limited(ip) {
  const now = Date.now(), win = 10 * 60 * 1000;
  const list = (hits.get(ip) || []).filter((t) => now - t < win);
  if (list.length >= 5) { hits.set(ip, list); return true; }
  list.push(now); hits.set(ip, list);
  if (hits.size > 500) hits.clear();
  return false;
}

const json = (status, body, extra) => ({
  statusCode: status,
  headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, extra),
  body: JSON.stringify(body),
});
const oneLine = (s) => String(s == null ? '' : s).replace(/[\r\n\t]+/g, ' ').trim();
const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

function makeTransport() {
  const nodemailer = require('nodemailer');
  const user = process.env.GMAIL_USER, pass = process.env.GMAIL_APP_PASSWORD;
  if (process.env.SMTP_HOST) {
    const port = Number(process.env.SMTP_PORT) || 465;
    return nodemailer.createTransport({ host: process.env.SMTP_HOST, port, secure: port === 465, auth: { user, pass } });
  }
  return nodemailer.createTransport({ service: 'gmail', auth: { user, pass } });
}

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') return json(405, { ok: false, message: 'Method not allowed' }, { Allow: 'POST' });

  const headers = event.headers || {};
  const ip = headers['x-nf-client-connection-ip'] || String(headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  let data;
  try {
    const raw = event.isBase64Encoded ? Buffer.from(event.body || '', 'base64').toString('utf8') : event.body || '';
    if (raw.length > 20000) return json(413, { ok: false, message: 'Message is too large.' });
    data = JSON.parse(raw || '{}');
  } catch (e) {
    return json(400, { ok: false, message: 'Invalid request.' });
  }

  /* honeypot: real visitors never fill this; bots do. Pretend success so they do not retry. */
  if (data.website) return json(200, { ok: true });

  const name = oneLine(data.name), email = oneLine(data.email), subject = oneLine(data.subject);
  const message = String(data.message == null ? '' : data.message).replace(/\r\n/g, '\n').trim();

  if (!name || !email || !subject || !message) return json(422, { ok: false, message: 'Please fill in every field.' });
  if (!EMAIL_RE.test(email)) return json(422, { ok: false, message: 'Please enter a valid email address.' });
  if (name.length > MAX.name || email.length > MAX.email || subject.length > MAX.subject || message.length > MAX.message)
    return json(422, { ok: false, message: 'One of the fields is too long.' });
  if (message.length < 10) return json(422, { ok: false, message: 'Please write a slightly longer message.' });

  /* rate limit counts only valid submissions, so a typo never uses up the allowance */
  if (limited(ip)) return json(429, { ok: false, message: 'Too many messages. Please try again in a few minutes.' });

  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
    console.error('[contact] GMAIL_USER / GMAIL_APP_PASSWORD are not set');
    return json(500, { ok: false, message: 'The mail service is not configured yet.' });
  }

  const to = process.env.CONTACT_TO || process.env.GMAIL_USER;
  const when = new Date().toUTCString();
  try {
    await makeTransport().sendMail({
      from: { name: 'Portfolio Contact', address: process.env.GMAIL_USER },
      to,
      replyTo: { name: name.replace(/["<>]/g, ''), address: email },
      subject: '[Portfolio] ' + subject,
      text: `New message from your portfolio\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\nTime: ${when}\n\n${message}\n`,
      html:
        `<div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;color:#1E140C">` +
        `<h2 style="margin:0 0 12px;color:#8B5E3C">New portfolio message</h2>` +
        `<table style="border-collapse:collapse;width:100%;font-size:14px">` +
        `<tr><td style="padding:6px 0;color:#6E5B4B;width:80px">Name</td><td>${esc(name)}</td></tr>` +
        `<tr><td style="padding:6px 0;color:#6E5B4B">Email</td><td><a href="mailto:${esc(email)}">${esc(email)}</a></td></tr>` +
        `<tr><td style="padding:6px 0;color:#6E5B4B">Subject</td><td>${esc(subject)}</td></tr>` +
        `<tr><td style="padding:6px 0;color:#6E5B4B">Time</td><td>${esc(when)}</td></tr></table>` +
        `<div style="margin-top:16px;padding:16px;border-radius:10px;background:#F6EEE5;white-space:pre-wrap;font-size:15px;line-height:1.6">${esc(message)}</div>` +
        `<p style="color:#6E5B4B;font-size:12px;margin-top:14px">Hit Reply to answer ${esc(name)} directly.</p></div>`,
    });
    return json(200, { ok: true });
  } catch (err) {
    console.error('[contact] send failed:', err && err.message);
    return json(502, { ok: false, message: 'Could not send the message right now.' });
  }
};
