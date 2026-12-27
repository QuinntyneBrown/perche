// Runs from file:// without a server. An opened file is a frozen starting
// point. Only a deliberate user action starts a timer or writes the clipboard.
(() => {
  const root = document.body;
  const $ = (selector) => document.querySelector(selector);
  const params = new URLSearchParams(location.search);
  const I = globalThis.percheInterview,
    UI = globalThis.percheViews;
  const app = $('#surface');
  const initial = params.get('theme');
  if (params.get('chrome') === '0' || window !== window.top) root.dataset.chrome = 'off';

  function theme(mode) {
    // Transition hover feedback, but apply foregrounds and backgrounds together
    // when the palette reverses. Interpolating them would erase the contrast.
    root.classList.add('switching');
    root.dataset.mode = mode;
    document.documentElement.dataset.theme = mode;
    const label = mode === 'dark' ? 'Use light theme' : 'Use dark theme';
    document.querySelectorAll('[data-action="theme"]').forEach((btn) => {
      btn.setAttribute('aria-label', label);
      btn.title = label;
    });
    document.querySelectorAll('[data-swatch]').forEach(
      (el) =>
        (el.textContent = getComputedStyle(root)
          .getPropertyValue('--' + el.dataset.swatch)
          .trim())
    );
    void root.offsetHeight;
    root.classList.remove('switching');
    document.querySelectorAll('iframe').forEach((frame) => frame.contentWindow.postMessage(mode, '*'));
    document.querySelectorAll('a[href*=".html"]').forEach((el) => {
      const url = new URL(el.href);
      url.searchParams.set('theme', mode);
      if (root.dataset.chrome === 'off') url.searchParams.set('chrome', '0');
      el.href = url.href;
    });
  }
  // file:// frames have opaque origins. Only exchange one of two theme names.
  document.querySelectorAll('iframe').forEach((frame) => {
    frame.addEventListener('load', () => frame.contentWindow.postMessage(root.dataset.mode, '*'));
  });
  if (window !== window.top)
    window.addEventListener('message', (e) => {
      if (e.source === window.parent && ['light', 'dark'].includes(e.data)) theme(e.data);
    });
  function toggle() {
    theme(root.dataset.mode === 'dark' ? 'light' : 'dark');
  }
  theme(
    ['light', 'dark'].includes(initial)
      ? initial
      : matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
  );
  document.addEventListener('keydown', (e) => {
    if (e.isComposing || e.repeat) return;
    if (e.key === 't' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.matches('textarea,input,select'))
      toggle();
    if (!app || $('dialog')) return;
    if (e.key === 'Escape' && v.edit) finishEdit();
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
    else if (app) act(target);
  });
  if (!app) return;
  let v = I.start(app.dataset.screen, app.dataset.state);
  let timer, opener;
  const action = (name) => '[data-action="' + name + '"]';
  const focus = (selector) => $(selector)?.focus();
  const affected = () => I.relatives(v.s, v.changed).map((d) => d.id);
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
  function go(screen, state, s) {
    clearTimeout(timer);
    close();
    v = I.start(screen, state);
    document.title = screen[0].toUpperCase() + screen.slice(1) + ' · perché';
    $('.mock-bar summary').textContent = 'Restart from ' + app.dataset.screen;
    $('.mock-note').textContent = 'Scripted interview · Use fictional text';
    if (s) v.s = s;
    draw('main h1', true);
  }
  function fill(text, restore = false) {
    const prior = v.draft;
    close();
    // Switching between untouched examples must keep the author's original text.
    if (restore) v.old = '';
    else if (prior.trim() && !globalThis.percheExamples.some((d) => d.draft === prior)) v.old = prior;
    v.message = restore ? 'Draft restored.' : '';
    v.draft = text;
    v.error = v.copy = '';
    $('#idea').value = text;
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
  function setup(name) {
    close();
    clearTimeout(timer);
    v.message = name === 'download' ? 'Download stopped. You can keep writing.' : '';
    updateDraft();
    v.progress = 0;
    status(name);
    if (name === 'downloading') {
      focus(action('cancel-download'));
      timer = setTimeout(tick, 160);
    } else if (name === 'checking')
      timer = setTimeout(() => {
        status('ready');
        focus('#idea');
      }, 750);
    else focus('#idea');
  }
  function tick() {
    if (v.progress === 100) {
      status('ready');
      if (!v.modal) focus('#idea');
      return;
    }
    v.progress += 4;
    if (v.progress === 100) status('finishing');
    document.querySelectorAll('progress').forEach((bar) => (bar.value = v.progress));
    document
      .querySelectorAll('#model,dialog h3')
      .forEach((h) => (h.textContent = h.textContent.replace(/\d+%$/, v.progress + '%')));
    timer = setTimeout(tick, 160);
  }
  function start() {
    if (!v.draft.trim()) {
      v.error = 'Describe your idea, plan or decision first.';
      updateDraft();
      focus('#idea');
      return;
    }
    go('interview', 'starting', I.session(v.draft));
    focus(action('clear'));
    timer = setTimeout(() => {
      I.begin(v.s);
      go('interview', 'first', v.s);
    }, 1350);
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
    if (v.state === 'thinking') return;
    if (!I.questions(v.s).some((q) => I.filled(v.s.replies[q.id]))) {
      v.state = 'default';
      v.error = 'Answer at least one question first.';
      count();
      first()?.focus();
      return;
    }
    v.state = 'thinking';
    v.error = '';
    draw(action('stop'));
    timer = setTimeout(() => {
      I.advance(v.s);
      if (I.questions(v.s).length) go('interview', 'default', v.s);
      else go('review', 'review', v.s);
    }, 1350);
  }
  function revisit(ids) {
    I.reopen(v.s, ids);
    go('interview', 'default', v.s);
  }
  function finishEdit() {
    const id = v.edit;
    v.edit = v.error = '';
    v.state = 'review';
    draw(action('edit-' + id));
  }
  function save() {
    const text = v.value.trim();
    if (!text || I.vague(text) || text.length > 2000) {
      v.error = text ? 'Choose a specific answer within 2,000 characters.' : 'Enter a revised answer.';
      draw('#revision');
      return;
    }
    if (v.s.answers[v.edit].text !== text) {
      I.revise(v.s, v.edit, text);
      const open = I.questions(v.s).length;
      v.changed = open ? '' : v.edit;
      v.message = open
        ? 'This change opens a new question. Review the remaining answers after that round.'
        : 'Answer updated.';
    }
    finishEdit();
  }
  async function copy() {
    const current = v;
    const value = v.screen === 'draft' ? v.draft : UI.summary(v.s).text;
    let result = 'copied';
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      result = 'manual';
    }
    if (current !== v || !$('.copy-group') || (v.screen === 'draft' && v.draft !== value)) return;
    v.copy = result;
    $('.copy-group').innerHTML = UI.copy(v);
    if (result === 'manual') ($('#idea') || $('.manual textarea')).select();
    else focus(action('copy'));
  }
  // Nothing leaves this page. Sending only shows the next state.
  function readContact() {
    v.email = $('#email').value.trim();
    v.name = $('#name').value.trim();
    if (!v.removed) v.text = $('#summary').value;
  }
  app.addEventListener('submit', (e) => {
    e.preventDefault();
    if (v.status === 'sending') return;
    readContact();
    v.invalid = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)
      ? 'email'
      : !v.removed && v.text.length > 60000
        ? 'summary'
        : '';
    if (v.invalid) return draw('#' + v.invalid);
    v.status = 'sending';
    draw();
    timer = setTimeout(() => {
      v.status = 'sent';
      draw('h1', true);
    }, 1350);
  });
  async function copyPlan(all) {
    const { plan } = v;
    let copied = true;
    try {
      await navigator.clipboard.writeText(
        all ? globalThis.perchePrompts.everything(plan.prompts) : plan.prompts[plan.open].text
      );
    } catch {
      copied = false;
    }
    if (plan !== v.plan) return;
    plan.result = (all ? 'all' : 'prompt') + (copied ? '' : ' manual');
    if (!all && copied) {
      plan.copied[plan.open] = true;
      plan.open = Math.min(plan.open + 1, plan.prompts.length - 1);
    }
    draw(action(all ? 'copy-all' : 'step-' + plan.open));
    if (!copied) $(all ? '.manual textarea' : '.step textarea').select();
  }
  app.addEventListener('input', (e) => {
    const { id, value } = e.target;
    if (v.screen === 'contact') return;
    if (id === 'idea') {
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
    const [verb, id] = key.split('-');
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
        return fill(I.find(v.replacement).draft);
      case 'undo':
        return fill(v.old, true);
      case 'download':
        return setup('downloading');
      case 'cancel-download':
        return setup('download');
      case 'check':
        return setup('checking');
      case 'start':
        return start();
      case 'restart':
        v.draft = v.s.draft;
        return start();
      case 'new':
        return go('draft', 'empty');
      case 'clear': {
        const text = v.s.draft;
        go('draft', 'empty');
        return fill(text);
      }
      case 'map':
        v.expanded = !v.expanded;
        target.setAttribute('aria-expanded', v.expanded);
        $('#map').classList.toggle('collapsed', !v.expanded);
        return;
      case 'stop':
        clearTimeout(timer);
        v.state = 'stopped';
        return draw(action('send'));
      case 'send':
        return send();
      case 'save':
        return save();
      case 'cancel':
        return finishEdit();
      case 'keep': {
        const changed = v.changed;
        v.message = 'Related answers kept.';
        v.changed = '';
        return draw(action('edit-' + changed));
      }
      case 'again':
        return revisit(v.changed ? affected() : []);
      case 'confirm':
        v.done = true;
        v.message = '';
        return draw('h1', true);
      case 'plan': {
        const { plan } = v;
        go('plan', 'default', v.s);
        v.plan = plan || I.plan(v.s);
        v.plan.result = '';
        v.offer = 'open';
        return draw('main h1', true);
      }
      case 'back': {
        const { plan } = v;
        go('review', 'confirmed', v.s);
        v.plan = plan;
        return focus(action('plan'));
      }
      case 'contact': {
        const { text } = UI.summary(v.s);
        go('contact', 'default');
        v.text = text;
        return draw('main h1', true);
      }
      case 'remove':
        readContact();
        v.removed = !v.removed;
        return draw(action('remove'));
      case 'copy-prompt':
        return copyPlan(false);
      case 'copy-all':
        return copyPlan(true);
      case 'correct':
        delete v.plan;
        v.done = false;
        v.copy = '';
        v.message = 'Confirmation withdrawn.';
        return draw('h1', true);
    }
    if (verb === 'example') {
      v.replacement = id;
      if (v.draft.trim() && !globalThis.percheExamples.some((d) => d.draft === v.draft))
        showModal('replace', target);
      else fill(I.find(id).draft);
    } else if (verb === 'step') {
      v.plan.open = Number(id);
      v.plan.result = '';
      draw(action(key));
    } else if (verb === 'accept') {
      const reply = (v.s.replies[id] ??= { text: '' });
      reply.accepted = !reply.accepted;
      v.error = '';
      v.state = 'default';
      const q = I.questions(v.s).find((q) => q.id === id);
      target.closest('section').outerHTML = UI.question(v, q);
      count();
      focus(reply.accepted ? action(key) : '#reply-' + id);
    } else if (verb === 'reopen') {
      revisit([id, ...I.relatives(v.s, id).map((d) => d.id)]);
    } else if (verb === 'edit') {
      v.edit = id;
      v.value = v.s.answers[id].text;
      v.message = '';
      draw('#revision');
    }
  }
  if (v.modal) showModal(v.modal, $(action(v.modal === 'replace' ? 'example-idea' : v.modal)));
  else if (v.edit) focus('#revision');
  else if (v.state === 'focus' || (v.screen === 'draft' && v.error)) focus('main textarea');
  else if (v.state === 'thinking' || v.state === 'starting')
    $(action(v.state === 'thinking' ? 'stop' : 'clear')).focus({ preventScroll: true });
})();
