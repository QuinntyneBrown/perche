import { dependents, frontier } from './interview.js';

// Translate the committed graph to presentation data. Keep unsent fields
// separate from the copy passed to the local model.
export function present(state, replies) {
  const byId = new Map(state.decisions.map(d => [d.id, d]));
  const rows = state.decisions.map(d => ({
    ...d, topic: d.title,
    answer: d.answer && { text: d.answer, own: d.source === 'In your words' },
    waiting: d.dependsOn.map(id => byId.get(id)).filter(parent => !parent.answer).map(parent => parent.title)
  }));
  const ready = frontier(state);
  const questions = ready.map(d => ({ ...d, topic: d.title }));
  const affected = Object.create(null);
  for (const d of rows) {
    affected[d.id] = d.answer ? dependents(state, d.id).map(item => ({ topic: item.title })) : [];
  }
  for (const d of state.retired) rows.push({ id: d.id, topic: d.title, retired: true, waiting: [] });
  return {
    draft: state.original ?? state.idea, round: state.round, rows, questions, affected, replies,
    gaps: Object.fromEntries(ready.filter(d => d.returning).map(d => [d.id, true])),
    note: state.lead || 'Answer in any order. Leave a question blank to revisit it.',
    line: state.summary || 'This change opens a new question. Review the remaining answers after that round.',
    claims: state.assumptions
  };
}
