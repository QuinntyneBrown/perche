// The model proposes changes. The page owns the decision graph and accepted answers.
function requireValid(condition) {
  if (!condition) throw new Error('Invalid interview update');
}

function text(value, limit = 2000) {
  requireValid(typeof value === 'string' && value.trim() && value.length <= limit);
  return value.trim();
}

export function begin(idea) {
  return { idea: text(idea, 4000), decisions: [], round: 0, summary: '', confirmed: false };
}

export function frontier(state) {
  const settled = new Set(state.decisions.filter(d => d.answer).map(d => d.id));
  return state.decisions.filter(d => !d.answer && d.dependsOn.every(id => settled.has(id)));
}

function reply(item, input) {
  const value = text(input);
  if (/^yes[.!]*$/i.test(value)) return { ...item, answer: item.recommendation };
  if (/^(no|maybe|unsure|not sure|i don['’]?t know|skip|pass|idk)[.!?]*$/i.test(value)) {
    return { ...item, note: value };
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

export function revise(state, id, input) {
  requireValid(state.summary && !state.confirmed && state.decisions.some(d => d.id === id));
  const affected = new Set([id]);
  // A change to a prerequisite invalidates previous answers along that branch.
  for (let size = 0; size !== affected.size;) {
    size = affected.size;
    for (const d of state.decisions) {
      if (d.dependsOn.some(key => affected.has(key))) affected.add(d.id);
    }
  }
  const decisions = state.decisions.map(d => {
    if (!affected.has(d.id)) return d;
    const { answer, note, ...open } = d;
    return d.id === id ? reply(open, input) : open;
  });
  return { ...state, decisions, summary: '' };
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
    requireValid(graph.has(id) && !path.has(id));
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
  requireValid(clarify.every(id => turn.decisions.some(d => d.id === id && d.reply)));
  requireValid(retire.every(id => turn.decisions.some(d => d.id === id && !d.asked && !d.answer)));

  const graph = new Map();
  for (const { reply, ...item } of turn.decisions) {
    if (retire.includes(item.id)) continue;
    if (reply) {
      if (clarify.includes(item.id)) item.note = reply;
      else item.answer = reply;
    }
    if (item.answer) delete item.note;
    graph.set(item.id, item);
  }

  const proposed = new Set();
  for (const draft of plan.decisions) {
    const id = identifier(draft.id);
    requireValid(!proposed.has(id) && !retire.includes(id));
    proposed.add(id);
    const old = graph.get(id);
    if (old?.answer) continue;
    const item = {
      ...old, id, title: text(draft.title, 150), question: text(draft.question),
      recommendation: text(draft.recommendation), dependsOn: keys(draft.dependsOn)
    };
    // A reworded follow-up may keep its ID, but aliases must not reopen settled work.
    const duplicate = [...graph.values()].find(d => d.id !== id &&
      (same(d.title, item.title) || same(d.question, item.question)));
    if (duplicate?.answer && !old) continue;
    requireValid(!duplicate);
    graph.set(id, item);
  }
  validateGraph(graph);

  const state = { ...turn, decisions: [...graph.values()], summary: '' };
  const ready = frontier(state);
  if (ready.length) {
    for (const d of ready) d.asked = true;
    state.round++;
  } else {
    requireValid(state.decisions.length && state.decisions.every(d => d.answer));
    state.summary = text(plan.summary, 4000);
  }
  return state;
}

export function context(turn) {
  return JSON.stringify({ idea: turn.idea, decisions: turn.decisions });
}
