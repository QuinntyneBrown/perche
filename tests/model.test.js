import test from 'node:test';
import assert from 'node:assert/strict';
import { applyPlan, begin, respond } from '../web/interview.js';
import { availability, interview } from '../web/model.js';

const valid = JSON.stringify({
  decisions: [{ id: 'risk', title: 'Risk', question: 'What could fail?', recommendation: 'Run a trial.', dependsOn: [] }],
  clarify: [], retire: [], summary: ''
});

test('checking support does not create a model or transfer the draft', async () => {
  assert.equal(await availability(undefined), 'unsupported');
  for (const value of ['downloading', 'downloadable', 'available', 'unavailable']) {
    const status = await availability({
      create() { throw Error('premature setup'); },
      async availability(options) {
        assert.deepEqual(options.expectedOutputs, [{ type: 'text', languages: ['en'] }]);
        return value;
      }
    });
    assert.equal(status, value);
  }
  assert.equal(await availability({ create() {}, availability() { throw Error(); } }), 'error');
});

test('the local session reports download progress, receives decision context and releases resources', async () => {
  const events = [];
  const controller = new AbortController();
  const model = {
    async create(options) {
      assert.match(options.initialPrompts[0].content, /prerequisites/);
      assert.equal(options.signal, controller.signal);
      options.monitor({ addEventListener(type, notify) {
        assert.equal(type, 'downloadprogress');
        notify({ loaded: 0.41 });
      } });
      return {
        async prompt(input, { responseConstraint, signal }) {
          assert.equal(signal, controller.signal);
          assert.equal(responseConstraint.properties.decisions.type, 'array');
          assert.ok(JSON.parse(input).idea.includes('private draft'));
          return valid;
        },
        destroy() { events.push('closed'); }
      };
    }
  };
  const result = await interview(begin('private draft'), {
    signal: controller.signal, progress: n => events.push(n), generating: () => events.push('generating')
  }, model);
  assert.equal(result.decisions[0].id, 'risk');
  assert.deepEqual(events, [41, 'generating', 'closed']);
});

test('invalid local output gets one repair attempt, without changing the draft', async () => {
  for (const repaired of [true, false]) {
    let calls = 0;
    let closed = false;
    const model = { async create() {
      return {
        async prompt() { calls++; return calls === 2 && repaired ? valid : '{}'; },
        destroy() { closed = true; }
      };
    } };
    const draft = begin('trial');
    const pending = interview(draft, {}, model);
    if (repaired) assert.equal((await pending).round, 1);
    else await assert.rejects(pending, /usable/);
    assert.equal(calls, 2);
    assert.equal(closed, true);
    assert.deepEqual(draft, begin('trial'));
  }
});

test('abort and device errors propagate without hidden retries', async () => {
  let prompts = 0;
  let destroyed = false;
  const model = { async create() {
    return {
      async prompt() { prompts++; throw new Error('Device error'); },
      destroy() { destroyed = true; }
    };
  } };
  await assert.rejects(interview(begin('trial'), {}, model), /Device error/);
  assert.equal(prompts, 1);
  assert.equal(destroyed, true);
  await assert.rejects(interview(begin('trial'), { signal: AbortSignal.abort() }, model), /abort/i);
  assert.equal(prompts, 1);
});

test('a full-tree echo cannot answer pending questions or overwrite an accepted recommendation', async () => {
  const initial = JSON.parse(valid);
  const [risk] = initial.decisions;
  const cost = { ...risk, id: 'cost', title: 'Cost', question: 'What budget?', dependsOn: ['risk'] };
  initial.decisions.push(cost);
  const turn = respond(applyPlan(begin('tool lending'), initial), { risk: 'yes' });
  const prompts = [];
  const model = { async create({ initialPrompts }) {
    assert.match(initialPrompts[0].content, /Settled IDs: \["risk"\]/);
    return {
      async prompt(input, { responseConstraint }) {
        prompts.push(input);
        assert.equal(responseConstraint.properties.decisions.items.additionalProperties, false);
        if (prompts.length === 2) assert.equal(responseConstraint.properties.decisions.maxItems, 0);
        if (prompts.length === 1) return JSON.stringify({
          ...initial, decisions: [{ ...risk, answer: risk.recommendation }, { ...cost, answer: 'Invented' }]
        });
        return JSON.stringify({ ...initial, decisions: [] });
      },
      destroy() {}
    };
  } };
  const state = await interview(turn, {}, model);
  assert.match(prompts[1], /Never include answer fields/);
  assert.equal(state.decisions[0].answer, risk.recommendation);
  assert.equal(state.decisions[1].answer, undefined);
  assert.equal(state.decisions[1].number, 2);
});

test('repair excludes every answered ID but still allows clarification of a custom reply', async () => {
  const initial = JSON.parse(valid);
  const [risk] = initial.decisions;
  const cost = { ...risk, id: 'cost', title: 'Cost', question: 'What budget?' };
  initial.decisions.push(cost);
  const turn = respond(applyPlan(begin('tool lending'), initial), { risk: 'yes', cost: 'A little' });
  let attempts = 0;
  const model = { async create() {
    return {
      async prompt(input, { responseConstraint }) {
        if (++attempts === 1) return JSON.stringify(initial);
        assert.match(input, /Exclude ALL these IDs from decisions: \["risk","cost"\]/);
        assert.equal(responseConstraint.properties.decisions.maxItems, undefined);
        return JSON.stringify({ ...initial, decisions: [{ ...cost, question: 'How many dollars?' }], clarify: ['cost'] });
      },
      destroy() {}
    };
  } };
  const state = await interview(turn, {}, model);
  assert.equal(state.decisions[1].note, 'A little');
  assert.equal(state.decisions[1].question, 'How many dollars?');
});

test('a repair after the last acceptance requires a nonempty review summary', async () => {
  const plan = JSON.parse(valid);
  const turn = respond(applyPlan(begin('tool lending'), plan), { risk: 'yes' });
  let attempts = 0;
  const model = { async create() {
    return {
      async prompt(input, { responseConstraint }) {
        if (++attempts === 1) return valid;
        assert.match(input, /All decisions are settled/);
        assert.equal(responseConstraint.properties.summary.minLength, 1);
        return JSON.stringify({ ...plan, decisions: [], summary: 'Run a trial.' });
      },
      destroy() {}
    };
  } };
  const state = await interview(turn, {}, model);
  assert.equal(state.summary, 'Run a trial.');
  assert.equal(state.confirmed, false);
});
