import { frontier, revise, confirm } from './interview.js';
import { interview } from './model.js';
import { $, button, modal, showReview, showEditor } from './ui.js';

import { showRound } from './round.js';
import { setupDraft } from './draft.js';

const error = $('#error');
const dialog = $('dialog');
const draft = setupDraft(generate, stop);
let state, active, roundBusy;
const pending = new Map();
let dark = matchMedia('(prefers-color-scheme: dark)').matches;
function theme() {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('#theme').ariaLabel = $('#theme').title = dark ? 'Use light theme' : 'Use dark theme';
}
$('#theme').onclick = () => { dark = !dark; theme(); };
theme();

async function copy(text, control) {
  try {
    await navigator.clipboard.writeText(text);
    control.textContent = 'Copied';
  } catch {
    control.textContent = 'Select text to copy manually';
  }
}

function reset() {
  dialog.close();
  const blank = state.confirmed;
  state = roundBusy = undefined;
  pending.clear();
  $('#current').replaceChildren();
  $('#original p').textContent = '';
  $('#exchange').hidden = $('#reset').hidden = true;
  $('#guide').hidden = $('#support').hidden = $('#home').hidden = false;
  draft.reset(blank);
}

$('#reset').onclick = () => modal('Start over?', ['Clear your answers? Your draft stays.'],
  button('Keep going', 'choice', () => dialog.close()), button('Clear answers', 'action', reset));

function render() {
  draft.show('available');
  $('#guide').hidden = $('#support').hidden = $('#home').hidden = true;
  $('#exchange').hidden = false;
  $('#reset').hidden = state.confirmed;
  $('#exchange').className = state.summary ? 'wrap' : '';
  $('#stage').hidden = $('#original').hidden = !state.summary;
  roundBusy = undefined;
  $('#original').open = false;
  $('#original p').textContent = state.idea;
  error.hidden = true;
  error.textContent = '';
  if (state.summary) {
    showReview(state, item => {
      showEditor(item, input => {
        if (!input.trim()) return warn('Enter a revised answer.');
        if (input.trim() === item.answer) return render();
        generate(revise(state, item.id, input));
      }, render);
    }, () => {
      state = confirm(state);
      render();
    }, reset, copy);
  } else {
    roundBusy = showRound(state, pending, next => {
      state = next;
      render();
    }, generate, stop);
  }
}

function warn(message) {
  error.hidden = false;
  error.textContent = message;
  error.scrollIntoView({ block: 'nearest' });
}

function busy(value, failed) {
  $('#reset').disabled = value;
  if (roundBusy) return roundBusy(value, failed);
  for (const input of document.querySelectorAll('#current button, #current textarea, #reset')) {
    input.disabled = value;
  }
  $('#loading').hidden = !value;
  if (value) {
    error.hidden = true;
    $('#activity').textContent = 'Reading your answers';
    $('#cancel').focus();
  }
}

function stop() {
  active?.abort();
  active = undefined;
  if (state) busy(false);
  else draft.show('available');
  $(state ? '#current textarea:enabled, #current button:enabled' : '#draft')?.focus();
}
$('#cancel').onclick = stop;

async function generate(turn) {
  if (active) return;
  const request = active = new AbortController();
  if (state) busy(true);
  let next;
  try {
    next = await interview(turn, { signal: request.signal });
  } catch {
    if (active !== request) return;
    active = undefined;
    if (!state) return draft.show('failed');
    busy(false, true);
    if (roundBusy) return;
    warn('The model couldn’t complete this round. Your text is here. Please try again.');
    return;
  }
  if (active !== request) return;
  active = undefined;
  if (state) busy(false);
  // A reopened prerequisite may have temporarily hidden an unsent reply.
  if (roundBusy) for (const item of frontier(state)) pending.delete(item.id);
  state = next;
  render();
}

$('#exchange').onkeydown = event => {
  if (event.target.matches('textarea') && !event.isComposing && event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    event.target.form.requestSubmit();
  }
};
