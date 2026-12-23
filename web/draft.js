import { availability, install } from './model.js';
import { $, element, button, modal } from './ui.js';
import { begin } from './interview.js';

const draft = $('#draft');
const dialog = $('dialog');
const progress = $('progress');
const examples = [
  'An app that lets neighbours lend each other tools, so nobody buys a drill they use twice a year. People list what they own and borrowers pay a small fee.',
  'Move our 12-person team from two-week sprints to six-week cycles in September. Everyone picks their own work at the start of each cycle.',
  'I’ve been offered a job at a smaller company for 15% less pay. I’d lead a team for the first time. I have two weeks to answer.'
];

export function setupDraft(generate, stop) {
  let mode, operation, percent, exampleSelected = false, version = 0;
  const close = () => dialog.close();
  const back = () => button('Back', 'choice', close);
  $('#close').onclick = close;
  $('#guide').onclick = () => modal('How it works', [
    'Write a proposal in English. Accept a recommendation or give your own answer. Review the decisions before confirming. Closing this tab clears the interview.'
  ], back(), button('Got it', 'action', close));

  function checkDraft() {
    version++;
    $('#copy').hidden = !draft.value.trim();
    draft.removeAttribute('aria-invalid');
    $('#draft-alert').hidden = $('#draft-error').hidden = true;
    $('#notice').replaceChildren();
    if (draft.value.length === 4000) {
      const limit = element('p', '', '4,000 of 4,000 characters. Shorten your draft to add more.');
      limit.role = 'status';
      $('#notice').append(limit);
    }
  }
  draft.oninput = () => {
    exampleSelected = false;
    checkDraft();
  };

  function notify(message, action, error = false) {
    const notice = element('div', 'notice stack');
    notice.setAttribute('role', error ? 'alert' : 'status');
    const row = element('div', 'row');
    if (action) row.append(action);
    row.append(button('Dismiss', '', () => notice.remove()));
    notice.append(element('p', '', message), row);
    $('#notice').replaceChildren(notice);
  }

  async function copy() {
    close();
    const request = ++version;
    try {
      await navigator.clipboard.writeText(draft.value);
      if (request === version) notify('Copied. Paste it wherever you want to continue.');
    } catch {
      if (request === version) notify('Clipboard access was denied. Select your draft and press Ctrl+C or ⌘C.',
        button('Select draft', '', () => { draft.focus(); draft.select(); }), true);
    }
  }
  $('#copy').onclick = copy;

  function fill(value, example = false) {
    exampleSelected = example;
    draft.value = value;
    draft.setSelectionRange(0, 0);
    draft.scrollTop = 0;
    checkDraft();
    draft.focus();
  }
  document.querySelectorAll('.example').forEach((control, index) => {
    control.onclick = () => {
      const old = draft.value;
      if (!old || exampleSelected) return fill(examples[index], true);
      const name = ['tool lending idea', 'six-week plan', 'salary decision'][index];
      modal('Replace this draft?', ['The ' + name + ' will replace your current text.'], back(),
        button('Replace draft', 'action', () => {
          close();
          fill(examples[index], true);
          notify('The example replaced your draft.', button('Put my draft back', '', () => fill(old)));
        }));
    };
  });

  function show(value) {
    mode = value;
    const states = {
      checking: ['Checking this browser', 'This takes a moment. You can start writing.'],
      available: ['Ready when you are', 'Your interview runs on this device. Your draft and answers stay in this tab.', 'Start the interview', start],
      downloadable: ['Set up the model to begin', 'Chrome needs to download a model once. After that, your answers stay on this device.', 'Download the model', download],
      downloading: ['Downloading the model', percent == null ? 'Chrome has already started the download.' : percent + '% downloaded',
        operation ? 'Stop download' : 'View progress', operation ? cancel : download],
      interrupted: ['The download stopped', 'It got to ' + percent + '%. Check your connection and free space. Your draft hasn’t changed.', 'Try the download again', download],
      cancelled: ['Setup stopped', 'You stopped setup. Your draft is still here.', 'Resume setup', support],
      unsupported: ['This browser can’t run the interview', 'Copy your draft to Chrome on macOS, Windows or Linux. Allow 22 GB free and either over 4 GB of GPU memory or 16 GB of RAM and four CPU cores.', 'Check again', check],
      error: ['Couldn’t check this browser', 'Your draft is safe. Check that on-device AI is enabled in Chrome.', 'Check again', check],
      starting: ['Reading your draft', 'Reading your draft on this device.', 'Back to draft', stop],
      failed: ['Couldn’t start the interview', 'Close unused tabs to free memory, then try again with your draft.', 'Try again', start]
    };
    const [title, hint, label, action] = states[value];
    $('#status').textContent = title;
    $('#status').parentElement.role = ['failed', 'interrupted', 'error'].includes(value) ? 'alert' : 'status';
    $('#hint').textContent = hint;
    $('#writing').hidden = progress.hidden = value !== 'downloading';
    if (percent == null) progress.removeAttribute('value');
    else progress.value = percent;
    $('.skeleton').hidden = !['checking', 'starting'].includes(value);
    const row = $('#setup-actions');
    row.replaceChildren();
    if (label) row.append(button(label, operation || value === 'starting' ? 'choice' : 'action', action));
    if (value === 'unsupported') row.append(button('Device requirements', '', support));
    if (value === 'failed') row.append(button('Back to draft', '', () => {
      show('available');
      notify('The model couldn’t start. Close unused tabs to free memory.', button('Try again', '', start), true);
      draft.focus();
    }));
    draft.readOnly = value === 'starting';
    for (const example of document.querySelectorAll('.example')) example.disabled = draft.readOnly;
    $('#support').disabled = draft.readOnly;
    if (draft.readOnly) row.firstChild.focus();
  }

  dialog.onclose = () => {
    if (dialog.open) return;
    $('#choices').replaceChildren();
    if (mode === 'checking') show('checking');
  };

  async function check() {
    if (mode === 'checking') return;
    percent = undefined;
    const waiting = element('div', 'skeleton');
    if (dialog.open) {
      mode = 'checking';
      close();
      modal('Checking this browser', ['Looking for an English model on this device.'], back(), waiting);
    } else show('checking');
    const status = await availability();
    if (waiting.isConnected) close();
    show(status === 'unavailable' ? 'unsupported' : status);
  }

  function cancel() {
    operation.abort();
    operation = undefined;
    show('cancelled');
    draft.focus();
  }

  async function download() {
    close();
    if (operation) return;
    $('#notice .paused')?.remove();
    const request = operation = new AbortController();
    percent = 0;
    show('downloading');
    try {
      await install(request.signal, n => {
        if (operation !== request) return;
        progress.value = percent = n;
        $('#hint').textContent = n + '% downloaded';
      });
      if (operation === request) {
        operation = undefined;
        show('available');
      }
    } catch {
      if (operation !== request) return;
      operation = undefined;
      show('interrupted');
      if (!navigator.onLine && !$('#notice').firstChild) {
        notify('The download paused. Check your connection before resuming.', button('Resume', '', support));
        $('#notice .notice').classList.add('paused');
      }
    }
  }

  function remind() {
    close();
    if (draft.value.trim() && !$('#notice').firstChild) {
      notify('Only this tab holds your work. Copy the draft before reloading.', button('Copy draft', '', copy));
    }
  }

  function support() {
    const states = {
      available: ['On-device AI is ready', 'Your answers stay on this device. Copy them before closing this tab.', 'Got it', remind],
      downloadable: ['Set up on-device AI', 'Chrome will download a model to this computer. Use a reliable connection and allow space for the download. You decide when to start the interview.', 'Download the model', download],
      downloading: ['Finish setting up AI', 'Chrome has already started the download.', 'View progress', operation ? close : download],
      checking: ['Checking this browser', 'This takes a moment.', 'Got it', close],
      unsupported: ['On-device AI unavailable', 'Use desktop Chrome with 22 GB free and either a GPU with over 4 GB of memory or 16 GB RAM and four CPU cores.', 'Check again', check]
    };
    const [title, hint, label, action] = states[mode === 'failed' ? 'available' : mode === 'error' ? 'unsupported' : mode] || states.downloadable;
    modal(title, [hint], back(), button(label, 'action', action));
    if (action === check && draft.value.trim()) $('#choices').append(button('Copy draft', '', copy));
  }
  $('#support').onclick = support;

  function start() {
    if (!['available', 'failed'].includes(mode)) return;
    if (!draft.value.trim() || draft.value.length > 4000) {
      $('#draft-alert').hidden = $('#draft-error').hidden = false;
      $('#draft-error').textContent = 'Write a sentence or two first, so there is something to question.';
      draft.setAttribute('aria-invalid', 'true');
      draft.focus();
      return;
    }
    version++;
    $('#notice').replaceChildren();
    show('starting');
    generate(begin(draft.value));
  }
  draft.onkeydown = event => {
    if (!event.isComposing && event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      start();
    }
  };
  check();
  return { show, reset(blank) { fill(blank ? '' : draft.value); check(); } };
}
