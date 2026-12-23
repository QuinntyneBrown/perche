/* mock.js — tiny runtime for HTML mocks. No framework, no build step.
   - theme: ?theme=light|dark, localStorage, the mock bar toggle, or the `t` key
   - chrome: ?chrome=0 hides the mock bar and notes (used for screenshots)
   - data-state links: elements with [data-set-state] swap data-state on a target
   Everything degrades gracefully when JavaScript is off. */
(function () {
  var root = document.documentElement;
  var params = new URLSearchParams(location.search);

  function readStored(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function store(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* private mode */ } }

  function currentTheme() {
    if (root.dataset.theme === 'dark' || root.dataset.theme === 'light') return root.dataset.theme;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function applyTheme(theme, persist) {
    root.dataset.theme = theme;
    if (persist) store('mock-theme', theme);
    document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
      button.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      button.textContent = theme === 'dark' ? '☀ Light' : '☾ Dark';
      button.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    });
  }

  var requested = params.get('theme');
  if (requested === 'light' || requested === 'dark') applyTheme(requested, false);
  else if (readStored('mock-theme')) applyTheme(readStored('mock-theme'), false);
  else applyTheme(currentTheme(), false);

  if (params.get('chrome') === '0') root.dataset.chrome = 'off';

  document.addEventListener('click', function (event) {
    var toggle = event.target.closest('[data-theme-toggle]');
    if (toggle) { applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true); return; }
    var chrome = event.target.closest('[data-chrome-toggle]');
    if (chrome) { root.dataset.chrome = root.dataset.chrome === 'off' ? 'on' : 'off'; return; }
    var setter = event.target.closest('[data-set-state]');
    if (setter) {
      var target = document.querySelector(setter.getAttribute('data-target') || 'body');
      if (target) target.dataset.state = setter.getAttribute('data-set-state');
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.target.matches('input, textarea, select, [contenteditable]')) return;
    if (event.key === 't' && !event.metaKey && !event.ctrlKey && !event.altKey) applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
    if (event.key === 'Escape') {
      var open = document.querySelector('[data-dismiss-on-escape]');
      if (open) open.hidden = true;
    }
  });

  // Carry the current theme across sibling-state links so a review stays consistent.
  document.querySelectorAll('a[href]:not([href^="#"])').forEach(function (link) {
    link.addEventListener('click', function () {
      try {
        var url = new URL(link.href);
        url.searchParams.set('theme', currentTheme());
        if (root.dataset.chrome === 'off') url.searchParams.set('chrome', '0');
        link.href = url.toString();
      } catch (e) { /* relative file URLs in some viewers */ }
    });
  });
})();

// Native modal focus containment and Escape, including when opened from disk.
const sheet = document.querySelector('dialog');
if (sheet) {
  sheet.showModal();
  sheet.addEventListener('cancel', event => {
    event.preventDefault();
    sheet.querySelector('.close-dialog').click();
  });
}
const map = document.querySelector('[data-map]');
if (map && document.body.dataset.state !== 'map') map.open = matchMedia('(min-width: 64rem)').matches;
const current = document.querySelector('.mock-bar [aria-current]');
if (current) current.parentElement.parentElement.scrollLeft = current.parentElement.offsetLeft - current.parentElement.parentElement.offsetLeft;

const selectDraft = document.querySelector('a[href="#draft"]');
if (selectDraft) selectDraft.onclick = () => document.querySelector('#draft').select();

const questions = Array.from(document.querySelectorAll('.prompt'));
function updateCount() {
  const answered = questions.filter(q =>
    q.querySelector('.marked') || q.querySelector('textarea').value.trim()
  ).length;
  document.querySelector('#count').textContent = answered + ' of ' + questions.length + ' answered';
}
questions.forEach((question) => {
  const button = question.querySelector('button');
  if (!button) return;
  const input = question.querySelector('textarea');
  input.addEventListener('input', updateCount);
  button.addEventListener('click', () => {
    const answer = button.closest('.answer');
    const accepted = answer.classList.toggle('marked');
    answer.querySelector('p').textContent = accepted ? 'Your answer' : 'Recommended answer';
    button.setAttribute('aria-pressed', String(accepted));
    button.textContent = accepted ? 'Change' : 'Yes';
    button.setAttribute('aria-label', button.textContent + ', question ' + question.querySelector('.number').textContent);
    input.parentElement.hidden = accepted;
    updateCount();
  });
});
const send = document.querySelector('.dock #count + a');
if (send && send.textContent === 'Send answers') {
  send.addEventListener('click', event => {
    if (!questions.some(q => q.querySelector('.marked') || q.querySelector('textarea').value.trim())) {
      event.preventDefault();
      const input = questions[0].querySelector('textarea');
      input.setAttribute('aria-invalid', 'true');
      document.querySelector('#count').textContent = 'Answer at least one question first.';
      input.focus();
    }
  });
}

const revision = document.querySelector('#revision');
if (revision && !revision.readOnly) {
  revision.focus();
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') revision.parentElement.querySelector('a:not(.action)').click();
  });
}
if (window !== window.top) document.documentElement.dataset.chrome = 'off';

// Carry only the control position between static files, never entered text.
const params = new URLSearchParams(location.search);
const controls = [...document.querySelectorAll('.mast a, main a')];
controls.forEach((control, index) => {
  const destination = new URL(control.href);
  if (!destination.pathname.includes('/dialogs/') && !destination.pathname.endsWith('/review/edit.html')) return;
  destination.searchParams.set('origin', String(index));
  control.href = destination.href;
});
if (params.has('origin')) {
  const links = sheet ? sheet.querySelectorAll('.close-dialog,.choice') :
    revision ? revision.parentElement.querySelectorAll('a:not(.action)') : [];
  links.forEach(link => {
    const destination = new URL(link.href);
    destination.searchParams.set('focus', params.get('origin'));
    link.href = destination.href;
  });
}
if (params.has('focus')) controls[Number(params.get('focus'))]?.focus();

const composer = document.querySelector('#draft');
const start = document.querySelector('.setup .action');
if (composer && start && start.textContent === 'Start the interview') {
  composer.addEventListener('input', () => {
    const destination = new URL(start.href);
    destination.pathname = destination.pathname.replace(/pages\/[^/]+\/[^/]+$/, composer.value.trim() ?
      'pages/interview/first.html' : 'pages/draft/invalid.html');
    start.href = destination.href;
  });
}
