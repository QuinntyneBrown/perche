import { begin, respond, revise, confirm } from './interview.js';
import { availability, interview } from './model.js';
import { $, button, modal, showRound, showReview, showEditor } from './ui.js';

const labels = {
  available: 'AI ready',
  downloadable: 'Setup needed',
  downloading: 'Downloading AI',
  unavailable: 'AI unavailable',
  unsupported: 'AI unavailable',
  error: 'AI check failed'
};
const examples = {
  launch: 'I’m thinking about launching a paid newsletter for independent designers. How can I tell if it’s worth the time?',
  career: 'I’m considering leaving a stable job to work for myself. How do I know when I’m ready?',
  move: 'I’m thinking about moving to a new city for a better job, but I’d be leaving my friends and family behind.'
};
const idea = $('#idea');
const dialog = $('dialog');
const error = $('#error');
const progressBar = $('progress');
let support;
let state;
let active;
let dark = matchMedia('(prefers-color-scheme: dark)').matches;

function theme() {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('#theme').setAttribute('aria-label', dark ? 'Use light theme' : 'Use dark theme');
  $('#theme use').setAttribute('href', dark ? '#sun' : '#moon');
}
$('#theme').onclick = () => { dark = !dark; theme(); };
theme();

function setStatus(value) {
  support = value;
  $('#support').dataset.status = value;
  $('#status').textContent = labels[value];
  $('#start span').textContent = needsSetup() ? 'Set up AI' :
    value === 'available' ? 'Start interview' : 'Check support';
  $('#start').disabled = $('#support').disabled = false;
}

function needsSetup() {
  return support === 'downloadable' || support === 'downloading';
}

async function checkSupport() {
  $('#support').disabled = $('#start').disabled = true;
  $('#status').textContent = 'Checking AI…';
  setStatus(await availability());
}

function close() { dialog.close(); }
$('#close').onclick = close;
$('#guide').onclick = () => modal('How it works', [
  'Describe a choice you’re facing. Your browser’s on-device AI will challenge your assumptions and suggest an answer to every question.',
  'Type “yes” to accept a suggestion, or write your own answer. Each round builds on what you’ve settled. Use Ctrl or ⌘ + Enter to submit.',
  'Review the summary and correct anything that feels off before confirming. AI can make mistakes, so check important claims.',
  'Your text stays in this tab. Refreshing or closing it clears the interview.'
], button('Got it', 'primary', close));

async function copy(text, control) {
  try {
    await navigator.clipboard.writeText(text);
    control.textContent = 'Copied';
  } catch {
    control.textContent = 'Select text to copy manually';
  }
}

function showSupport() {
  if (support === 'available') {
    modal('On-device AI is ready', [
      'This interview runs in English using the Prompt API in your browser. Your draft and answers stay in this tab and clear when you reload.'
    ], button('Got it', 'primary', close));
  } else if (needsSetup()) {
    const downloading = support === 'downloading';
    modal(downloading ? 'Finish setting up AI' : 'Set up on-device AI', [
      downloading ? 'Your browser is downloading its local model. Connect to the download to see progress.' :
        'Your browser needs to download its AI model. This can use several gigabytes of data and take a few minutes. Use an unmetered connection.',
      'The interview will start once the model is ready. Your idea and answers stay on this device.'
    ], button('Back', 'secondary', close),
    button(downloading ? 'View progress' : 'Download and start', 'primary', () => {
      close();
      submitIdea(true);
    }));
  } else {
    const reason = !isSecureContext ? 'Open this page over HTTPS or on localhost to use the Prompt API.' :
      support === 'unsupported' ? 'This browser doesn’t offer the Prompt API.' :
      support === 'unavailable' ? 'The browser’s AI model isn’t available on this device.' :
        'The browser couldn’t check the local model. Try again in a moment.';
    const actions = [];
    if (idea.value.trim()) actions.push(button('Copy draft', 'secondary', event => copy(idea.value, event.currentTarget)));
    actions.push(button('Check again', 'primary', async () => {
      close();
      await checkSupport();
      showSupport();
    }));
    modal('On-device AI unavailable', [reason,
      'Use up-to-date desktop Chrome on a compatible computer. Check free disk space and your browser’s AI settings. Mobile browsers may lack support.',
      'You can still edit and copy your draft here. It stays in this tab until you reload.'
    ], ...actions);
  }
}
$('#support').onclick = showSupport;

for (const example of document.querySelectorAll('[data-example]')) {
  example.onclick = () => {
    const fill = () => {
      close();
      error.textContent = '';
      idea.value = examples[example.dataset.example];
      idea.focus();
    };
    if (idea.value.trim()) modal('Replace this draft?', ['Your current text will be replaced with the example.'],
      button('Keep draft', 'secondary', close), button('Replace draft', 'primary', fill));
    else fill();
  };
}

function reset() {
  close();
  state = undefined;
  idea.value = error.textContent = $('#original p').textContent = '';
  $('#current').replaceChildren();
  $('#exchange').hidden = $('#reset').hidden = true;
  $('#home').hidden = false;
  $('#home-feedback').append($('#feedback'));
  checkSupport();
  idea.focus();
}

$('#reset').onclick = () => modal('Start over?', [
  'This clears your idea, answers and any draft in this tab.'
], button('Keep interview', 'secondary', close), button('Discard interview', 'primary', reset));

function render() {
  $('#home').hidden = true;
  $('#exchange').hidden = false;
  $('#reset').hidden = state.confirmed;
  $('#original').open = false;
  $('#original p').textContent = state.idea;
  $('#exchange-feedback').append($('#feedback'));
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
    showRound(state, answers => {
      if (!Object.values(answers).some(value => value.trim())) {
        return warn('Answer at least one question to continue.');
      }
      generate(respond(state, answers));
    });
  }
}

function warn(message) {
  error.textContent = message;
  error.scrollIntoView({ block: 'nearest' });
}

function busy(value) {
  for (const input of document.querySelectorAll('form button, form textarea, .examples button, #reset')) {
    input.disabled = value;
  }
  progressBar.hidden = true;
  $('#loading').hidden = !value;
  if (value) {
    error.textContent = '';
    $('#activity').textContent = needsSetup() ? 'Preparing download…' : 'Starting on-device AI…';
    $('#cancel').focus();
  }
}

$('#cancel').onclick = () => {
  active?.abort();
  active = undefined;
  busy(false);
  $('main section:not([hidden]) form textarea')?.focus();
};

async function generate(turn) {
  if (active) return;
  const request = new AbortController();
  active = request;
  let generating = false;
  busy(true);
  try {
    const next = await interview(turn, {
      signal: request.signal,
      progress(percent) {
        if (!needsSetup()) return;
        progressBar.hidden = false;
        progressBar.value = percent;
        $('#activity').textContent = 'Downloading model · ' + percent + '%';
      },
      generating() {
        generating = true;
        progressBar.hidden = true;
        $('#activity').textContent = state ? 'Reviewing your answers…' : 'Preparing your questions…';
      }
    });
    if (active !== request) return;
    state = next;
    render();
  } catch (issue) {
    if (active !== request) return;
    if (issue.name === 'QuotaExceededError') {
      warn('The interview exceeds the model’s limit. Shorten your text and try again.');
    } else if (generating) {
      warn('The model couldn’t complete this round. Your text is here. Please try again.');
    } else {
      warn('Couldn’t start on-device AI. Check your connection and free disk space, then try again.');
    }
  } finally {
    if (active === request) {
      active = undefined;
      busy(false);
      if (generating) setStatus('available');
      else if (!state) checkSupport();
    }
  }
}

function submitIdea(approved = false) {
  if (active) return;
  if (!needsSetup() && support !== 'available') return showSupport();
  if (!idea.value.trim()) {
    idea.focus();
    warn('Describe an idea, plan, or decision to begin.');
    return;
  }
  if (needsSetup() && !approved) return showSupport();
  generate(begin(idea.value));
}
$('#compose').onsubmit = event => {
  event.preventDefault();
  submitIdea();
};
document.addEventListener('keydown', event => {
  if (event.target instanceof HTMLTextAreaElement && (event.ctrlKey || event.metaKey) &&
      event.key === 'Enter' && !event.isComposing && !event.repeat && !$('#start').disabled) {
    event.preventDefault();
    event.target.form.requestSubmit();
  }
});
document.addEventListener('input', () => { error.textContent = ''; });
$('#home-feedback').append($('#feedback'));
checkSupport();
