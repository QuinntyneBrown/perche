// Static HTML and interactive views use the same components. Only fixture keys
// enter attributes. Encode all prose, including quotes from earlier replies.
globalThis.percheViews = (() => {
  const I = globalThis.percheInterview;
  const esc = (value) =>
    String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  const paths = {
    arrow: 'M5 12h14m-7-7 7 7-7 7',
    next: 'm9 6 6 6-6 6',
    down: 'm6 9 6 6 6-6',
    info: 'M12 16v-4m0-4h.01M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
    help: 'M9 9a3.1 3.1 0 1 1 5 2.5q-2 1-2 2M12 17h.01M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
    moon: 'M20.98 13A9 9 0 1 1 11 3.02 7 7 0 0 0 20.98 13Z',
    sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19',
    check: 'm5 12 4 4 10-10',
    close: 'M6 6l12 12M6 18 18 6',
    undo: 'M9 14 4 9l5-5M4 9h10a5.5 5.5 0 1 1 0 11h-3',
    lock: 'M6 10h12q2 0 2 2v8q0 2-2 2H6q-2 0-2-2v-8q0-2 2-2M7 10V7a5 5 0 0 1 10 0v3m-5 5v2',
    copy: 'M10 9h10q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2V11q0-2 1-2M15 5V4q0-2-2-2H4Q2 2 2 4v9q0 2 2 2h1',
    monitor: 'M4 3h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V5q0-2 2-2m8 14v4m-4 0h8m-7-11 2 2 4-4',
    download: 'M12 3v12m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4'
  };
  const icon = (name) =>
    `<svg class="icon ${name}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[name]}"/></svg>`;
  const button = (action, label, cls = '', name = '', off = false) =>
    `<button type="button" data-action="${action}" class="${cls}"${name ? ` aria-label="${esc(name)}" title="${esc(name)}"` : ''}${off ? ' disabled' : ''}>${label}</button>`;
  const art = (type = 'logo', base = '../../../assets/') =>
    `<span class="${type === 'logo' ? 'identity' : type}"><img class="light" alt="perché" src="${base}${type}-light.svg"><img class="dark" alt="perché" src="${base}${type}-dark.svg"></span>`;
  const theme = button('theme', icon('moon') + icon('sun'), 'tool', 'Use dark theme');
  const privacy = `<p class="privacy">${icon('lock')}On this device only · Reloading clears this tab</p>`;
  const sketch = `<svg class="sketch" viewBox="0 0 290 102" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
        <path d="M5 68c20-12 58 4 64-25S48 5 32 33s16 52 38 33 6-46-19-42S11 57 27 68s51-7 54-28-29-10-44 8-1 39 21 30 5-53-11-54-22 36 3 40 42-22 27-31S21 26 20 49s39 23 51 6S54 15 43 36s2 40 23 34"/>
        <path d="M38 59c27-17 37 15 67-1 20-11 34-39 20-37-15 2-11 45 20 45 19 0 34-16 48-24"/>
        <path d="M177 42c9-1 14-1 19-3l-5 15"/>
        <g transform="rotate(11 239 54)">
          <path fill="var(--bulb)" stroke="none" d="M231 70c-1-9-16-17-11-32 6-17 37-20 41 2 3 15-11 22-13 30Z"/>
          <path d="M228 69c-1-9-15-14-12-30 2-13 14-20 26-18 14 3 20 15 16 28-3 10-12 12-12 20l-18 1"/>
          <path d="M229 74l17-1m-16 6 14-1m-11 5q4 5 9-1M235 68c1-13-10-24-5-25 4-1 7 10 11 6s6-9 2-8-5 22-5 27" stroke-width="2"/>
          <path d="M237 11V3m21 14 6-8m3 25 10-3m-10 23 8 3m-66-24-9-4m17-12-6-7" stroke-width="2.8"/>
        </g>
      </svg>`;
  const busy = (label) =>
    `<div class="busy gap" role="status"><span aria-hidden="true" class="spinner"></span>${label}</div>`;
  const error = (message) => (message ? `<p class="error" role="alert">${esc(message)}</p>` : '');
  const format = (n) => n.toLocaleString('en-US');

  function copy(v) {
    const draft = v.screen === 'draft';
    if (draft && !v.draft.trim()) return '';
    const what = draft ? 'draft' : 'summary';
    const copied = v.copy === 'copied';
    const name = copied ? 'Copied' : 'Copy ' + what;
    return (
      button('copy', icon(copied ? 'check' : 'copy') + '<span>' + name + '</span>', 'copy', name) +
      `<span class="sr" role="status">${copied ? 'Copied ' + what : ''}</span>` +
      (v.copy !== 'manual'
        ? ''
        : `<div class="manual"><p role="alert">Clipboard access is off. Select the text and choose Copy.</p>${draft ? '' : `<textarea readonly aria-label="Summary to copy">${esc(summary(v.s).text)}</textarea>`}</div>`)
    );
  }

  const titles = {
    checking: 'Checking this browser…',
    download: 'Set up the model to begin',
    ready: 'Ready when you are',
    unsupported: 'This browser can’t run the interview',
    unavailable: 'Model unavailable',
    insecure: 'Use a secure connection',
    'check failed': 'The check failed',
    downloading: 'Downloading the model',
    finishing: 'Finishing setup',
    failed: 'The download stopped'
  };
  const descriptions = {
    checking: 'You can start writing while we check for local AI.',
    download:
      'Chrome needs a one-time download of several GB. Use Wi-Fi with 22 GB free. Your writing stays on this device.',
    ready: 'The model is on this device. You choose when to begin.',
    unsupported: 'The Prompt API is missing. Copy your draft to a compatible computer.',
    unavailable: 'Check storage and browser AI settings, or copy your draft to another device.',
    insecure: 'Open perche.dev over HTTPS. You can still write and copy here.',
    'check failed': 'We couldn’t check for local AI. Keep editing or try again.',
    downloading: 'Keep writing. You can start when the model is ready.',
    finishing: 'Almost ready. Your draft is still editable.',
    failed: 'Continue editing or retry when you’re ready.'
  };

  const requirements = `<ul><li>Use current desktop Chrome on Windows, macOS, Linux or Chromebook Plus over HTTPS.</li><li>Check AI settings and allow 22 GB of free disk space.</li><li>Use a GPU with over 4 GB of memory or a four-core CPU with 16 GB of RAM.</li></ul>`;
  function setup(v, modal = false) {
    const status = v.status;
    const waiting = ['downloading', 'finishing'].includes(status);
    const unavailable = ['unsupported', 'unavailable', 'insecure', 'check failed'].includes(status);
    const title = titles[status] + (waiting ? ' · ' + v.progress + '%' : '');
    const progress = waiting
      ? `<progress aria-label="${modal ? 'Setup progress' : 'Model download'}" value="${v.progress}" max="100"></progress>`
      : '';
    const action = waiting
      ? button('cancel-download', 'Stop download', 'secondary')
      : unavailable
        ? button('check', 'Check again', 'secondary')
        : status === 'checking'
          ? ''
          : status === 'ready'
            ? button('start', 'Start the interview ' + icon('arrow'), 'primary')
            : button(
                'download',
                icon('download') + (status === 'failed' ? 'Try the download again' : 'Download the model'),
                'primary'
              );
    if (modal)
      return `<h3 role="status">${title}</h3><p>${descriptions[status]}</p>${progress}${unavailable ? requirements : ''}
     <p>The browser uses the Prompt API for English text. No account or cloud model. Reloading clears the conversation.</p>
     <div class="row actions">${button('close', status === 'ready' ? 'Got it' : 'Back', 'secondary')}${status === 'ready' ? '' : action}</div>`;
    return `<div class="row apart"><span class="eyebrow row">${icon('monitor')}On-device AI</span>${button('model', icon('info'), 'tool', 'Model details')}</div>
     <div role="status" aria-atomic="true"><h2 id="model">${title}</h2></div>
     <p class="quiet">${descriptions[status]}</p>${progress}
     ${status === 'failed' ? error('Stopped at ' + v.progress + '%. Check your connection and free space. Your draft is here.') : ''}
     ${unavailable ? `<details><summary>Device requirements</summary>${requirements}</details>` : ''}
     ${action}`;
  }

  function notice(v) {
    const limit =
      v.draft.length === 4000
        ? '<p role="status" class="notice">At the limit. Remove some text to add more.</p>'
        : '';
    const undo = v.old
      ? `<div class="row notice apart" role="status">Example inserted.${button('undo', icon('undo') + 'Put my draft back')}</div>`
      : '';
    return error(v.error) + limit + undo + `<p role="status">${esc(v.message)}</p>`;
  }
  const hint = (v) =>
    'English · ' +
    (v.status === 'ready'
      ? 'Ctrl or ⌘ + Enter to start'
      : ['downloading', 'finishing'].includes(v.status)
        ? 'Edit during download'
        : 'This tab only');
  function draft(v) {
    return `<main id="main" class="wrap entry">
    <div class="intro"><div><h1 tabindex="-1">What’s on your <em>mind?</em></h1><p class="lead">Stress-test an idea, plan or decision in a private interview.</p></div>${sketch}</div>
    <div class="columns">
     <div>
      <div class="paper compose">
       <div class="row apart"><label class="eyebrow" for="idea">Your draft</label><small id="count">${format(v.draft.length)} / 4,000</small></div>
       <textarea id="idea" spellcheck="false" maxlength="4000" rows="5" placeholder="I’m thinking about…" aria-invalid="${!!v.error}" aria-describedby="draft-message">${esc(v.draft)}</textarea>
       <div class="row apart"><small id="hint">${hint(v)}</small><div class="copy-group">${copy(v)}</div></div>
      </div>
      <div id="draft-message">${notice(v)}</div>
     </div>
     <aside class="setup" aria-labelledby="model">${setup(v)}</aside>
    </div>
    <h2 class="eyebrow examples-title">Or try an example</h2>
    <div class="examples">${globalThis.percheExamples
      .filter((item) => item.draft)
      .map((item) =>
        button(
          'example-' + item.id,
          `<span><span class="eyebrow">${item.kind}</span>${esc(item.title)}</span>` + icon('next')
        )
      )
      .join('')}</div>
    ${privacy}
   </main>`;
  }

  function dialog(v) {
    const help = `<p>Describe a choice in English. Your browser’s local model asks the questions you can answer now. It can suggest tests, but it can’t check facts online.</p>
    <p>Choose Yes or type “yes” to take a recommendation. Use your own words to disagree. Leave a question blank to revisit it. Press Ctrl or ⌘ + Enter to submit.</p>
    <p>Review each decision before you confirm. Copy anything you want to keep. Closing or reloading this tab clears the interview.</p>
    ${button('close', 'Got it', 'primary')}`;
    const replace = `<p>You can put your draft back until you start editing the example.</p><div class="row actions">${button('close', 'Keep draft', 'secondary')}${button('replace', 'Replace draft', 'primary')}</div>`;
    const discard = `<p>This clears every answer, including unsent changes. Your original draft will stay here.</p><div class="row actions">${button('close', 'Keep going', 'secondary')}${button('clear', 'Clear answers', 'destructive')}</div>`;
    const title = {
      help: 'How it works',
      discard: 'Start over?',
      replace: 'Replace this draft?',
      model: 'On-device AI'
    }[v.modal];
    return `<dialog class="paper" aria-modal="true" aria-labelledby="dialog-title">
   <div class="row apart"><h2 id="dialog-title">${title}</h2>${button('close', icon('close'), 'tool', 'Close')}</div>
   ${{ help, replace, discard }[v.modal] || setup(v, true)}</dialog>`;
  }

  function starting(v) {
    const pending = v.state === 'starting';
    return `<main id="main" class="wrap slim">
    <h1 tabindex="-1">${pending ? 'Reading your draft…' : 'Couldn’t start the interview'}</h1>
    <div class="paper"><span class="eyebrow">Your draft</span><p class="raw">${esc(v.s.draft)}</p></div>
    ${pending ? busy('Preparing questions on this device…') : error('Local AI didn’t respond. Retry or return to edit your draft.')}
    <div class="row gap actions">${button('clear', 'Back to draft', 'secondary')}${pending ? '' : button('restart', 'Try again', 'primary')}</div>${privacy}
   </main>`;
  }
  function entry(s, d, locked) {
    const tag = d.retired
      ? 'No longer needed'
      : d.answer
        ? icon('check') + ' Settled'
        : d.waiting.length
          ? 'Waiting'
          : 'Question ' + d.number;
    const n = d.answer ? I.relatives(s, d.id).length : 0;
    return `<section class="${!d.retired && d.waiting.length ? 'waiting' : ''}"><span class="tag">${tag}</span>
    <b>${d.topic}</b>${!d.retired && d.waiting.length ? '<p>Needs ' + I.list(d.waiting) + '</p>' : ''}
    ${d.answer ? `<p class="raw">${esc(d.answer.text)}</p>${button('reopen-' + d.id, icon('undo') + 'Reopen' + (n ? ' + ' + n + ' more' : ''), '', 'Reopen ' + d.topic + (n ? ', plus ' + n + ' dependent decisions' : ''), locked)}` : ''}
   </section>`;
  }

  function question(v, q) {
    const s = v.s;
    const locked = v.state === 'thinking';
    const id = 'reply-' + q.id;
    const reply = s.replies[q.id] || { text: '' };
    const chosen = reply.accepted;
    const invalid = v.error && q.id === I.questions(s)[0].id;
    return `<section class="paper question">
    <div class="row eyebrow"><span class="num">${q.number}</span>${q.topic}${q.id in s.gaps ? '<span> · Still open</span>' : ''}</div>
    <h2 id="${id}-title">${esc(q.question)}</h2>
    <p class="challenge">${esc(q.challenge)}</p>
    <div class="recommend"><div><div class="eyebrow">${chosen ? 'Your answer' : 'Recommended answer'}</div><p id="${id}-rec">${esc(q.recommendation)}</p></div>
    ${button('accept-' + q.id, chosen ? 'Change' : icon('check') + ' Yes', '', (chosen ? 'Change' : 'Yes') + ' · ' + q.topic, locked)}</div>
    ${
      chosen
        ? ''
        : `<div class="row apart"><label class="label" for="${id}">Your answer · ${q.number}. ${q.topic}</label><small>${reply.text.length} / 2,000</small></div>
    <textarea id="${id}" spellcheck="false"${locked ? ' disabled' : ''} aria-invalid="${!!invalid}" aria-describedby="${id}-title ${id}-rec${invalid ? ' feedback' : ''}" maxlength="2000" rows="2" placeholder="Type “yes” or give your own answer…">${esc(reply.text)}</textarea>`
    }
   </section>`;
  }

  function controls(v) {
    const errors = {
      failed: 'This round failed. Your replies are here. Try again.',
      malformed: 'The model returned an invalid answer twice. Your decisions are intact.',
      quota: 'The model reached its limit. Shorten your replies and retry.'
    };
    if (v.state === 'thinking')
      return (
        `<span class="busy" role="status"><span aria-hidden="true" class="spinner"></span>Reading your answers…</span>` +
        button('stop', 'Stop', 'secondary')
      );
    const questions = I.questions(v.s);
    const count = questions.filter((q) => I.filled(v.s.replies[q.id])).length;
    const problem = errors[v.state] || v.error;
    const status =
      v.state === 'stopped' ? 'Stopped. Your answers are here.' : `${count} of ${questions.length} answered`;
    return (
      `<span id="feedback" role="${problem ? 'alert' : 'status'}" class="${problem ? 'error' : ''}">${esc(problem || status)}</span>` +
      button('send', (errors[v.state] ? 'Send again' : 'Send answers') + icon('arrow'), 'primary')
    );
  }

  function interview(v) {
    if (['starting', 'start error'].includes(v.state)) return starting(v);
    const s = v.s;
    const qs = I.questions(s);
    const rows = I.map(s);
    const tally = `${rows.filter((d) => d.answer).length} of ${rows.filter((d) => !d.retired).length} settled`;
    return `<main id="main" class="wrap exchange">
    <p class="eyebrow">Round ${s.round}</p>
    <h1 tabindex="-1">${qs.length} question${qs.length === 1 ? '' : 's'} for you</h1>
    <p class="lead">${s.round === 1 ? 'Answer in any order. Leave a question blank to revisit it.' : esc(s.note)}</p>
    <div class="columns">
      <aside class="aside"><div class="tally"><strong>${tally}</strong><button type="button" data-action="map" aria-expanded="${v.expanded}" aria-controls="map">Decision map · ${tally}${icon('down')}</button></div>
       <div class="map ${v.expanded ? '' : 'collapsed'}" id="map">
        <details${v.state === 'original' ? ' open' : ''}><summary>Your draft</summary><p>${esc(s.draft)}</p></details>
        ${rows.map((d) => entry(s, d, v.state === 'thinking')).join('\n')}
       </div>
      </aside>
      <div>${qs.map((q) => question(v, q)).join('\n')}${privacy}</div>
    </div>
   </main>
   <footer class="dock"><div class="row apart">${controls(v)}</div></footer>`;
  }

  function summary(s) {
    const rows = I.map(s);
    const decisions = rows.filter((d) => d.answer);
    const retired = rows.filter((d) => d.retired);
    const pending = rows.filter((d) => !d.retired && !d.answer && !d.waiting.length);
    const claims = decisions.filter((d) => d.assumption && !d.answer.own).map((d) => d.assumption);
    const first = decisions[0]?.answer.text || '';
    const lead = first.length > 150 ? first.slice(0, 147) + '…' : first;
    const tradeoffs = {
      letter: 'A small pilot limits writing time but leaves long-term demand uncertain.',
      idea: 'Starting in one place keeps handovers simple but limits the range of tools.',
      plan: 'Longer cycles protect focus but leave fewer chances to change course.',
      decision: 'More leadership responsibility can come at the cost of financial flexibility.',
      own: 'A small first test limits the risk but leaves broader demand uncertain.'
    };
    const line =
      s.scenario === 'idea' && s.answers.funding
        ? 'The pilot is free to use. You’ll need to cover costs and set a limit on what you can spend.'
        : (s.scenario === 'letter' ? 'Your first audience choice' : 'Your starting point') +
          ' is “' +
          lead +
          '” ' +
          tradeoffs[s.scenario];
    const text =
      `Draft\n${s.draft}\n\nDecided\n${line}\n` +
      decisions.map((d) => '- ' + d.topic + ': ' + d.answer.text).join('\n') +
      (claims.length
        ? '\n\nNot checked yet\n' + claims.map((c) => '- ' + c.claim + ' To find out: ' + c.test).join('\n')
        : '');
    return { decisions, retired, pending, claims, line, text };
  }
  function editor(v, d) {
    const checking = v.state === 'loading';
    return `<label class="label" for="revision">Your answer · ${d.topic}</label>
   <textarea id="revision" spellcheck="false" maxlength="2000" rows="4" aria-invalid="${!!v.error}" aria-describedby="edit-note"${checking ? ' readonly' : ''}>${esc(v.value)}</textarea>
   <div id="edit-note"><small><span>${v.value.length}</span> / 2,000 · We’ll check which decisions depend on this.</small>${error(v.error)}${checking ? busy('Checking which decisions need another look…') : ''}</div>
   <div class="row actions">${button('cancel', 'Cancel', 'secondary')}${checking ? '' : button('save', 'Save answer', 'primary')}</div>`;
  }
  function decision(v, d, affected) {
    const editing = v.edit === d.id;
    const locked = !!v.edit || (!!affected.length && v.changed !== d.id);
    return `<section class="decision">
     <div class="row apart"><h3>${d.topic}</h3>${editing || v.done ? '' : button('edit-' + d.id, 'Change', 'link', 'Change ' + d.topic, locked)}</div>
     ${editing ? editor(v, d) : `<p class="raw">${esc(d.answer.text)}</p><small>${d.answer.own ? 'In your words' : 'Recommended'}</small>`}
     ${
       !v.edit && v.changed === d.id && affected.length
         ? `<div class="notice" role="status"><b>These answers depend on your change</b><p>${I.list(affected.map((d) => d.topic))}</p>
       <div class="row actions">${button('keep', 'Keep those answers', 'secondary')}${button('again', 'Ask me again', 'primary')}</div></div>`
         : ''
     }
   </section>`;
  }
  function review(v) {
    const { s, done } = v;
    const { decisions, retired, pending, claims, line } = summary(s);
    const affected = v.changed ? I.relatives(s, v.changed) : [];
    const status = pending.length
      ? pending.length + ' open'
      : affected.length
        ? 'Review related answers'
        : v.edit
          ? 'Editing an answer'
          : 'None left open';
    return `<main id="main" class="wrap exchange">
    <div class="eyebrow">${done ? 'Confirmed' : 'Review'}</div>
    <h1 tabindex="-1">${done ? 'That’s settled.' : 'Is this what you meant?'}</h1>
    <p class="lead">${done ? 'Copy your summary before closing or reloading this tab.' : 'Check each answer. Nothing is final until you confirm.'}</p>
    ${done ? `<div class="result gap"><div class="row actions"><div class="copy-group">${copy(v)}</div>${button('correct', 'Make a correction', 'secondary')}${button('new', 'Start a new draft ' + icon('arrow'), 'primary')}</div></div>` : ''}
    <div class="columns">
     <aside class="aside">
       <h2 class="eyebrow">You started with</h2><p class="raw copyline">${esc(s.draft)}</p>
       ${retired.length ? `<h2 class="eyebrow gap">No longer needed</h2><p class="copyline">${I.list(retired.map((d) => d.topic))}</p>` : ''}
     </aside>
     <div><div class="paper summary">
       <h2>What you decided</h2><p>${esc(line)}</p><p role="status" class="sub">${esc(v.message)}</p>
       ${decisions.map((d) => decision(v, d, affected)).join('\n')}
       ${claims.length ? '<h2>What nobody has checked</h2>' + claims.map((c) => `<div class="claim"><p><b>Assumption. </b>${esc(c.claim)}</p><p><b>Test. </b>${esc(c.test)}</p></div>`).join('\n') : ''}
     </div>${done ? `<p class="onward">Building this as software? ${button('plan', 'Get a build plan', 'link')}</p>` : ''}${privacy}</div>
    </div>
   </main>
   ${
     done
       ? ''
       : `<footer class="dock"><div class="row apart"><span role="status">${decisions.length} settled · ${status}</span>
   ${pending.length ? button('again', 'Answer now ' + icon('arrow'), 'primary', '', !!v.edit) : button('confirm', icon('check') + ' Yes, confirm this', 'primary', '', !!v.edit || !!affected.length)}
   </div></footer>`
   }`;
  }

  // One prompt is open at a time. The rest show their titles.
  function plan(v) {
    const { open, copied, prompts, result } = v.plan;
    const claim = summary(v.s).claims[0];
    const current = prompts[open];
    const manual = (which) => (result === which ? '<p class="error" role="alert">Clipboard access is off. Select the text and choose Copy.</p>' : '');
    return `<main id="main" class="wrap exchange plan">
    <p class="eyebrow">Build plan</p>
    <h1 tabindex="-1">Build it one stage at a time.</h1>
    <p class="lead">Paste each prompt into your AI coding tool. Finish one stage before you copy the next.</p>
    <div class="result gap"><div class="row actions">${button('back', icon('undo') + 'Back to summary', 'secondary')}${button('copy-all', icon(result === 'all' ? 'check' : 'copy') + (result === 'all' ? 'Copied all' : 'Copy all'))}</div>
     <p class="sub">Reloading or closing this tab clears the plan. Copying all includes your summary.</p>
     ${result === 'all manual' ? `<div class="manual">${manual('all manual')}<textarea readonly aria-label="Prompts to copy">${esc(globalThis.perchePrompts.everything(prompts))}</textarea></div>` : ''}</div>
    ${claim ? `<div class="claim before"><p><b>Before you build, find out whether this is true.</b> ${esc(claim.claim)}</p><p><b>Test. </b>${esc(claim.test)}</p></div>` : ''}
    <ol class="steps">${prompts
      .map(
        (p, i) => `<li class="paper step"><h2>${`<button type="button" data-action="step-${i}" aria-expanded="${i === open}"${i === open ? ` aria-controls="step-${i}"` : ''}><span class="num">${i + 1}</span><span class="name">${p.title}${p.note ? ` <small>${p.note}</small>` : ''}</span>${copied[i] ? `<span class="tag">${icon('check')} Copied</span>` : ''}${icon('down')}</button>`}</h2>${
          i !== open
            ? ''
            : `<div id="step-${i}"><textarea readonly rows="12" aria-label="${p.title} prompt">${esc(current.text)}</textarea>${manual('prompt manual')}
       <div class="row apart"><small>${i ? 'This prompt reads the files saved by the first.' : 'Pasting this shares your summary with that tool.'}</small>${button('copy-prompt', icon('copy') + 'Copy prompt', 'primary')}</div></div>`
        }</li>`
      )
      .join('\n')}</ol>
    <p class="sr" role="status">${result === 'prompt' ? 'Prompt copied' : result === 'all' ? 'All prompts copied' : ''}</p>
    ${v.offer === 'open' || v.offer === 'paused' ? `<section class="result offer"><div class="row apart"><h2>Want help building this?</h2>${v.offer === 'open' ? button('contact', 'Talk to Quinn', 'secondary') : '<p>Not taking new projects right now</p>'}</div>
     ${v.blocked ? '<p class="gap" role="status">Your browser blocked the new tab. Copy your summary first, then <a href="' + (v.contact || 'contact.html') + '" target="_blank" rel="noopener">open the contact page</a>.</p>' : ''}</section>` : ''}
    ${privacy}
   </main>`;
  }

  // The contact page shows everything it will send. Only its Send button sends it.
  function contact(v) {
    if (v.status === 'paused' || v.status === 'off') {
      const paused = v.status === 'paused';
      return `<main id="main" class="wrap exchange contact">
    <h1 tabindex="-1">${paused ? 'Not taking new projects right now.' : 'This form isn’t open.'}</h1>
    <p class="lead">${paused ? 'Your build plan works without help. Copy it before you close its tab.' : 'This copy of perché has nobody to receive messages.'}</p>
   </main>`;
    }
    if (v.status === 'sent') {
      return `<main id="main" class="wrap exchange contact">
    <h1 tabindex="-1" aria-describedby="reply">Sent.</h1>
    <p class="lead" id="reply">Quinn will reply to ${esc(v.email)}.</p>
   </main>`;
    }
    const busy = v.status === 'sending';
    const lock = busy ? ' readonly' : '';
    const wrong = (id) => (v.invalid === id ? ` aria-invalid="true" aria-describedby="${id}-error"` : '');
    const fix = (id, text) => (v.invalid === id ? `<p class="error" role="alert" id="${id}-error">${text}</p>` : '');
    return `<main id="main" class="wrap exchange contact">
    <h1 tabindex="-1">Talk to Quinn.</h1>
    <p class="lead">Check what you’re sending. You can change or remove anything.</p>
    <form class="paper gap" novalidate autocomplete="on" aria-busy="${busy}">
     <label class="label" for="email">Email</label>
     <input id="email" type="email" autocomplete="email" required${lock}${wrong('email')} value="${esc(v.email)}">
     ${fix('email', 'Enter one email address, such as name@example.com.')}
     <label class="label" for="name">Name (optional)</label>
     <input id="name" autocomplete="name" maxlength="100"${lock} value="${esc(v.name)}">
     <div class="trap" aria-hidden="true"><label>Leave this empty <input id="website" tabindex="-1" autocomplete="off" value="${esc(v.website)}"></label></div>
     <div class="row apart"><label class="label" for="summary">What you’ll send</label>${button('remove', v.removed ? 'Put it back' : 'Remove', 'link', v.removed ? 'Put it back' : 'Remove', busy)}</div>
     ${v.removed ? '<p class="sub">Your summary won’t be sent.</p>' : `<textarea id="summary" rows="12" spellcheck="false" placeholder="Paste your summary or describe your project."${lock}${wrong('summary')}>\n${esc(v.text)}</textarea>`}
     ${fix('summary', 'Shorten this to 60,000 characters.')}
     <p class="promise">This goes to Quinn by email so he can reply to you. The interview itself stays on your device.</p>
     ${v.status === 'failed' ? `<div class="error" role="alert"><b>Your message wasn’t sent.</b> Everything you typed is still here. Try again${v.address ? ` or write to <a href="mailto:${esc(v.address)}">${esc(v.address)}</a>` : ' in a few minutes'}.</div>` : ''}
     <button type="submit" class="primary"${busy ? ' disabled' : ''}>${busy ? 'Sending…' : v.status === 'failed' ? 'Try again' : 'Send to Quinn'}</button>
    </form>
   </main>`;
  }

  function manual() {
    const colours = 'canvas paper ink quiet leaf hover wash sun danger warn edge focus'.split(' ');
    return `<main id="main" class="system">
    <header class="row apart">${art()}<div class="row"><h1 class="eyebrow">Design manual · 01</h1>${theme}</div></header>
    <section class="flag"><div class="stamp" aria-hidden="true"></div>
     <div class="eyebrow">01 / The signature</div><span class="identity signature" role="img" aria-label="perché"></span>
     <p>A little friction for a better decision.</p>
    </section>
    <div class="samples">${['Mark', 'Wordmark', 'Lockup'].map((label, i) => `<div>${art(['mark', 'wordmark', 'logo'][i])}<p>${label} <span>${[16, 72, 104][i]} px minimum</span></p></div>`).join('')}</div>
    <p class="quiet">Eight strokes meet at a single point. Keep half a mark of space around the artwork. Use the lowercase name as drawn. Reserve the mark alone for small spaces.</p>
    <section><h2>02 / Colour</h2><div class="chips">${colours.map((key) => `<div><div style="background:var(--${key})"></div><b>${key}</b><small data-swatch="${key}"></small></div>`).join('')}</div>
    <p class="quiet">Use green for actions and decisions. Sun is a highlight for ink. Pair errors with a reason and a way forward. Blue outlines show keyboard focus.</p></section>
    <section class="types"><h2>03 / Voice &amp; type</h2>
     <p>What’s on your <em>mind?</em></p><small>Newsreader 500 · 40–64 / 1.06 · display</small>
     <h3>Who would pay first?</h3><small>Newsreader 500 · 24–30 / 1.2 · question</small>
     <p>Interest is a clue. A paid preorder would tell you more.</p><small>DM Sans 400 · 16 / 24 · body</small>
     <div class="eyebrow">Recommendation</div><small>DM Sans 700 · 12 / 18 · label</small>
    </section>
    <section><h2>04 / Interaction</h2>
     <div class="row" inert>${button('sample', 'Start interview ' + icon('arrow'), 'primary') + button('sample', 'Hover', 'primary hover') + button('sample', 'Focus', 'primary focus') + button('sample', 'Preparing…', 'primary', '', true) + button('sample', 'Back', 'secondary') + button('sample', 'Discard', 'destructive')}</div>
     <div class="row icons">${['lock', 'help', 'sun', 'moon', 'copy', 'undo', 'check', 'info'].map(icon).join('')}<span>18 px · 2 px stroke · 44 px targets</span></div>
     <div class="fields"><div><label class="label" for="sample">1 · First reader</label><textarea id="sample" placeholder="Type “yes” or your own answer"></textarea></div><div><label class="label" for="missing">2 · Time budget</label><textarea id="missing" aria-invalid="true" aria-describedby="reason" readonly></textarea><div id="reason" class="error">Enter a revised answer.</div></div></div>
     <div class="row"><span class="quiet">Checking AI…</span><progress aria-label="Downloading model" value="42" max="100"></progress>42%<span class="row">${icon('check')} Summary confirmed</span></div>
    </section>
    <section><h2>05 / Space &amp; motion</h2>
     <div class="row ruler">${[4, 8, 12, 16, 24, 32, 40, 64].map((n) => `<div><div style="--step:var(--size-${n})"></div>${n}</div>`).join('')}</div>
     <p>Keep a single reading column. Allow 16 px at the phone edge and up to 760 px for the exchange. Stack actions below 576 px. Use 20 px panels and 12 px fields.</p>
     <p class="quiet">Use 150 ms for colour changes. Honour reduced motion. Announce progress in place and focus Cancel during a turn. A new round starts at its heading.</p>
    </section>
   </main>`;
  }
  function render(v) {
    if (v.screen === 'contact') return `<header class="bar row apart">${art()}${theme}</header>
   ${contact(v)}`;
    if (v.screen === 'manual') return manual();
    const reset = v.screen !== 'draft' && !v.done && !['starting', 'start error'].includes(v.state);
    return `<header class="bar row apart">${art()}<nav class="row" aria-label="Interview tools">
    ${reset ? button('discard', 'Start over', '', '', v.state === 'thinking') : ''}
    ${button('help', icon('help') + '<span>How it works</span>', 'tool', 'How it works')}${theme}
   </nav></header>
   ${{ draft, interview, review, plan }[v.screen](v)}
   ${v.modal ? dialog(v) : ''}`;
  }
  return {
    render,
    dialog,
    copy,
    setup,
    notice,
    hint,
    controls,
    question,
    summary,
    art,
    theme,
    icon,
    format,
    sketch
  };
})();
