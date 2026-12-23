import { frontier } from './interview.js';

export const $ = selector => document.querySelector(selector);

export function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

export function button(text, className, action) {
  const control = element('button', className, text);
  control.type = 'button';
  control.addEventListener('click', action);
  return control;
}

function icon(name) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('icon');
  const use = document.createElementNS(ns, 'use');
  use.setAttribute('href', '#' + name);
  svg.append(use);
  return svg;
}

export function modal(title, paragraphs, ...actions) {
  $('#dialog-title').textContent = title;
  $('#details').replaceChildren(...paragraphs.map(text => element('p', '', text)));
  $('#choices').replaceChildren(...actions);
  if (!$('dialog').open) $('dialog').showModal();
}

export function showStage(title, ...nodes) {
  $('#stage').textContent = title;
  $('#current').replaceChildren(...nodes);
  $('#stage').focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function field(id, label, placeholder) {
  const input = element('textarea');
  input.id = id;
  input.rows = 2;
  input.maxLength = 2000;
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.placeholder = placeholder;
  input.setAttribute('aria-keyshortcuts', 'Control+Enter Meta+Enter');
  const caption = element('label', 'caption', label);
  caption.htmlFor = id;
  return { input, caption };
}

function submit(label, symbol) {
  const control = element('button', 'primary', label);
  control.type = 'submit';
  control.append(icon(symbol));
  return control;
}

function question(item, index) {
  const card = element('section', 'paper question');
  const title = element('h2', '', item.title);
  title.prepend(element('span', 'number', String(index + 1)));
  const suggestion = element('div', 'suggestion');
  const { input, caption } = field('answer-' + index, 'Your answer', 'Type “yes” or give your own answer…');
  const body = element('p', 'prompt', item.question);
  body.id = 'question-' + index;
  input.setAttribute('aria-describedby', body.id + ' recommendation-' + index);
  const recommended = element('p', '', item.recommendation);
  recommended.id = 'recommendation-' + index;
  const accept = button('Accept recommendation', 'accept', () => {
    input.value = 'Yes';
    input.focus();
  });
  accept.prepend(icon('check'));
  suggestion.append(element('strong', '', 'Recommendation'), recommended, accept);
  card.append(title, body, suggestion, caption, input);
  return { card, input };
}

export function showRound(state, send) {
  const form = element('form');
  const intro = element('p', 'lead', 'Answer what you can. Leave a question blank to revisit it later.');
  const fields = frontier(state).map((item, index) => {
    const { card, input } = question(item, index);
    form.append(card);
    return [item.id, input];
  });
  const actions = element('div', 'actions');
  const count = state.decisions.filter(d => d.answer).length;
  actions.append(element('span', 'muted', count ? count + (count === 1 ? ' decision settled' : ' decisions settled') : ''),
    submit('Continue', 'arrow'));
  form.append(actions);
  form.onsubmit = event => {
    event.preventDefault();
    send(Object.fromEntries(fields.map(([key, input]) => [key, input.value])));
  };
  showStage('Round ' + state.round, intro, form);
}

export function showReview(state, edit, confirm, restart, copy) {
  const panel = element('div', 'paper review');
  panel.append(element('p', 'summary', state.summary));
  const settled = state.decisions.filter(d => d.answer);
  for (const d of settled) {
    const row = element('section', 'decision');
    const title = element('h2', '', d.title);
    if (!state.confirmed) {
      const change = button('Edit', 'text-button', () => edit(d));
      change.setAttribute('aria-label', 'Edit ' + d.title);
      title.append(change);
    }
    row.append(title, element('p', '', d.answer));
    panel.append(row);
  }
  const actions = element('div', 'actions');
  if (state.confirmed) {
    const output = [state.idea, state.summary, ...settled.map(d => d.title + '\n' + d.answer)].join('\n\n');
    actions.append(button('Copy summary', 'secondary', event => copy(output, event.currentTarget)),
      button('New interview', 'primary', restart));
  } else {
    const accept = button('Confirm summary', 'primary', confirm);
    accept.append(icon('check'));
    actions.append(accept);
  }
  showStage(state.confirmed ? 'Summary confirmed' : 'Does this sound right?', panel, actions);
}

export function showEditor(item, save, back) {
  const form = element('form', 'paper question');
  const { input, caption } = field('revision', 'Your answer', 'Enter a revised answer…');
  input.value = item.answer;
  const actions = element('div', 'actions');
  actions.append(button('Back', 'secondary', back), submit('Update answer', 'arrow'));
  form.append(element('h2', '', item.title), element('p', 'prompt', item.question),
    element('p', 'muted', 'Changing this answer will reopen decisions that depend on it.'), caption, input, actions);
  form.onsubmit = event => {
    event.preventDefault();
    save(input.value);
  };
  showStage('Edit answer', form);
  input.focus();
}
