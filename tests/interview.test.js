// Acceptance Test
// Traces to: L2-005 through L2-011, L2-016, L2-023
// Description: Validate decision transactions before committing them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { begin, frontier, respond, revise, applyPlan, confirm, context } from '../web/interview.js';

function decision(id, dependsOn = []) {
  return { id, title: id, question: 'What about ' + id + '?', recommendation: 'Try ' + id, dependsOn };
}
const audience = decision('audience');
const goal = decision('goal');
const price = decision('price', ['audience']);
const testPlan = decision('experiment', ['goal', 'price']);
const proposal = (...decisions) => ({ decisions, clarify: [], retire: [], summary: '' });
const initial = () => applyPlan(begin('  My idea  '), proposal(testPlan, audience, price, goal));
const ids = state => frontier(state).map(item => item.id);

test('only the entire ready set appears, even when the plan arrives out of order', () => {
  const state = initial();
  assert.equal(state.idea, 'My idea');
  assert.deepEqual(ids(state), ['audience', 'goal']);
  assert.equal(state.round, 1);
  assert.throws(() => respond(state, { price: 'yes' }));
  assert.throws(() => respond(state, { audience: '  ' }));
  assert.throws(() => confirm(state));
});

test('yes accepts the exact recommendation, skipped decisions stay open and settled ones stay closed', () => {
  const first = initial();
  const next = applyPlan(respond(first, { audience: ' YES! ' }),
    proposal({ ...price, question: 'What can they pay?' }));
  assert.equal(next.decisions.find(d => d.id === 'audience').answer, 'Try audience');
  assert.deepEqual(ids(next), ['goal', 'price']);
  assert.equal(frontier(next)[1].question, 'What can they pay?');
  assert.equal(next.round, 2);
  assert.deepEqual(ids(first), ['audience', 'goal']);
  const third = applyPlan(respond(next, { price: '$15', goal: 'yes' }), proposal());
  assert.deepEqual(ids(third), ['experiment']);
  assert.equal(third.decisions.find(d => d.id === 'price').answer, '$15');
});

test('vague replies invite clarification before unlocking dependent questions', () => {
  const turn = respond(initial(), { audience: 'It depends on the buyer', goal: 'No.' });
  const next = applyPlan(turn, { ...proposal({ ...audience, question: 'Which buyer first?' }, { ...goal, recommendation: 'Measure deposits' }), clarify: ['audience'] });
  assert.deepEqual(ids(next), ['audience', 'goal']);
  assert.equal(frontier(next)[0].question, 'Which buyer first?');
  assert.match(context(next), /depends on the buyer/);
  assert.match(context(next), /No\./);
  assert.throws(() => applyPlan(respond(next, { audience: 'yes' }), { ...proposal(), clarify: ['audience'] }));
});

test('an irrelevant blocked branch can be retired but skipping a visible question never removes it', () => {
  const turn = respond(initial(), { audience: 'Free community group' });
  const next = applyPlan(turn, { ...proposal(decision('outreach', ['audience'])), retire: ['experiment', 'price'] });
  assert.deepEqual(ids(next), ['goal', 'outreach']);
  assert.throws(() => applyPlan(turn, { ...proposal(), retire: ['goal'] }));
});

test('a summary requires every decision and explicit confirmation, revisions reopen only descendants', () => {
  const second = applyPlan(respond(initial(), { audience: 'yes', goal: 'yes' }), proposal());
  const third = applyPlan(respond(second, { price: 'yes' }), proposal());
  const lastTurn = respond(third, { experiment: 'yes' });
  assert.throws(() => applyPlan(lastTurn, proposal()));
  const review = applyPlan(lastTurn, { ...proposal(), summary: 'Test demand first.' });
  assert.equal(review.confirmed, false);
  assert.equal(confirm(review).confirmed, true);
  const edit = revise(review, 'audience', 'Students');
  assert.equal(edit.summary, '');
  const changed = applyPlan(edit, proposal());
  assert.deepEqual(ids(changed), ['price']);
  assert.equal(changed.decisions.find(d => d.id === 'goal').answer, 'Try goal');
  assert.equal(changed.decisions.find(d => d.id === 'audience').answer, 'Students');
  assert.equal(review.summary, 'Test demand first.');
});

test('reject empty, malformed, duplicate or unresolvable graphs without mutating the last round', () => {
  assert.throws(() => begin(' '));
  const seed = begin('idea');
  for (const invalid of [
    {}, proposal(), proposal(price), proposal(audience, audience),
    proposal({ ...goal, recommendation: ' ' }), proposal(decision('a', ['b']), decision('b', ['a'])),
    proposal({ ...goal, dependsOn: 'audience' }), proposal({ ...goal, id: '__proto__' }),
    { ...proposal(), summary: 'Finished before asking anything.' }
  ]) assert.throws(() => applyPlan(seed, invalid));
  const state = initial();
  const turn = respond(state, { audience: 'yes' });
  const next = applyPlan(turn, { ...proposal({ ...audience, id: 'alias' }), summary: 'Too soon' });
  assert.equal(next.summary, '');
  assert.deepEqual(ids(next), ['goal', 'price']);
  assert.deepEqual(ids(state), ['audience', 'goal']);
});

// L2-005–010, L2-023. Preserve the evidence and order even for out-of-order plans.
test('carry numbered questions, answer sources, retired topics and checked pairs through review', () => {
  const start = initial();
  assert.deepEqual(frontier(start).map(d => d.number), [1, 2]);
  const next = applyPlan(respond(start, { audience: 'yes' }),
    { ...proposal(), retire: ['experiment'] });
  assert.deepEqual(frontier(next).map(d => d.number), [2, 3]);
  assert.equal(next.retired[0].title, 'experiment');
  const assumptions = [{ claim: 'Readers will pay', test: 'Ask for five preorders' }];
  const turn = respond(next, { goal: 'Demand', price: 'yes' });
  const review = applyPlan(turn, { ...proposal(), assumptions, summary: 'Test demand.' });
  assert.deepEqual(review.assumptions, assumptions);
  assert.deepEqual(review.decisions.map(d => d.source), ['Recommended', 'Recommended', 'In your words']);
  assert.throws(() => applyPlan(turn, { ...proposal(), summary: 'ok', assumptions: [{ claim: 'x' }] }));
});

// L2-008, L2-016
test('a rejected recommendation must change and a model cannot rewrite a settled decision', () => {
  const turn = respond(initial(), { audience: 'no', goal: 'yes' });
  assert.throws(() => applyPlan(turn, proposal(audience)));
  assert.throws(() => applyPlan(turn, proposal({ ...audience, recommendation: 'Ask schools' },
    { ...goal, recommendation: 'Rewrite' })));
  assert.throws(() => applyPlan(turn, proposal()));
  const next = applyPlan(turn, proposal({ ...audience, recommendation: 'Ask schools' }));
  assert.equal(frontier(next)[0].recommendation, 'Ask schools');
});
