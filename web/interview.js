// The model proposes changes. The page owns the decision graph and accepted answers.
export class InvalidUpdate extends Error {}

function requireValid(condition, message = 'Invalid interview update') {
  if (!condition) throw new InvalidUpdate(message);
}

function text(value, limit = 2000) {
  requireValid(typeof value === 'string' && value.trim() && value.length <= limit);
  return value.trim();
}

export function begin(idea) {
  return { idea: text(idea, 4000), decisions: [], retired: [], assumptions: [], round: 0, summary: '', confirmed: false };
}

export function frontier(state) {
  const settled = new Set(state.decisions.filter(d => d.answer).map(d => d.id));
  return state.decisions.filter(d => !d.answer && d.dependsOn.every(id => settled.has(id)))
    .sort((a, b) => (a.number ?? Infinity) - (b.number ?? Infinity));
}

function reply(item, input) {
  const value = text(input);
  if (/^yes[.!]*$/i.test(value)) return { ...item, answer: item.recommendation, source: 'Recommended' };
  if (/^(no|maybe|unsure|not sure( yet)?|(i )?(don['’]?t|do not) know( yet)?|skip|pass|idk|tbd|no idea|perhaps|dunno|(it )?depends|\?+)[.!?]*$/i.test(value)) {
    return { ...item, note: value, rejected: /^no[.!?]*$/i.test(value) };
  }
  return { ...item, reply: value };
}

export function respond(state, answers) {
  const ready = frontier(state);
  let count = 0;
  const decisions = state.decisions.map(d => {
    if (!ready.includes(d) || !Object.hasOwn(answers, d.id) || !answers[d.id]?.trim()) return d;
    count++;
    return reply(d, answers[d.id]);
  });
  requireValid(count > 0);
  return { ...state, decisions };
}

export function dependents(state, id) {
  const affected = new Set([id]);
  for (let size = 0; size !== affected.size;) {
    size = affected.size;
    for (const d of state.decisions) {
      if (d.dependsOn.some(key => affected.has(key))) affected.add(d.id);
    }
  }
  return state.decisions.filter(d => d.id !== id && affected.has(d.id) && d.answer);
}

export function reopen(state, id, includeSelf = true) {
  requireValid(!state.confirmed && state.decisions.some(d => d.id === id && d.answer));
  const affected = dependents(state, id);
  const decisions = state.decisions.map(d => {
    if (!(includeSelf && d.id === id) && !affected.includes(d)) return d;
    const { answer, source, note, ...open } = d;
    return { ...open, returning: true };
  });
  const topic = state.decisions.find(d => d.id === id).title;
  return { ...state, decisions, summary: '', assumptions: [],
    lead: 'You ' + (includeSelf ? 'reopened ' : 'changed ') + topic + '. Revisit the questions that depend on it.' };
}

export function revise(state, id, input, keep = false) {
  requireValid(state.summary && !state.confirmed && state.decisions.some(d => d.id === id));
  requireValid(!reply({}, input).note);
  const base = keep ? state : reopen(state, id, false);
  const decisions = base.decisions.map(d => d.id === id
    ? { ...d, answer: text(input), source: 'In your words' } : d);
  return { ...base, decisions, summary: '', correction: keep ? id : undefined };
}

export function confirm(state) {
  requireValid(state.summary && !state.decisions.some(d => !d.answer));
  return { ...state, confirmed: true };
}

function identifier(value) {
  requireValid(typeof value === 'string' && /^[a-z0-9][a-z0-9_-]{0,63}$/i.test(value));
  return value;
}

function keys(values) {
  requireValid(Array.isArray(values));
  return values.map(identifier);
}

function validateGraph(graph) {
  const seen = new Set();
  const path = new Set();
  function visit(id) {
    if (seen.has(id)) return;
    requireValid(graph.has(id) && !path.has(id), 'Use existing prerequisite IDs and remove dependency cycles.');
    path.add(id);
    graph.get(id).dependsOn.forEach(visit);
    path.delete(id);
    seen.add(id);
  }
  for (const key of graph.keys()) visit(key);
}

function same(a, b) {
  const normalize = s => s.toLowerCase().replace(/[^\p{Letter}\p{Number}]/gu, '');
  return normalize(a) === normalize(b);
}

export function applyPlan(turn, plan) {
  requireValid(Array.isArray(plan.decisions) && typeof plan.summary === 'string' && !turn.confirmed);
  const clarify = keys(plan.clarify);
  const retire = keys(plan.retire);
  requireValid(clarify.every(id => turn.decisions.some(d => d.id === id && d.reply)),
    'Only include IDs with a pending reply in clarify.');
  // Only an author's correction can make a previously settled branch obsolete.
  // Its descendants must be asked again against valid, updated prerequisites.
  const related = turn.correction ? dependents(turn, turn.correction) : [];
  const revisit = new Set();
  for (const id of retire) {
    const item = turn.decisions.find(d => d.id === id);
    requireValid(item && ((!item.asked && !item.answer) || related.includes(item)));
    if (item.answer) {
      for (const d of dependents(turn, id)) revisit.add(d.id);
    }
  }

  const retired = [...turn.retired, ...turn.decisions.filter(d => retire.includes(d.id))];
  const graph = new Map();
  for (const { reply, ...item } of turn.decisions) {
    if (retire.includes(item.id)) continue;
    if (revisit.has(item.id)) {
      delete item.answer;
      delete item.source;
    }
    if (reply) {
      if (clarify.includes(item.id)) item.note = reply;
      else {
        item.answer = reply;
        item.source = 'In your words';
      }
    }
    if (item.answer) delete item.note;
    graph.set(item.id, item);
  }

  const proposed = new Set();
  for (const draft of plan.decisions) {
    const id = identifier(draft.id);
    requireValid(!proposed.has(id) && !retired.some(d => d.id === id), 'Use unique IDs and omit retired decisions.');
    requireValid(!Object.hasOwn(draft, 'answer'), 'Never include answer fields. Return only new or changed open questions.');
    proposed.add(id);
    const old = graph.get(id);
    requireValid(!old?.answer, `Omit settled ID "${id}" from decisions. If nothing changed, return decisions: [].`);
    const item = {
      ...old, id, challenge: draft.challenge === undefined ? '' : text(draft.challenge),
      title: text(draft.title, 150), question: text(draft.question),
      recommendation: text(draft.recommendation), dependsOn: keys(draft.dependsOn)
    };
    // A reworded follow-up may keep its ID, but aliases must not reopen settled work.
    const duplicate = [...graph.values()].find(d => d.id !== id &&
      (same(d.title, item.title) || same(d.question, item.question)));
    if (duplicate?.answer && !old) continue;
    requireValid(!duplicate, 'Use distinct titles and questions. Reuse the original ID for a follow-up.');
    graph.set(id, item);
  }
  for (const prior of turn.decisions) {
    if (prior.rejected && !prior.answer) {
      const updated = graph.get(prior.id);
      requireValid(updated && !same(prior.recommendation, updated.recommendation),
        `Offer a different recommendation for rejected ID "${prior.id}".`);
      delete updated.rejected;
    }
    if (clarify.includes(prior.id)) requireValid(proposed.has(prior.id));
  }
  validateGraph(graph);

  const { correction, ...base } = turn;
  const state = { ...base, retired, assumptions: [], decisions: [...graph.values()], summary: '' };
  const ready = frontier(state);
  if (ready.length) {
    let number = Math.max(0, ...state.decisions.concat(retired).map(d => d.number || 0));
    for (const d of ready) {
      d.returning = Boolean(d.asked);
      d.number ??= ++number;
      d.asked = true;
    }
    state.lead = plan.lead ? text(plan.lead) : '';
    state.round++;
  } else {
    requireValid(state.decisions.length && state.decisions.every(d => d.answer));
    requireValid(plan.summary.trim(), 'All choices are settled. Return decisions: [] and a nonempty summary.');
    state.summary = text(plan.summary, 4000);
    const assumptions = plan.assumptions === undefined ? [] : plan.assumptions;
    requireValid(Array.isArray(assumptions));
    state.assumptions = assumptions.map(a => ({ claim: text(a.claim), test: text(a.test) }));
  }
  return state;
}

export function context(turn) {
  // Keep page metadata and the full proposal shape out of the model's examples.
  const decisions = turn.decisions.map(({ id, title, dependsOn, question, recommendation, answer, reply, note, rejected, asked }) =>
    answer ? { id, title, question, dependsOn, answer } : { id, title, dependsOn, question, recommendation, reply, note, rejected, asked });
  return JSON.stringify({ idea: turn.idea, correction: turn.correction, decisions, retired: turn.retired.map(d => d.id) });
}
