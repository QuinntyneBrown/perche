// Check an enquiry and turn it into one plain text email. This module has no
// dependencies, so the local server and the tests run the same code as Azure.
export const limits = { bytes: 256 * 1024, summary: 60000, name: 100, email: 254, daily: 30, fastest: 2000 };

const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
// Allow exactly one plain address. It becomes Reply-To, so refuse anything that
// could start another header or address.
const address = /^[^\s@,;:<>()[\]\\"]+@[^\s@,;:<>()[\]\\"]+\.[^\s@.,;:<>()[\]\\"]+$/;
const control = /[\p{Cc}\u2028\u2029]/u;
const line = (value, max) => typeof value === 'string' && value.length <= max && !control.test(value);

function valid(form) {
  return !!form && typeof form === 'object'
    && uuid.test(form.id)
    && line(form.email, limits.email) && address.test(form.email)
    && line(form.name, limits.name)
    && typeof form.summary === 'string' && form.summary.length <= limits.summary
    // People never see the website field. Bots fill it in, or send at once.
    && form.website === ''
    && Number.isFinite(form.elapsed) && form.elapsed >= limits.fastest;
}

const compose = ({ id, email, name, summary }, settings) => ({
  from: settings.CONTACT_FROM,
  to: settings.CONTACT_TO,
  replyTo: { name, address: email },
  subject: `perche enquiry from ${name || email}`,
  // A stable ID lets a mail service recognize a repeat that reaches another instance.
  messageId: `<${id}@perche.dev>`,
  text: `From: ${name ? name + ' ' : ''}<${email}>\n\n${summary.trim() || 'No summary was included.'}\n\n--\nForm ${id}\n`
});

// Azure can run several instances and restart them at any time. The cap and the
// repeat check hold for one instance. They limit damage but are not a guarantee.
export function createReceiver({ settings, send, now = Date.now, log = () => {} }) {
  let day, sent;
  return async function receive({ type, body }) {
    // Only JSON makes a browser ask permission before another site can post here.
    if (!/^application\/json\s*(;|$)/i.test(type || '')) return refuse(415, 'type');
    if (Buffer.byteLength(body) > limits.bytes) return refuse(413, 'size');
    let form;
    try {
      form = JSON.parse(body);
    } catch { /* Refuse it below. */ }
    if (!valid(form)) return refuse(400, 'invalid');
    if (!settings.SMTP_URL || !settings.CONTACT_TO || !settings.CONTACT_FROM) return refuse(503, 'unavailable');

    const today = Math.floor(now() / 864e5);
    if (day !== today) {
      day = today;
      sent = new Map();
    }
    const batch = sent;
    if (!batch.has(form.id)) {
      if (batch.size >= limits.daily) return refuse(429, 'busy');
      batch.set(form.id, send(compose(form, settings)));
    }
    try {
      await batch.get(form.id);
    } catch (error) {
      batch.delete(form.id);
      // Provider messages can quote addresses. Codes such as EAUTH cannot.
      log('Email failed:', /^[A-Z_]+$/.test(error?.code) ? error.code : 'unknown');
      return refuse(502, 'failed');
    }
    return { status: 200, body: { sent: true } };
  };
}
const refuse = (status, error) => ({ status, body: { error } });
