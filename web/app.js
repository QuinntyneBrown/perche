import { availability, install, interview } from './model.js';
import { begin, respond, revise, confirm, reopen, frontier, dependents } from './interview.js';
import { present } from './round.js';
import { examples } from './examples.js';
import { everything, prompts } from './plan.js';
import { offer } from './offer.js';
import * as UI from './ui.js';

const root = document.body;
const $ = (selector) => document.querySelector(selector);
const app = $('#surface');
let active, graph, opener, plan, leaving, copyId = 0;
let v = draftView('');
function draftView(draft) {
  return { screen: 'draft', status: 'checking', draft, error: '', message: '', progress: 0 };
}

function theme(mode) {
  root.classList.add('switching');
  root.dataset.mode = mode;
  document.documentElement.dataset.theme = mode;
  const label = mode === 'dark' ? 'Use light theme' : 'Use dark theme';
  document.querySelectorAll('[data-action="theme"]').forEach((btn) => {
    btn.setAttribute('aria-label', label);
    btn.title = label;
  });
  void root.offsetHeight;
  root.classList.remove('switching');
}
function toggle() {
  theme(root.dataset.mode === 'dark' ? 'light' : 'dark');
}
theme(matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
document.addEventListener('keydown', (e) => {
  if (e.isComposing || e.repeat) return;
  if (e.key === 't' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.matches('textarea,input,select'))
    toggle();
  if ($('dialog')) return;
  if (e.key === 'Escape' && v.edit) cancelEdit();
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && e.target.matches('textarea:not([readonly])')) {
    e.preventDefault();
    if (v.edit) save();
    else if (v.screen === 'draft' && v.status === 'ready') start();
    else if (v.screen === 'interview') send();
  }
});
document.addEventListener('click', (e) => {
  const target = e.target.closest('button[data-action]');
  if (!target) return;
  if (target.dataset.action === 'theme') toggle();
  else act(target);
});
const action = (name) => '[data-action="' + name + '"]';
const focus = (selector) => $(selector)?.focus();
const first = () => $('.question textarea');

function showModal(name, trigger) {
  opener = trigger;
  v.modal = name;
  if (!$('dialog')) app.insertAdjacentHTML('beforeend', UI.dialog(v));
  const sheet = $('dialog');
  sheet.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  sheet.showModal();
}
function close() {
  const sheet = $('dialog');
  if (!sheet) return;
  sheet.close();
  sheet.remove();
  v.modal = '';
  if (opener?.isConnected) opener.focus();
  else focus(action('model'));
  opener = undefined;
}
function draw(selector, top = false) {
  const mapOpen = $('#map details')?.open;
  app.innerHTML = UI.render(v);
  if (!top && mapOpen && $('#map details')) $('#map details').open = true;
  if (top) window.scrollTo(0, 0);
  if (selector) focus(selector);
  const themeBtn = $(action('theme'));
  if (themeBtn && root.dataset.mode === 'dark') {
    themeBtn.title = 'Use light theme';
    themeBtn.setAttribute('aria-label', themeBtn.title);
  }
}
function transition(screen, changed = '', replies = Object.create(null)) {
  close();
  v = { screen, state: 'default', s: present(graph, replies), expanded: false,
    message: '', error: '', changed, done: graph.confirmed };
  draw('main h1', true);
}

function abort() {
  active?.abort();
  active = undefined;
}

function reset(blank) {
  abort();
  close();
  v = draftView(blank ? '' : v.s.draft);
  graph = plan = undefined;
  draw('#idea', true);
  check();
}

function fill(text, restore = false) {
  copyId++;
  const prior = v.draft;
  close();
  // Switching between untouched examples must keep the author's original text.
  if (restore) v.old = '';
  else if (prior && !v.example) v.old = prior;
  v.example = !restore;
  v.message = restore ? 'Draft restored.' : '';
  v.draft = text;
  v.error = v.copy = '';
  $('#idea').value = text;
  $('#idea').setSelectionRange(0, 0);
  updateDraft();
  focus('#idea');
}
function updateDraft() {
  $('#idea').setAttribute('aria-invalid', !!v.error);
  $('#count').textContent = UI.format(v.draft.length) + ' / 4,000';
  $('#draft-message').innerHTML = UI.notice(v);
  if (!!$('.copy') !== !!v.draft.trim() || $('.manual') || $('.copy .check'))
    $('.copy-group').innerHTML = UI.copy(v);
}
function status(name) {
  v.status = name;
  $('#hint').textContent = UI.hint(v);
  const active = document.activeElement;
  const inside = active.closest('.setup');
  $('.setup').innerHTML = UI.setup(v);
  if (inside)
    focus(
      '.setup ' +
        action(active.dataset.action === 'model' ? 'model' : name === 'ready' ? 'start' : 'cancel-download')
    );
  if (v.modal === 'model') {
    const sheet = $('dialog');
    sheet.querySelectorAll(':scope > :not(:first-child)').forEach((el) => el.remove());
    sheet.insertAdjacentHTML('beforeend', UI.setup(v, true));
    if (document.activeElement === document.body || document.activeElement === sheet)
      sheet.querySelector('button').focus();
  }
}
async function check() {
  const current = v;
  status('checking');
  // A download started elsewhere has no progress events or abort handle here.
  let support = isSecureContext ? await availability() : 'insecure';
  if (v !== current) return;
  if (support === 'downloading') {
    v.observing = true;
    status('downloading');
    while (support === 'downloading') {
      await new Promise(resolve => setTimeout(resolve, 1200));
      if (v !== current) return;
      support = await availability();
      if (v !== current) return;
    }
    v.observing = false;
  }
  const label = { available: 'ready', downloadable: 'download', error: 'check failed' };
  status(label[support] || support);
}

async function download() {
  if (active) return;
  close();
  const request = active = new AbortController();
  v.progress = 0;
  v.message = '';
  updateDraft();
  status('downloading');
  focus(action('cancel-download'));
  try {
    await install(request.signal, progress => {
      if (active !== request) return;
      v.progress = progress;
      status(progress === 100 ? 'finishing' : 'downloading');
    });
    if (active !== request) return;
    active = undefined;
    status('ready');
  } catch {
    if (active !== request) return;
    active = undefined;
    if (!navigator.onLine) {
      v.message = 'The download paused. Check your connection before resuming.';
      updateDraft();
      status('download');
    } else status('failed');
  }
}

function start() {
  if (active || v.status !== 'ready') return;
  if (!v.draft.trim() || v.draft.length > 4000) {
    v.error = 'Describe your idea, plan or decision first.';
    updateDraft();
    focus('#idea');
    return;
  }
  const candidate = { ...begin(v.draft), original: v.draft };
  v = { screen: 'interview', state: 'starting', s: { draft: v.draft } };
  draw(action('clear'), true);
  generate(candidate);
}

// A cancelled request can finish late. Only the current request owns the DOM
// and the committed graph, including on setup, repair and correction errors.
async function generate(turn, edit = '') {
  const request = active = new AbortController();
  let next;
  try {
    next = await interview(turn, { signal: request.signal });
  } catch (error) {
    if (active !== request) return;
    active = undefined;
    close();
    if (edit) {
      v.state = 'error';
      v.error = 'Couldn’t check related decisions. Try saving again or cancel.';
      draw('#revision');
    } else if (!graph) {
      v.state = 'start error';
      draw('h1', true);
    } else {
      v.state = error.name === 'QuotaExceededError' ? 'quota' :
        error.message === 'No usable model response' ? 'malformed' : 'failed';
      draw(action('send'));
    }
    return;
  }
  if (active !== request) return;
  active = undefined;
  const replies = v.s.replies || Object.create(null);
  if (!edit && graph) for (const d of frontier(graph)) delete replies[d.id];
  graph = next;
  if (edit) {
    const open = !next.summary;
    const changed = !open && dependents(next, edit).length ? edit : '';
    transition('review', changed);
    v.message = open ? 'This change opens a new question. Review the remaining answers after that round.' : 'Answer updated.';
    draw(action('edit-' + edit));
  } else transition(next.summary ? 'review' : 'interview', '', replies);
}

function count() {
  $('.dock>div').innerHTML = UI.controls(v);
  const input = first();
  if (input) {
    input.setAttribute('aria-invalid', !!v.error);
    input.setAttribute(
      'aria-describedby',
      input.id + '-title ' + input.id + '-rec' + (v.error ? ' feedback' : '')
    );
  }
}
function send() {
  if (active || !v.s.questions) return;
  const answers = Object.fromEntries(v.s.questions.map(({ id }) => {
    const r = v.s.replies[id];
    return [id, r?.accepted ? 'yes' : r?.text || ''];
  }));
  if (!Object.values(answers).some(text => text.trim())) {
    v.state = 'default';
    v.error = 'Answer at least one question first.';
    count();
    first()?.focus();
    return;
  }
  v.state = 'thinking';
  v.error = '';
  draw(action('stop'));
  generate(respond(graph, answers));
}

function cancelEdit() {
  if (active) {
    abort();
    v.state = 'edit';
    return draw('#revision');
  }
  finishEdit();
}
function finishEdit() {
  const id = v.edit;
  v.edit = v.error = '';
  v.state = 'review';
  draw(action('edit-' + id));
}
function save() {
  if (active) return;
  const text = v.value.trim();
  if (graph.decisions.find(d => d.id === v.edit).answer === text) return finishEdit();
  let candidate;
  try {
    candidate = revise(graph, v.edit, v.value, true);
  } catch {
    v.error = text ? 'Choose a specific answer before saving.' : 'Enter a revised answer.';
    draw('#revision');
    return;
  }
  v.state = 'loading';
  v.error = '';
  draw(action('cancel'));
  generate(candidate, v.edit);
}
async function copy() {
  const operation = ++copyId;
  const current = v;
  const value = v.screen === 'draft' ? v.draft : UI.summary(v.s).text;
  let result = 'copied';
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    result = 'manual';
  }
  if (operation !== copyId || current !== v || !$('.copy-group') || (v.screen === 'draft' && v.draft !== value)) return;
  v.copy = result;
  $('.copy-group').innerHTML = UI.copy(v);
  if (result === 'manual') ($('#idea') || $('.manual textarea')).select();
  else focus(action('copy'));
}

// The plan belongs to one confirmed summary. Keep it between visits and let a
// correction discard it. The history entry only names the screen.
function openPlan() {
  close();
  copyId++;
  plan ??= { open: 0, copied: [], prompts: prompts(UI.summary(v.s).text) };
  plan.result = '';
  v = { ...v, screen: 'plan', plan, copy: '', offer: offer.status, blocked: false };
  draw('main h1', true);
}
window.addEventListener('popstate', () => {
  leaving = false;
  if (history.state?.screen === 'plan') {
    if (v.screen === 'review' && graph.confirmed) openPlan();
  } else if (v.screen === 'plan') {
    close();
    copyId++;
    v = { ...v, screen: 'review' };
    draw(action('plan'));
  }
});
// This page cannot connect to anything. Hand the summary straight to a contact
// tab opened from here, and only when that tab asks from this origin.
const contacts = new Set();
function contact() {
  const tab = window.open('contact.html');
  if (tab) return contacts.add(tab);
  v.blocked = true;
  draw('.offer a');
}
window.addEventListener('message', (e) => {
  if (e.origin !== location.origin || !contacts.has(e.source) || e.data !== 'perche:ready' || !plan) return;
  e.source.postMessage({ perche: 'summary', text: UI.summary(v.s).text }, location.origin);
});
async function copyPlan(all) {
  const operation = ++copyId;
  const { open } = plan;
  let copied = true;
  try {
    await navigator.clipboard.writeText(all ? everything(plan.prompts) : plan.prompts[open].text);
  } catch {
    copied = false;
  }
  if (operation !== copyId) return;
  plan.result = (all ? 'all' : 'prompt') + (copied ? '' : ' manual');
  if (all || !copied) {
    draw(all && copied ? action('copy-all') : '');
    if (!copied) $(all ? '.manual textarea' : '.step textarea').select();
    return;
  }
  plan.copied[open] = true;
  plan.open = Math.min(open + 1, plan.prompts.length - 1);
  draw(action('step-' + plan.open));
}
app.addEventListener('input', (e) => {
  const { id, value } = e.target;
  if (id === 'idea') {
    copyId++;
    v.example = false;
    v.draft = value;
    v.error = v.message = v.old = v.copy = '';
    updateDraft();
  } else if (id.startsWith('reply-')) {
    v.s.replies[id.slice(6)] = { text: value };
    e.target.previousElementSibling.querySelector('small').textContent = value.length + ' / 2,000';
    v.error = '';
    v.state = 'default';
    count();
  } else if (id === 'revision') {
    v.value = value;
    v.error = '';
    e.target.setAttribute('aria-invalid', 'false');
    $('#edit-note .error')?.remove();
    $('#edit-note small span').textContent = value.length;
  }
});
app.addEventListener('focusin', (e) => {
  if (e.target.matches('.manual textarea')) e.target.select();
});
function act(target) {
  const key = target.dataset.action;
  const [verb, ...parts] = key.split('-');
  const id = parts.join('-');
  switch (key) {
    case 'help':
    case 'discard':
    case 'model':
      return showModal(key, target);
    case 'close':
      return close();
    case 'copy':
      return copy();
    case 'replace':
      return fill(v.replacement);
    case 'undo':
      return fill(v.old, true);
    case 'download':
      return download();
    case 'cancel-download':
      abort();
      close();
      v.progress = 0;
      v.message = 'Download stopped. You can keep writing.';
      updateDraft();
      status('download');
      return focus('#idea');
    case 'check':
      return check();
    case 'start':
      return start();
    case 'restart':
      v = { ...draftView(v.s.draft), status: 'ready' };
      return start();
    case 'new':
      return reset(true);
    case 'clear':
      return reset(false);
    case 'map':
      v.expanded = !v.expanded;
      target.setAttribute('aria-expanded', v.expanded);
      $('#map').classList.toggle('collapsed', !v.expanded);
      return;
    case 'stop':
      abort();
      v.state = 'stopped';
      return draw(action('send'));
    case 'send':
      return send();
    case 'save':
      return save();
    case 'cancel':
      return cancelEdit();
    case 'keep': {
      const changed = v.changed;
      v.message = 'Related answers kept.';
      v.changed = '';
      return draw(action('edit-' + changed));
    }
    case 'again':
      if (v.changed) graph = reopen(graph, v.changed, false);
      return transition('interview');
    case 'confirm':
      if (active || v.edit || v.changed || !graph.summary) return;
      graph = confirm(graph);
      v.done = true;
      v.message = '';
      return draw('h1', true);
    case 'plan':
      history.pushState({ screen: 'plan' }, '');
      return openPlan();
    case 'back':
      // A second activation before the browser responds would leave the site.
      if (!leaving) history.back();
      leaving = true;
      return;
    case 'contact':
      return contact();
    case 'copy-prompt':
      return copyPlan(false);
    case 'copy-all':
      return copyPlan(true);
    case 'correct':
      copyId++;
      plan = undefined;
      graph = { ...graph, confirmed: false };
      v.done = false;
      v.copy = '';
      v.message = 'Confirmation withdrawn.';
      return draw('h1', true);
  }
  if (verb === 'example') {
    v.replacement = examples.find(item => item.id === id).draft;
    if (v.draft && !v.example)
      showModal('replace', target);
    else fill(v.replacement);
  } else if (verb === 'step') {
    copyId++;
    plan.open = Number(id);
    plan.result = '';
    draw(action(key));
  } else if (verb === 'accept') {
    const reply = (v.s.replies[id] ??= { text: '' });
    reply.accepted = !reply.accepted;
    v.error = '';
    v.state = 'default';
    const q = v.s.questions.find((q) => q.id === id);
    target.closest('section').outerHTML = UI.question(v, q);
    count();
    focus(reply.accepted ? action(key) : '#reply-' + id);
  } else if (verb === 'reopen') {
    graph = reopen(graph, id);
    transition('interview', '', v.s.replies);
  } else if (verb === 'edit') {
    v.edit = id;
    v.value = graph.decisions.find(d => d.id === id).answer;
    v.message = '';
    draw('#revision');
  }
}

// A reload clears the interview, so an old plan entry has nothing to reopen.
history.replaceState(null, '');
draw();
check();
