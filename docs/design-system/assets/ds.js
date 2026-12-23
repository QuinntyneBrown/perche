/* ds.js — behaviour for the design-system docs. No dependencies.
   - theme toggle (persisted; ?theme= forces), `t` shortcut
   - [data-token] cells show the resolved value for the current theme
   - [data-contrast="--fg|--bg"] shows the live WCAG ratio and pass/fail
   - .ds-copy buttons copy a token name or value
   - .ds-motion-demo buttons replay a transition
   - current-page highlighting in the sidebar */
(function () {
  var root = document.documentElement;
  var params = new URLSearchParams(location.search);

  function read(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function store(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
  function theme() {
    if (root.dataset.theme === 'dark' || root.dataset.theme === 'light') return root.dataset.theme;
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function apply(next, persist) {
    root.classList.add("changing-theme");
    root.dataset.theme = next;
    if (persist) store('ds-theme', next);
    document.querySelectorAll('.ds-theme-toggle').forEach(function (b) {
      b.setAttribute('aria-pressed', next === 'dark');
      b.textContent = next === 'dark' ? '☀ Light' : '☾ Dark';
    });
    refresh();
    void root.offsetWidth;
    root.classList.remove("changing-theme");
  }

  function resolve(name, scope) {
    var value = getComputedStyle(scope || root).getPropertyValue(name).trim();
    return value;
  }

  function parseColor(text) {
    var probe = document.createElement('span');
    probe.style.color = text;
    document.body.appendChild(probe);
    var rgb = getComputedStyle(probe).color;
    probe.remove();
    var m = rgb.match(/[\d.]+/g);
    if (!m) return null;
    return { r: +m[0], g: +m[1], b: +m[2], a: m.length > 3 ? +m[3] : 1 };
  }
  function luminance(c) {
    function ch(v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    return 0.2126 * ch(c.r) + 0.7152 * ch(c.g) + 0.0722 * ch(c.b);
  }
  function composite(fg, bg) {
    return { r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 };
  }
  function ratio(fgText, bgText) {
    var fg = parseColor(fgText), bg = parseColor(bgText);
    if (!fg || !bg) return null;
    if (bg.a < 1) bg = composite(bg, { r: 255, g: 255, b: 255, a: 1 });
    fg = composite(fg, bg);
    var l1 = luminance(fg), l2 = luminance(bg);
    var light = Math.max(l1, l2), dark = Math.min(l1, l2);
    return (light + 0.05) / (dark + 0.05);
  }

  function refresh() {
    document.querySelectorAll('[data-token]').forEach(function (el) {
      var scope = el.closest('[data-theme]') || root;
      var value = resolve(el.getAttribute('data-token'), scope);
      if (el.hasAttribute('data-swatch')) { el.style.setProperty('--swatch', value); el.setAttribute('title', value); }
      else el.textContent = value || '(unset)';
    });
    document.querySelectorAll('[data-contrast]').forEach(function (el) {
      var parts = el.getAttribute('data-contrast').split('|');
      var scope = el.closest('[data-theme]') || root;
      var fg = resolve(parts[0], scope), bg = resolve(parts[1], scope);
      var min = parseFloat(el.getAttribute('data-min') || '4.5');
      var r = ratio(fg, bg);
      if (r === null) { el.textContent = 'n/a'; return; }
      el.textContent = r.toFixed(2) + ':1';
      el.setAttribute('data-pass', r >= min ? 'true' : 'false');
      el.setAttribute('title', (r >= min ? 'Passes' : 'Fails') + ' the ' + min + ':1 minimum');
      var pair = el.closest('.ds-pair');
      if (pair) { pair.style.setProperty('--pair-fg', fg); pair.style.setProperty('--pair-bg', bg); }
    });
  }

  var requested = params.get('theme');
  apply(requested === 'dark' || requested === 'light' ? requested : (read('ds-theme') || theme()), false);

  document.addEventListener('click', async function (event) {
    var toggle = event.target.closest('.ds-theme-toggle');
    if (toggle) { apply(theme() === 'dark' ? 'light' : 'dark', true); return; }
    var copy = event.target.closest('.ds-copy');
    if (copy) {
      var text = copy.getAttribute('data-copy') || copy.previousElementSibling && copy.previousElementSibling.textContent || '';
      var original = copy.textContent;
      try {
        await navigator.clipboard.writeText(text.trim());
        copy.textContent = 'Copied';
      } catch {
        copy.textContent = 'Select the code to copy manually';
      }
      setTimeout(function () { copy.textContent = original; }, 1200);
      return;
    }
    var run = event.target.closest('[data-motion-run]');
    if (run) {
      var demo = run.closest('.ds-motion-demo');
      demo.dataset.run = 'false';
      requestAnimationFrame(function () { requestAnimationFrame(function () { demo.dataset.run = 'true'; }); });
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 't' && !event.ctrlKey && !event.metaKey && !event.altKey && !event.target.matches('input, textarea, select')) apply(theme() === 'dark' ? 'light' : 'dark', true);
  });

  // On narrow screens collapse nav groups except the one holding the current page.
  if (matchMedia('(max-width: 63.99rem)').matches) {
    document.querySelectorAll('.ds-nav details').forEach(function (d) { d.open = false; });
  }
  var here = location.pathname.split('/').pop();
  document.querySelectorAll('.ds-nav a[href]').forEach(function (a) {
    var target = a.getAttribute('href').split('/').pop().split('#')[0];
    if (target && new URL(a.href).pathname === location.pathname) {
      a.setAttribute('aria-current', 'page');
      var group = a.closest('details'); if (group && !matchMedia('(max-width: 63.99rem)').matches) group.open = true;
    }
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refresh); else refresh();
})();

// Local examples share no interview data.
document.querySelectorAll('[data-mixed]').forEach(input => input.indeterminate = true);
document.querySelectorAll('.kit form').forEach(form => form.addEventListener('submit', event => event.preventDefault()));
document.querySelectorAll('.kit [role=tablist]').forEach(list => {
  const tabs = Array.from(list.querySelectorAll('[role=tab]:enabled'));
  function select(tab) {
    for (const item of list.children) {
      item.tabIndex = item === tab ? 0 : -1;
      item.setAttribute('aria-selected', String(item === tab));
      document.getElementById(item.getAttribute('aria-controls')).hidden = item !== tab;
    }
  }
  select(tabs.find(tab => tab.getAttribute('aria-selected') === 'true') || tabs[0]);
  for (const tab of tabs) {
    tab.onclick = () => select(tab);
    tab.onkeydown = event => {
      const i = tabs.indexOf(tab);
      const next = {ArrowLeft: i - 1, ArrowRight: (i + 1) % tabs.length, Home: 0, End: -1}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      tabs.at(next).focus();
      select(tabs.at(next));
    };
  }
});
document.querySelectorAll('.kit.menu').forEach(example => {
  const trigger = example.querySelector('[aria-haspopup]');
  const menu = example.querySelector('[role=menu]');
  const items = Array.from(menu.querySelectorAll('button:enabled'));
  function show(open) {
    menu.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
  }
  show(['open','checked','disabled'].includes(example.dataset.state));
  trigger.onclick = () => {
    show(menu.hidden);
    if (!menu.hidden) items[0].focus();
  };
  example.onkeydown = event => {
    if (event.key === 'Escape') {
      show(false);
      trigger.focus();
      return;
    }
    if (event.key === 'Tab') return show(false);
    const i = items.indexOf(event.target);
    const next = {ArrowDown: (i + 1) % items.length, ArrowUp: i <= 0 ? items.length - 1 : i - 1, Home: 0, End: -1}[event.key];
    const item = next === undefined ? items.find(el => el.textContent.toLowerCase().startsWith(event.key.toLowerCase())) : items.at(next);
    if (item) {
      event.preventDefault();
      show(true);
      item.focus();
    }
  };
  menu.onclick = event => {
    const item = event.target.closest('button');
    if (!item) return;
    if (item.hasAttribute('aria-checked')) item.setAttribute('aria-checked', String(item.getAttribute('aria-checked') !== 'true'));
    show(false);
    trigger.focus();
  };
});
document.addEventListener('click', event => {
  const button = event.target.closest('.kit button');
  if (!button) return;
  const example = button.closest('.kit');
  if (button.hasAttribute('data-dialog')) {
    const dialog = example.querySelector('dialog');
    dialog.showModal();
    dialog.querySelector('[data-close]').focus();
  }
  if (button.hasAttribute('data-close')) button.closest('dialog').close();
  if (button.hasAttribute('data-dismiss')) button.closest('.tone').hidden = true;
  if (button.hasAttribute('aria-pressed')) button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
  if (button.hasAttribute('data-password')) {
    const input = example.querySelector('input');
    input.type = input.type === 'password' ? 'text' : 'password';
    button.textContent = input.type === 'password' ? 'Show password' : 'Hide password';
  }
  const header = button.closest('[aria-sort]');
  if (header) {
    const asc = header.getAttribute('aria-sort') !== 'ascending';
    header.setAttribute('aria-sort', asc ? 'ascending' : 'descending');
    const body = header.closest('table').tBodies[0];
    Array.from(body.rows).sort((a,b) => (asc ? 1 : -1) * a.cells[0].textContent.localeCompare(b.cells[0].textContent)).forEach(row => body.append(row));
  }
});
document.querySelectorAll('.kit.tooltip').forEach(example => {
  const tip = example.querySelector('[role=tooltip]');
  example.onkeydown = e => { if (e.key === 'Escape') tip.hidden = true; };
  example.onfocusin = example.onpointerenter = () => tip.hidden = false;
});
document.querySelectorAll('.kit.counter').forEach(example => {
  const input = example.querySelector('textarea,input');
  const output = example.querySelector('small');
  const count = () => output.textContent = input.value.length + ' / ' + input.maxLength;
  if (input && output) {
    input.oninput = count;
    count();
  }
});
document.querySelectorAll('.kit.top-bar button[aria-controls]').forEach(trigger => {
  trigger.onclick = () => {
    const panel = document.getElementById(trigger.getAttribute('aria-controls'));
    panel.hidden = !panel.hidden;
    trigger.setAttribute('aria-expanded', String(!panel.hidden));
  };
});
