import { confirm, dependents, reopen, revise } from './interview.js';
import { $, button, element as el, field, group, dock, focusStage } from './ui.js';

function exportSummary(state) {
  const lines = ['Draft', state.idea, '', 'Decided', state.summary];
  for (const item of state.decisions) lines.push(item.title, item.answer);
  if (state.assumptions.length) lines.push('', 'Not checked yet');
  for (const pair of state.assumptions) lines.push(pair.claim, pair.test);
  return lines.join('\n');
}

function confirmation(state, notice, change, reset) {
  let request = 0;
  async function copy() {
    const current = ++request;
    let failed = false;
    try {
      await navigator.clipboard.writeText(exportSummary(state));
    } catch {
      failed = true;
    }
    if (current !== request || !notice.isConnected) return;
    const actions = el('div', 'row');
    if (failed) actions.append(button('Try again', '', copy));
    actions.append(button('Dismiss', '', () => notice.replaceChildren()));
    const message = failed ? 'Clipboard access was denied. Select the summary and copy it manually.' :
      'Copied. Paste it into your notes.';
    const feedback = group('div', 'notice stack', el('p', '', message), actions);
    feedback.role = failed ? 'alert' : 'status';
    notice.replaceChildren(feedback);
  }
  return group('div', 'row', button('Copy summary', 'action', copy),
    button('Start a new draft', '', reset),
    button('Make a correction', '', () => change({ ...state, confirmed: false })));
}

function editor(state, item, generate, stop, close, notice) {
  const { input, caption } = field('revision', item.title, '');
  input.value = item.answer;
  const error = el('p', 'invalid');
  error.id = 'revision-error';
  error.role = 'alert';
  error.hidden = true;
  const form = group('form', 'stack', el('h3', 'small', item.title), caption, input, error);
  const affected = dependents(state, item.id).map(d => d.title);
  if (affected.length) form.append(el('p', 'muted', 'Changing ' + item.title + ' may affect ' + affected.join(', ') + '.'));
  const save = button('Update answer', 'action', () => form.requestSubmit());
  const cancel = button('Cancel', '', () => input.readOnly ? stop() : close());
  const status = el('p');
  status.role = 'status';
  const skeleton = el('div', 'skeleton');
  status.hidden = skeleton.hidden = true;
  const controls = group('div', 'row', save, cancel);
  const failure = group('div', 'notice stack',
    el('p', '', 'Couldn’t update your answer. Your edit is still here.'),
    button('Try again', 'action', () => form.requestSubmit()));
  failure.role = 'alert';
  failure.hidden = true;
  form.append(status, skeleton, controls, failure);
  input.oninput = () => {
    notice.replaceChildren();
    error.hidden = true;
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
    controls.hidden = false;
    failure.hidden = true;
  };
  form.onkeydown = event => {
    if (!event.isComposing && event.key === 'Escape' && !$('dialog').open) cancel.click();
  };
  form.onsubmit = event => {
    event.preventDefault();
    if (input.readOnly) return;
    if (input.value.trim() === item.answer) return close();
    let candidate;
    try {
      candidate = revise(state, item.id, input.value, true);
    } catch {
      const warning = group('div', 'notice stack', el('p', '', 'One answer needs attention. Check ' + item.title.toLowerCase() + '.'));
      warning.role = 'alert';
      notice.replaceChildren(warning);
      error.hidden = false;
      error.textContent = input.value.trim() ? 'Give a definite answer in 2,000 characters or fewer.' : 'Enter an answer before saving.';
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', error.id);
      input.focus();
      return;
    }
    generate(candidate, item.id);
  };
  function busy(value, failed) {
    input.readOnly = save.hidden = value;
    failure.hidden = !failed;
    controls.hidden = Boolean(failed);
    status.hidden = skeleton.hidden = !value;
    status.textContent = value ? 'Checking which decisions need another look…' : '';
    if (value) {
      error.hidden = true;
      cancel.focus();
    } else {
      input.focus();
    }
  }
  return { form, input, busy };
}

export function showReview(state, changed, change, generate, stop, reset) {
  const { confirmed, decisions, retired, assumptions } = state;
  const settled = decisions.filter(d => d.answer);
  const open = decisions.length - settled.length;
  const affected = changed && !open ? dependents(state, changed) : [];
  const notice = el('div', 'wrap');
  const title = el('h1', '', confirmed ? 'That’s settled.' : 'Is this what you mean?');
  const lead = el('p', 'lead', confirmed
    ? 'You confirmed this summary. It’s only in this tab, so copy it before you close or reload.'
    : 'Change anything that’s off. Nothing is final until you confirm it.');
  const intro = group('div', confirmed ? 'marked' : '', group('div', 'wrap intro stack', title, lead,
    confirmed ? confirmation(state, notice, change, reset) : el('div', 'row')));
  const original = group('aside', 'stack', el('h2', 'small', 'You started with'), el('p', 'own', state.idea));
  const list = el('ul', 'lines');
  const summary = open ? 'Your change opened ' + open + (open === 1 ? ' question.' : ' questions.') : state.summary;
  const panel = group('section', 'reading stack', el('h2', '', 'What you decided'), el('p', '', summary), list);
  const exchange = group('div', 'wrap exchange', original, panel);
  const current = $('#current');
  current.replaceChildren(intro, notice, exchange);
  let editing, focus;
  for (const item of settled) {
    const body = group('div', 'stack', el('h3', 'small', item.title), el('p', 'own', item.answer), el('p', 'muted', item.source));
    const row = group('li', 'item', body);
    list.append(row);
    if (confirmed || open || affected.length) continue;
    const control = button('Change', '', () => {
      if (editing) return;
      const close = () => {
        notice.replaceChildren();
        editing.form.remove();
        editing = undefined;
        for (const node of list.querySelectorAll('[data-edit]')) node.disabled = node.hidden = false;
        $('.dock').hidden = false;
        body.hidden = false;
        control.focus();
      };
      editing = editor(state, item, generate, stop, close, notice);
      for (const node of list.querySelectorAll('[data-edit]')) node.disabled = true;
      control.hidden = $('.dock').hidden = true;
      body.hidden = true;
      row.prepend(editing.form);
      editing.input.focus();
    });
    control.dataset.edit = '';
    control.ariaLabel = 'Change ' + item.title;
    if (item.id === changed) focus = control;
    row.append(control);
  }
  for (const item of retired) panel.append(el('p', '', 'No longer needed: ' + item.title + '.'));
  if (assumptions.length && !affected.length) {
    const pairs = el('ul', 'lines');
    for (const pair of assumptions) pairs.append(group('li', 'item row', el('div', '', pair.claim), el('div', 'muted', pair.test)));
    panel.append(el('h2', '', 'What nobody has checked'),
      el('p', 'muted', 'perche can’t look these up. Here’s how you could test them.'), pairs);
  }
  if (affected.length) {
    const names = affected.map(item => item.title).join(', ');
    const prompt = group('div', 'notice stack',
      el('p', '', 'You settled ' + names + ' before this change. Would you like to revisit them?'),
      button('Ask me again', 'action', () => change(reopen(state, changed, false))),
      button('Keep those answers', '', () => {
        change(state);
        $('#current').querySelectorAll('[data-edit]')[settled.findIndex(d => d.id === changed)].focus();
      }));
    prompt.role = 'status';
    notice.append(prompt);
    focus = prompt.querySelector('button');
  } else if (!confirmed) {
    const n = open || settled.length;
    const count = n + (n === 1 ? ' decision' : ' decisions') + (open ? ' open' : ', none left open');
    current.append(dock(el('p', '', count), open
      ? button('Answer now', 'action', () => change(state))
      : button('Yes, confirm this', 'action', () => change(confirm(state)))));
  }
  focusStage(title);
  focus?.focus({ preventScroll: Boolean(affected.length) });
  return (value, failed) => editing.busy(value, failed);
}
