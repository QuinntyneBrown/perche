// The only page that can send anything. It makes one request, after Send.
import { offer } from './offer.js';
import { render } from './ui.js';

const app = document.querySelector('#surface');
const $ = (selector) => document.querySelector(selector);
const opened = Date.now();
const v = {
  screen: 'contact', status: offer.status === 'open' ? '' : offer.status, address: offer.email,
  email: '', name: '', text: '', website: '', removed: false, invalid: ''
};
// The API ignores a form it has already sent. Keep the ID for a retry and change
// it with the content, so a corrected message is not mistaken for a repeat.
let id = crypto.randomUUID();
let touched = false;

function theme(mode) {
  document.body.classList.add('switching');
  document.body.dataset.mode = mode;
  document.documentElement.dataset.theme = mode;
  label();
  void document.body.offsetHeight;
  document.body.classList.remove('switching');
}
function label() {
  const button = $('[data-action="theme"]');
  if (!button) return;
  button.title = document.body.dataset.mode === 'dark' ? 'Use light theme' : 'Use dark theme';
  button.setAttribute('aria-label', button.title);
}
function draw(selector) {
  app.innerHTML = render(v);
  label();
  if (selector) $(selector)?.focus();
}
function read() {
  v.email = $('#email').value.trim();
  v.name = $('#name').value.trim();
  v.website = $('#website').value;
  if (!v.removed) v.text = $('#summary').value;
}
function changed() {
  touched = true;
  if (v.status === 'failed') id = crypto.randomUUID();
}

async function send() {
  if (v.status === 'sending') return;
  read();
  // Match the API: one plain address that is safe to use as Reply-To.
  const valid = v.email.length <= 254
    && /^[^\s@,;:<>()[\]\\"]+@[^\s@,;:<>()[\]\\"]+\.[^\s@.,;:<>()[\]\\"]+$/.test(v.email);
  v.invalid = !valid ? 'email' : !v.removed && v.text.length > 60000 ? 'summary' : '';
  if (v.invalid) return draw('#' + v.invalid);
  v.status = 'sending';
  draw();
  try {
    // The API refuses forms sent within two seconds. Wait for a fast person.
    const wait = 2000 - (Date.now() - opened);
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id, email: v.email, name: v.name, summary: v.removed ? '' : v.text, website: v.website, elapsed: Date.now() - opened
      }),
      signal: AbortSignal.timeout(40000)
    });
    v.status = response.ok && (await response.json()).sent === true ? 'sent' : 'failed';
  } catch {
    v.status = 'failed';
  }
  draw(v.status === 'sent' ? 'h1' : 'button[type=submit]');
}

app.addEventListener('submit', (e) => {
  e.preventDefault();
  send();
});
app.addEventListener('input', (e) => {
  changed();
  if (e.target.id !== v.invalid) return;
  v.invalid = '';
  e.target.removeAttribute('aria-invalid');
  e.target.removeAttribute('aria-describedby');
  $('#' + e.target.id + '-error').remove();
});
app.addEventListener('click', (e) => {
  const action = e.target.closest('button[data-action]')?.dataset.action;
  if (action === 'theme') theme(document.body.dataset.mode === 'dark' ? 'light' : 'dark');
  if (action === 'remove') {
    read();
    changed();
    v.removed = !v.removed;
    if (v.invalid === 'summary') v.invalid = '';
    draw('[data-action="remove"]');
  }
});

theme(matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
draw(v.status ? 'h1' : '');
if (window.opener && !v.status) {
  window.addEventListener('message', (e) => {
    if (e.source !== window.opener || e.origin !== location.origin || e.data?.perche !== 'summary') return;
    // Never replace something the person has already typed.
    if (touched || typeof e.data.text !== 'string') return;
    read();
    v.text = e.data.text;
    draw();
  });
  window.opener.postMessage('perche:ready', location.origin);
}
