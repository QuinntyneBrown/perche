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

export function modal(title, paragraphs, ...actions) {
  $('#dialog-title').textContent = title;
  $('#details').replaceChildren(...paragraphs.map(text => element('p', '', text)));
  $('#choices').replaceChildren(...actions);
  if (!$('dialog').open) $('dialog').showModal();
}

export function field(id, label, placeholder) {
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

export function group(tag, className, ...children) {
  const node = element(tag, className);
  node.append(...children);
  return node;
}

export function dock(...controls) {
  return group('div', 'dock', group('div', 'wrap', group('div', 'reading row between', ...controls)));
}

export function focusStage(title) {
  title.tabIndex = -1;
  title.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
