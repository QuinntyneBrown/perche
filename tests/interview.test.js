import test from 'node:test';
import assert from 'node:assert/strict';
import { begin, frontier, respond, revise, applyPlan, confirm, context } from '../web/interview.js';

function decision(id, dependsOn = []) {
  return { id, title: id, question: 'What about ' + id + '?', recommendation: 'Try ' + id, dependsOn };
}
const audience = decision('audience');
const goal = decision('goal');
const price = decision('price', ['audience']);
const testPlan = decision('experiment', ['price', 'goal']);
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
    proposal({ ...audience, question: 'Choose again?' }, { ...price, question: 'What can they pay?' }));
  assert.equal(next.decisions.find(d => d.id === 'audience').answer, 'Try audience');
  assert.deepEqual(ids(next), ['price', 'goal']);
  assert.equal(frontier(next)[0].question, 'What can they pay?');
  assert.equal(next.round, 2);
  assert.deepEqual(ids(first), ['audience', 'goal']);
  const third = applyPlan(respond(next, { price: '$15', goal: 'yes' }), proposal());
  assert.deepEqual(ids(third), ['experiment']);
  assert.equal(third.decisions.find(d => d.id === 'price').answer, '$15');
});

test('vague replies invite clarification before unlocking dependent questions', () => {
  const turn = respond(initial(), { audience: 'It depends on the buyer', goal: 'No.' });
  const next = applyPlan(turn, { ...proposal({ ...audience, question: 'Which buyer first?' }), clarify: ['audience'] });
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
  assert.deepEqual(ids(next), ['price', 'goal']);
  assert.deepEqual(ids(state), ['audience', 'goal']);
});
