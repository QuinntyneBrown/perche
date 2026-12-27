// Scripted transitions shared by the static renderer and the in-tab walkthrough.
globalThis.percheInterview = (() => {
  const catalog = globalThis.percheExamples;
  const list = (names) =>
    names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' and ' + names.at(-1);
  const vague = (text) =>
    /^(n|no|nope|maybe|perhaps|dunno|idk|tbd|not sure( yet)?|unsure|no idea|(i )?(don['’]?t|do not) know( yet)?|(it )?depends|skip|\?+)[.!?]*$/i.test(
      text.trim()
    );
  const yes = (text) => /^(y|yes|yep|yeah|ok|okay|sure|agreed|sounds good)[.!]?$/i.test(text);
  const find = (id) => catalog.find((item) => item.id === id);

  function session(draft, scenario) {
    const match = catalog.find((item) => item.draft === draft.trim());
    return {
      draft,
      scenario: scenario || match?.id || (/newsletter/i.test(draft) ? 'letter' : 'own'),
      round: 0,
      numbers: {},
      answers: {},
      replies: {},
      gaps: {},
      note: ''
    };
  }

  // Resolve the free-loan branch before deriving prerequisites and counts.
  function map(s) {
    const decisions = find(s.scenario).decisions;
    const matches = (rule) => rule && s.answers[rule.id]?.own && rule.match.test(s.answers[rule.id].text);
    const visible = decisions.filter((d) => !d.onlyIf || matches(d.onlyIf));
    const active = visible.filter((d) => !matches(d.dropIf));
    return visible.map((d) => {
      const parents = active.filter((other) => d.after.includes(other.id));
      return {
        ...d,
        retired: !active.includes(d),
        answer: s.answers[d.id],
        number: s.numbers[d.id],
        waiting: parents.filter((p) => !s.answers[p.id]).map((p) => p.topic)
      };
    });
  }
  const ready = (d) => !d.retired && !d.answer && !d.waiting.length;
  function relatives(s, id) {
    const affected = new Set([id]);
    // The fixture lists prerequisites first, so a single pass covers the chain.
    return map(s).filter((d) => {
      if (d.retired || !d.after.some((key) => affected.has(key))) return false;
      affected.add(d.id);
      return !!d.answer;
    });
  }

  function question(s, d) {
    const gap = s.gaps[d.id];
    const source = map(s).find((p) => d.after.includes(p.id) && p.answer?.own);
    const earlier = hasCustomAnswer(s, d);
    const wording = (earlier && d.open) || d;
    const audience = d.id === 'price' && s.scenario === 'letter' && s.answers.buyer?.own;
    const first = source?.answer.text.replace(/\s+/g, ' ').trim() || '';
    const quote = first.length > 90 ? first.slice(0, 88).trimEnd() + '…' : first.replace(/[.!]+$/, '');
    const alternatives = {
      buyer: 'Invite one design teacher to test the sample with a class.',
      budget: 'Try a single two-hour issue before promising a series.',
      price: 'Offer a pay-what-you-want trial and record actual payments.',
      supply: 'Ask three neighbours for one loan each before listing tools.',
      problem: 'Begin with one everyday tool and track repeat requests.',
      payer: 'Ask one building to sponsor the first month.'
    };
    return {
      ...d,
      question: audience ? 'What price would you test with this audience?' : wording.question,
      challenge: gap
        ? `“${gap}” leaves this open. ${d.followUp}`
        : (source ? `You said “${quote}”. ` : '') + d.challenge,
      recommendation: gap
        ? alternatives[d.id] ||
          'Try a smaller, reversible pilot for one week before committing on ' + d.topic.toLowerCase() + '.'
        : audience
          ? 'Offer one paid sample to this audience. Ask for a $10 preorder.'
          : wording.recommendation
    };
  }

  function hasCustomAnswer(s, d) {
    return map(s).some(
      (p) => !p.retired && d.after.includes(p.id) && (p.answer?.own || hasCustomAnswer(s, p))
    );
  }
  const questions = (s) =>
    map(s)
      .filter(ready)
      .sort((a, b) => a.number - b.number)
      .map((d) => question(s, d));
  const filled = (reply) => reply?.accepted || !!reply?.text.trim();

  function begin(s) {
    s.round++;
    let n = Math.max(0, ...Object.values(s.numbers));
    for (const d of map(s).filter(ready)) s.numbers[d.id] ??= ++n;
  }
  function advance(s) {
    const previous = questions(s);
    for (const d of previous) {
      const reply = s.replies[d.id];
      const value = reply?.text.trim() || '';
      const accept = reply?.accepted || yes(value);
      if (!accept && (!value || vague(value))) s.gaps[d.id] = value;
      else {
        s.answers[d.id] = { text: accept ? d.recommendation : value, own: !accept };
        delete s.gaps[d.id];
      }
    }
    s.replies = {};
    begin(s);
    const added = questions(s).filter((q) => !previous.some((d) => d.id === q.id));
    const causes = map(s).filter(
      (d) => previous.some((p) => p.id === d.id) && added.some((q) => q.after.includes(d.id))
    );
    s.note = added.length
      ? `Your answer${causes.length === 1 ? '' : 's'} on ${list(causes.map((d) => d.topic.toLowerCase()))} opened ${added.length} new question${added.length === 1 ? '' : 's'}.`
      : 'Everything left depends on what is still open here.';
  }

  function reopen(s, ids) {
    for (const id of ids) delete s.answers[id];
    begin(s);
    const names = map(s)
      .filter((d) => ids.includes(d.id))
      .map((d) => d.topic.toLowerCase());
    s.note = names.length ? 'You reopened ' + list(names) + '.' : 'Your correction opened something new.';
  }

  function revise(s, id, value) {
    const previous = relatives(s, id);
    s.answers[id] = { text: value, own: true };
    const active = map(s).filter((d) => !d.retired);
    for (const key of Object.keys(s.answers)) if (!active.some((d) => d.id === key)) delete s.answers[key];
    if (active.some(ready)) for (const d of previous) delete s.answers[d.id];
  }

  function demo(id, round) {
    const s = session(
      find(id).draft ||
        'I want to run a weekend repair workshop at the library, where people bring broken things and we fix them together.',
      id
    );
    begin(s);
    while (s.round < round && questions(s).length) {
      for (const d of questions(s))
        s.replies[d.id] =
          d.id === 'supply'
            ? { text: 'My building has 40 flats. I can list about 12 tools myself.' }
            : { text: '', accepted: true };
      advance(s);
    }
    return s;
  }

  // Use the product's templates. The renderer copies them from web/plan.js.
  function plan(s) {
    const { text } = globalThis.percheViews.summary(s);
    return { open: 0, copied: [], result: '', prompts: globalThis.perchePrompts.prompts(text) };
  }

  function start(screen, state) {
    const v = {
      screen,
      state,
      copy: '',
      message: '',
      error: '',
      modal: '',
      edit: '',
      changed: '',
      old: '',
      replacement: 'idea',
      progress: 42
    };
    if (screen === 'manual') return v;
    if (screen === 'draft') {
      v.draft = [
        'checking',
        'download',
        'empty',
        'ready',
        'help',
        'invalid',
        'focus',
        'unsupported'
      ].includes(state)
        ? ''
        : state === 'limit'
          ? 'A'.repeat(4000)
          : find(
              { undo: 'idea', launch: 'letter', plan: 'plan', idea: 'idea', decision: 'decision' }[state] ||
                'letter'
            ).draft;
      if (state === 'undo') v.old = find('letter').draft;
      if (state === 'invalid') v.error = 'Describe your idea, plan or decision first.';
      if (state === 'cancelled') v.message = 'Download stopped. You can keep writing.';
      if (state === 'restored') v.message = 'Draft restored.';
      if (state === 'warning') v.message = 'The download paused. Check your connection before resuming.';
      if (state === 'persistent')
        v.message = 'Only this tab holds your work. Copy the draft before reloading.';
      if (state === 'with-action') v.message = 'The model couldn’t start. Close unused tabs to free memory.';
      if (['replace', 'help'].includes(state)) v.modal = state;
      if (state === 'consent' || state.endsWith(' details')) v.modal = 'model';
      v.status =
        {
          'checking details': 'checking',
          'ready details': 'ready',
          'progress details': 'downloading',
          'support details': 'unsupported',
          manual: 'unsupported',
          cancelled: 'download',
          consent: 'download',
          warning: 'download'
        }[state] ||
        ([
          'checking',
          'download',
          'downloading',
          'finishing',
          'failed',
          'unsupported',
          'unavailable',
          'insecure',
          'check failed'
        ].includes(state)
          ? state
          : 'ready');
      v.progress = state === 'finishing' ? 100 : state === 'failed' ? 64 : 42;
    }
    if (screen === 'interview') {
      v.expanded = state === 'map';
      v.s = demo(
        ['last', 'reopened'].includes(state) ? 'letter' : 'idea',
        state === 'last'
          ? 3
          : state === 'reopened'
            ? 99
            : ['default', 'map', 'original'].includes(state)
              ? 2
              : 1
      );
      const s = v.s;
      if (state === 'reopened') reopen(s, ['buyer', 'price', 'offer']);
      if (['partial', 'free', 'follow-up', 'rejected'].includes(state)) {
        s.replies.supply = { accepted: true, text: '' };
        if (state === 'free') s.replies.payer = { text: 'Free for everyone' };
        if (['rejected', 'follow-up'].includes(state))
          s.replies.problem = { text: state === 'rejected' ? 'no' : 'not sure' };
        advance(s);
      }
      if (
        [
          'thinking',
          'failed',
          'quota',
          'malformed',
          'stopped',
          'custom',
          'accepted',
          'limit',
          'discard'
        ].includes(state)
      )
        s.replies.supply = {
          accepted: state === 'accepted',
          text: state === 'limit' ? 'A'.repeat(2000) : 'Start with one small group this week.'
        };
      if (state === 'invalid') v.error = 'Answer at least one question first.';
    }
    if (screen === 'review') {
      const letter = ['changed', 'kept'].includes(state);
      const s = (v.s = demo(letter ? 'letter' : 'idea', 99));
      if (letter) revise(s, 'buyer', 'Secondary schools with design programmes.');
      if (state === 'changed') v.changed = 'buyer';
      if (state === 'kept') v.message = 'Related answers kept.';
      if (['new question', 'retired'].includes(state)) {
        const stop = s.answers.stop;
        revise(s, 'payer', 'Free for everyone');
        if (state === 'retired') {
          s.answers.funding = { text: 'Set a monthly spending cap before the pilot.', own: true };
          s.answers.stop = stop;
        }
      }
      if (state === 'simple') for (const a of Object.values(s.answers)) a.own = true;
      v.done = ['confirmed', 'copied', 'manual'].includes(state);
      if (['edit', 'invalid', 'unclear', 'limit', 'loading', 'error'].includes(state)) {
        v.edit = ['loading', 'error'].includes(state) ? 'payer' : 'supply';
        v.value =
          {
            limit: 'A'.repeat(2000),
            invalid: '',
            unclear: 'not sure',
            loading: 'Free for everyone',
            error: 'Free for everyone'
          }[state] ?? s.answers[v.edit].text;
        v.error =
          {
            invalid: 'Enter a revised answer.',
            unclear: 'Choose a specific answer before saving.',
            error: 'Couldn’t check related decisions. Try saving again or cancel.'
          }[state] || '';
      }
    }
    if (screen === 'contact') {
      const done = ['sending', 'failed', 'sent'].includes(state);
      return Object.assign(v, {
        status: ['sending', 'failed', 'sent', 'paused', 'off'].includes(state) ? state : '',
        invalid: { invalid: 'email', limit: 'summary' }[state] || '',
        email: done || state === 'limit' ? 'ada@example.com' : state === 'invalid' ? 'ada@example' : '',
        name: done ? 'Ada' : '',
        text: state === 'empty' ? '' : state === 'limit' ? 'A'.repeat(60001) : globalThis.percheViews.summary(demo('idea', 99)).text,
        website: '',
        address: 'hello@example.com',
        removed: state === 'removed'
      });
    }
    if (screen === 'plan') {
      v.s = demo('idea', 99);
      if (state === 'settled') for (const a of Object.values(v.s.answers)) a.own = true;
      v.done = true;
      v.plan = plan(v.s);
      if (state === 'next') Object.assign(v.plan, { open: 1, copied: [true], result: 'prompt' });
      if (state === 'last') Object.assign(v.plan, { open: 4, copied: [true, true, true, true] });
      if (state === 'copied all') v.plan.result = 'all';
      if (state === 'manual') v.plan.result = 'prompt manual';
      if (state === 'manual all') v.plan.result = 'all manual';
      if (['offer', 'blocked'].includes(state)) v.offer = 'open';
      if (state === 'paused') v.offer = state;
      v.blocked = state === 'blocked';
      v.contact = '../contact/default.html';
      return v;
    }
    if (state === 'discard') v.modal = 'discard';
    if (['copied', 'manual'].includes(state)) v.copy = state;
    return v;
  }
  return {
    find,
    list,
    map,
    questions,
    filled,
    vague,
    relatives,
    session,
    begin,
    advance,
    reopen,
    revise,
    plan,
    start
  };
})();
