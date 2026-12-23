import { frontier } from './interview.js';
import { interview } from './model.js';
import { $, button, modal } from './ui.js';
import { showRound } from './round.js';
import { setupDraft } from './draft.js';
import { showReview } from './review.js';

const dialog = $('dialog');
const draft = setupDraft(generate, stop);
let state, active, setBusy;
const pending = new Map();
let dark = matchMedia('(prefers-color-scheme: dark)').matches;
function theme() {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('#theme').ariaLabel = $('#theme').title = dark ? 'perche · Use light theme' : 'perche · Use dark theme';
}
$('#theme').onclick = () => { dark = !dark; theme(); };
theme();

function reset() {
  dialog.close();
  const blank = state.confirmed;
  state = setBusy = undefined;
  pending.clear();
  $('#current').replaceChildren();
  $('#current').hidden = $('#reset').hidden = true;
  $('#guide').hidden = $('#support').hidden = $('#home').hidden = false;
  draft.reset(blank);
}

$('#reset').onclick = () => modal('Start over?', ['Clear your answers? Your draft stays.'],
  button('Keep going', 'choice', () => dialog.close()), button('Clear answers', 'action', reset));

function render(next, changed) {
  state = next;
  draft.show('available');
  $('#guide').hidden = $('#support').hidden = $('#home').hidden = true;
  $('#current').hidden = false;
  $('#reset').hidden = state.confirmed;
  $('#reset').disabled = false;
  setBusy = state.summary || changed
    ? showReview(state, changed, render, generate, stop, reset)
    : showRound(state, pending, render, generate, stop);
}

function busy(value, failed) {
  $('#reset').disabled = value;
  setBusy(value, failed);
}

function stop() {
  active?.abort();
  active = undefined;
  if (state) busy(false);
  else {
    draft.show('available');
    $('#draft').focus();
  }
}

async function generate(turn, changed) {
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
    return;
  }
  if (active !== request) return;
  active = undefined;
  // A reopened prerequisite may have temporarily hidden an unsent reply.
  if (state && !changed) for (const item of frontier(state)) pending.delete(item.id);
  render(next, changed);
}

$('#current').onkeydown = event => {
  if (event.target.matches('textarea') && !event.isComposing && event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    event.target.form.requestSubmit();
  }
};
