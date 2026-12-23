import { frontier, dependents, reopen, respond } from './interview.js';
import { $, button, element as el, field, group, dock, focusStage } from './ui.js';

const wide = matchMedia('(min-width: 1024px)');
wide.onchange = () => {
  const map = $('[data-map]');
  if (map) map.open = wide.matches;
};

function rail(state, ready, change) {
  const decisions = state.decisions;
  const settled = decisions.filter(d => d.answer);
  const list = el('ul', 'map');
  const tally = el('summary', '', settled.length + ' of ' + decisions.length + ' settled');
  const map = group('details', '', tally, list);
  map.dataset.map = '';
  map.open = wide.matches;
  tally.role = 'button';
  tally.ariaExpanded = String(map.open);
  map.ontoggle = () => {
    tally.ariaExpanded = String(map.open);
    if (!map.open) populate(false);
  };
  function populate(inspect) {
    list.replaceChildren();
    for (const item of decisions) {
      if (inspect && !item.answer && !ready.includes(item)) {
        const missing = decisions.filter(d => !d.answer && item.dependsOn.includes(d.id));
        list.append(el('li', '', item.title + ' waits for ' + missing.map(d => d.title).join(', ') + '.'));
        continue;
      }
      const icon = item.answer ? '✓' : ready.includes(item) ? String(item.number) : '·';
      let topic = item.title;
      if (!inspect && !ready.includes(item)) {
        topic = button(item.title, 'topic', () => {
          populate(true);
          (list.querySelectorAll('button')[settled.indexOf(item)] || tally).focus();
        });
        topic.title = 'Inspect decisions';
        topic.ariaLabel = 'Inspect decisions · ' + item.title;
      }
      list.append(group('li', '', el('span', item.answer ? 'marked' : '', icon), topic));
      if (inspect && item.answer) {
        const n = dependents(state, item.id, true).length;
        const impact = n ? ' · affects ' + n + ' other decision' + (n === 1 ? '' : 's') : '';
        const control = button('Reopen' + impact, '', () => change(reopen(state, item.id)));
        control.ariaLabel = 'Reopen ' + item.title + impact;
        list.append(el('li', 'own', item.answer), group('li', '', control));
      }
    }
    for (const item of state.retired) list.append(el('li', '', 'No longer needed: ' + item.title + '.'));
    const blocked = decisions.length - ready.length - settled.length;
    if (!inspect && !state.lead && settled.length && (blocked || state.retired.length)) {
      const control = button('Inspect decisions', '', () => {
        populate(true);
        (list.querySelector('button') || tally).focus();
      });
      list.append(group('li', '', control));
    }
  }
  populate(false);
  return group('aside', 'rail stack', map,
    group('details', '', el('summary', '', 'Your draft'), el('p', 'own', state.idea)));
}

function question(item, pending, update) {
  const n = item.number;
  const number = el('span', 'number', String(n));
  number.ariaHidden = 'true';
  const title = group('h2', '', el('span', 'sr-only', 'Question ' + n + '. '), item.question);
  title.id = 'question-' + n;
  const { input, caption } = field('answer-' + n, 'Or answer ' + n + ' in your own words', '');
  input.value = pending.value;
  input.setAttribute('aria-describedby', title.id + ' recommendation-' + n);
  input.oninput = () => { pending.value = input.value; update(); };
  const custom = group('div', '', caption, input);
  const label = el('p', 'muted');
  const recommendation = el('b', '', item.recommendation);
  recommendation.id = 'recommendation-' + n;
  const toggle = button('', 'choice', () => {
    pending.accepted = !pending.accepted;
    refresh();
    update();
    if (!pending.accepted) input.focus();
  });
  const suggestion = group('div', 'answer row', group('div', '', label, recommendation), toggle);
  function refresh() {
    const yes = pending.accepted;
    custom.hidden = yes;
    suggestion.classList.toggle('marked', yes);
    label.textContent = yes ? 'Your answer' : 'Recommended answer';
    toggle.textContent = yes ? 'Change' : 'Yes';
    toggle.ariaLabel = toggle.textContent + ', question ' + n;
    toggle.ariaPressed = String(yes);
  }
  refresh();
  const challenge = (item.returning ? 'Still open. ' : '') + item.challenge;
  return group('li', 'prompt', number, group('div', 'stack', title,
    el('p', 'muted', challenge || item.title), suggestion, custom));
}

export function showRound(state, pending, change, generate, stop) {
  const ready = frontier(state);
  const n = ready.length;
  const title = el('h1', 'round', n + (n === 1 ? ' question' : ' questions') + ' you can answer now');
  const lead = el('p', 'lead', state.lead || 'Answer what you can. Leave a question blank to come back to it.');
  const list = el('ol', 'lines');
  const form = group('form', 'reading', title, lead, list);
  const count = el('p');
  const send = button('Send answers', 'action', () => form.requestSubmit());
  const cancel = button('Stop', 'choice', stop);
  const actions = dock(count, send, cancel);
  const answers = () => Object.fromEntries(ready.map(({ id }) => {
    const reply = pending.get(id);
    return [id, reply.accepted ? 'yes' : reply.value];
  }));
  const answered = () => Object.values(answers()).filter(value => value.trim()).length;
  const invalid = el('p', 'invalid', 'Answer here or choose Yes.');
  invalid.id = 'reply-error';
  const first = () => list.querySelector('textarea');
  function update(message, error = false) {
    if (invalid.isConnected) {
      invalid.remove();
      first().removeAttribute('aria-invalid');
      first().setAttribute('aria-describedby', first().getAttribute('aria-describedby').replace(' reply-error', ''));
    }
    count.role = error ? 'alert' : 'status';
    count.textContent = message || answered() + ' of ' + n + ' answered';
    send.textContent = error && answered() ? 'Send again' : 'Send answers';
  }
  for (const item of ready) {
    if (!pending.has(item.id)) pending.set(item.id, { value: '', accepted: false });
    list.append(question(item, pending.get(item.id), update));
  }
  form.onsubmit = event => {
    event.preventDefault();
    if (!answered()) {
      update('Answer at least one question first.', true);
      first().after(invalid);
      first().setAttribute('aria-invalid', 'true');
      first().setAttribute('aria-describedby', first().getAttribute('aria-describedby') + ' reply-error');
      first().focus();
      return;
    }
    generate(respond(state, answers()));
  };
  const content = group('div', 'wrap exchange gap', rail(state, ready, change), form);
  $('#current').replaceChildren(content, actions);
  focusStage(title);
  function busy(value, failed = false) {
    for (const control of content.querySelectorAll('button, textarea')) control.disabled = value;
    for (const control of list.querySelectorAll('.choice')) control.hidden = value;
    list.ariaBusy = String(value);
    send.hidden = value;
    cancel.hidden = !value;
    if (value) {
      update('Reading your answers');
      cancel.focus();
    } else if (failed) update('The model stopped mid-answer. Your replies are all still here.', true);
    else update('Stopped. Your answers are still here.');
  }
  cancel.hidden = true;
  update();
  return busy;
}
