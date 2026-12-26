// Run from the repository root. No build or web server is needed to browse.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import './assets/examples.js';
import './assets/interview.js';
import './assets/views.js';
import * as prompts from '../../web/plan.js';

globalThis.perchePrompts = prompts;
const I = globalThis.percheInterview,
  UI = globalThis.percheViews;
const url = (path) => new URL(path, import.meta.url);
const manifest = JSON.parse(readFileSync(url('manifest.json'), 'utf8'));
const check = process.argv.includes('--check');
function emit(path, html) {
  html = html.replace(/[ \t]+$/gm, '');
  if (check) {
    if (readFileSync(url(path), 'utf8').replaceAll('\r\n', '\n') !== html) throw Error('Regenerate ' + path);
  } else {
    mkdirSync(new URL('.', url(path)), { recursive: true });
    writeFileSync(url(path), html);
  }
}

// Browsers block cross-file CSS masks under file://. Inline just the two
// silhouettes here, keeping the repository artwork as the only source.
const mask = (name) =>
  'url("data:image/svg+xml;base64,' +
  Buffer.from(readFileSync(url('../assets/' + name + '-light.svg'), 'utf8').replaceAll('\r\n', '\n')).toString('base64') +
  '")';
emit(
  'assets/masks.css',
  ':root {\n  --mark: ' + mask('mark') + ';\n  --word: ' + mask('wordmark') + ';\n}\n'
);

// Pages opened from disk cannot load modules. Copy the product's prompt
// templates into a classic script so both show the same text.
emit(
  'assets/prompts.js',
  '// Generated from web/plan.js by render.mjs. Do not edit.\nglobalThis.perchePrompts = (() => {\n' +
    readFileSync(url('../../web/plan.js'), 'utf8').replaceAll('\r\n', '\n').replace(/^export /gm, '') +
    'return { prompts, everything };\n})();\n'
);

const stages = ['draft', 'interview', 'review', 'plan', 'contact'];
const names = { plan: 'Build plan' };
const files = manifest.screens.flatMap((screen) =>
  screen.states.map((state) => {
    const mapped = screen.design?.[state] || state;
    const [stage, design] = mapped.includes('/')
      ? mapped.split('/')
      : [screen.opens_from || screen.id, mapped];
    return { screen, state, stage, design, path: `${screen.kind}s/${screen.id}/${state}.html` };
  })
);
const label = (str) => names[str] || str[0].toUpperCase() + str.slice(1);
const pretty = (str) => label(str).replaceAll('-', ' ');
const extra = [
  'idea',
  'plan',
  'decision',
  'launch',
  'warning',
  'persistent',
  'with-action',
  'loading',
  'error'
];
const manual = files.find((f) => f.stage === 'manual');
function head(title, meta = '', base = '') {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · perché</title>
${meta}
<link rel="stylesheet" href="${base}assets/tokens.css">
<link rel="stylesheet" href="${base}assets/ui.css">
<link rel="stylesheet" href="${base}assets/mock.css">
</head>
<body class="pc" data-mode="light">
<a class="skip-link" href="#main">Skip to content</a>`;
}
function end(base = '') {
  return `${(base ? ['examples', 'prompts', 'interview', 'views', 'mock'] : ['mock']).map((name) => `<script src="${base}assets/${name}.js"></script>`).join('\n')}
</body>
</html>
`;
}
function snapshot(file) {
  const { screen, state, design, stage } = file;
  const v = I.start(stage, design);
  const title = stage === 'manual' ? 'Design manual' : label(stage) + ' · ' + pretty(design);
  const siblings = files.filter((f) => f.stage === stage);
  const links = siblings.map(
    (f) => `<a href="../../${f.path}"${f === file ? ' aria-current="page"' : ''}>${pretty(f.design)}</a>`
  );
  const meta = `<meta name="mock:screen" content="${screen.id}">
<meta name="mock:kind" content="${screen.kind}">
<meta name="mock:state" content="${state}">
<meta name="mock:requirements" content="${screen.requirements.join(' ')}">
<meta name="description" content="${title} in the perché offline walkthrough.">`;
  const note = ['starting', 'thinking', 'downloading', 'finishing', 'checking', 'loading', 'sending'].includes(design)
    ? 'Paused for inspection. Choose another state to advance.'
    : 'Scripted interview · Use fictional text';
  return `${head(title, meta, '../../')}
<nav class="mock-bar" aria-label="Mock navigation">
 <a href="../../index.html">${UI.icon('arrow')}Gallery</a>
 <details><summary>${title}</summary><div class="paper siblings">${links.join('\n')}</div></details>
 <span class="mock-note">${note}</span>
</nav>
<div id="surface" class="${stage === 'manual' ? 'guide' : 'app'}" data-screen="${stage}" data-state="${design}">
${UI.render(v)}
</div>
${end('../../')}`;
}
const groups = [
  [
    ['Composer', 'checking', 'empty', 'filled', 'focus', 'invalid', 'limit'],
    ['Help and examples', 'help', 'replace', 'undo', 'restored'],
    ['Model details', 'checking details', 'consent', 'progress details', 'ready details', 'support details'],
    ['Setup', 'download', 'downloading', 'finishing', 'cancelled', 'failed', 'ready'],
    ['Support and copy', 'unsupported', 'unavailable', 'insecure', 'check failed', 'copied', 'manual']
  ],
  [
    ['First turn', 'starting', 'start error', 'first'],
    ['Current round', 'default', 'focus', 'accepted', 'custom', 'limit', 'invalid'],
    ['Map and branches', 'map', 'original', 'partial', 'follow-up', 'rejected', 'free', 'reopened', 'last'],
    ['Turn feedback', 'thinking', 'stopped', 'failed', 'malformed', 'quota'],
    ['Start over', 'discard']
  ],
  [
    ['Shared understanding', 'review', 'simple', 'retired'],
    ['Correction', 'edit', 'invalid', 'unclear', 'limit', 'changed', 'kept', 'new question'],
    ['Confirmed summary', 'confirmed', 'copied', 'manual'],
    ['Start over', 'discard']
  ],
  [
    ['One stage at a time', 'default', 'next', 'last', 'settled'],
    ['Copying', 'copied all', 'manual', 'manual all'],
    ['Offer of help', 'offer', 'paused', 'blocked']
  ],
  [
    ['Form', 'default', 'empty', 'removed', 'invalid', 'limit'],
    ['Sending', 'sending', 'failed', 'sent'],
    ['Closed', 'paused', 'off']
  ]
];
function gallery() {
  const linked = new Set();
  function link(f, name) {
    linked.add(f.path);
    return `<li><a href="${f.path}">${name || pretty(f.design)}</a></li>`;
  }
  const cards = stages.map((stage, i) => {
    const find = (state) => files.find((f) => f.stage === stage && f.design === state);
    const preview = find(['download', 'default', 'review', 'default', 'default'][i]);
    const description = [
      'Write a proposal and set up local AI.',
      'Test assumptions in dependency order.',
      'Correct, confirm and copy the result.',
      'Copy prompts for an AI coding tool.',
      'Check and send a request for help.'
    ][i];
    return `<article class="paper stage" id="${stage}">
     <a class="preview" href="${preview.path}" aria-label="Open ${label(stage)}">
      <iframe src="${preview.path}?chrome=0" title="${label(stage)} preview" aria-hidden="true" tabindex="-1" inert></iframe>
     </a>
     <div class="stage-body">
     <div class="row apart"><h2>${label(stage)}</h2><span class="eyebrow">${groups[i].reduce((n, g) => n + g.length - 1, 0)} states</span></div>
     <p>${description}</p>
     ${groups[i].map(([heading, ...states]) => `<h3 class="eyebrow">${heading}</h3><ul class="state-list">${states.map((s) => link(find(s))).join('\n')}</ul>`).join('\n')}
     </div>
    </article>`;
  });
  const others = files.filter((f) => !linked.has(f.path) && f !== manual);
  if (linked.size !== groups.flat().reduce((n, g) => n + g.length - 1, 0) || others.some((f) => !extra.includes(f.design)))
    throw Error('Check the design state inventory');
  return `${head('Interview gallery')}
<div class="gallery">
 <header class="row apart">${UI.art('logo', '../assets/')}<div class="row"><a href="${manual.path}">Design manual</a>${UI.theme}</div></header>
 <main id="main">
  <div class="heading">
   <div><h1>Interview <em>gallery</em></h1>
   <p>Walk through a private interview or open any of the ${linked.size} design states. Setup and responses are simulated. Use fictional text.</p></div>
   <a class="cta" href="pages/draft/setup.html">Try the interview ${UI.icon('arrow')}</a>
  </div>
  <div class="stages">${cards.join('\n')}</div>
  <section class="extra"><h2>More examples</h2>
   <ul class="state-list">${others.map((f) => link(f, { warning: 'Paused download', persistent: 'Tab reminder', 'with-action': 'Retry start', loading: 'Checking a correction', error: 'Correction failed', launch: 'Newsletter', idea: 'Tool loans', decision: 'Salary decision', plan: 'Team plan' }[f.design])).join('\n')}</ul>
  </section>
 </main>
</div>
${end()}`;
}
for (const file of files) emit(file.path, snapshot(file));
emit('index.html', gallery());
console.log(files.length + ' snapshots and gallery ' + (check ? 'verified' : 'written'));
