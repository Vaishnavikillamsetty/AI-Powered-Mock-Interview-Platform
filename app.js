const main = document.getElementById('main');
const KEY = 'interview-pal-rounds', AI = typeof APPS_SCRIPT_WEB_APP_URL === 'string' && /^https:\/\/script\.google\.com\//.test(APPS_SCRIPT_WEB_APP_URL);
if (AI) document.getElementById('aiNote').textContent = ', except what you send for AI feedback';
const ROUNDS = {
  technical: { name: 'Technical', about: 'Pick the right answer, then read why.', data: TECHNICAL, art: '<path d="M30 26L10 46l20 20M70 26l20 20-20 20M56 18L44 74"/>' },
  behavioural: { name: 'Behavioural', about: 'Write your story and check it against STAR.', data: BEHAVIOURAL, art: '<path d="M12 18h50v34H34L20 64V52h-8zM72 36h16v32h-8v10L68 68H46"/>' },
  design: { name: 'System design', about: 'Explain your design and see what you missed.', data: DESIGN, art: '<path d="M36 12h28v20H36zM8 58h28v20H8zM64 58h28v20H64zM50 32v14M22 58V46h56v12"/>' },
  coding: { name: 'Coding', about: 'Write a function and run it against real tests.', data: { JavaScript: CODING, Python: CODING }, art: '<path d="M10 16h80v58H10zM10 30h80M22 44l10 8-10 8M42 62h20"/>' },
};
const LEVELS = ['easy', 'medium', 'hard', 'mixed'];
let session = null, ticker = 0;

/* ---------- small helpers ---------- */
const h = (tag, props, ...kids) => { const e = document.createElement(tag); for (const k in props || {}) { const v = props[k]; if (k === 'on') for (const n in v) e.addEventListener(n, v[n]); else if (k === 'html') e.innerHTML = v; else if (k in e && k !== 'list' && k !== 'form') e[k] = v; else e.setAttribute(k, v); } e.append(...kids.flat().filter(x => x != null && x !== false)); return e; };
// Turns `code` in backticks into <code>. Everything else stays plain text.
const rich = text => String(text).split('`').map((t, i) => i % 2 ? h('code', null, t) : t);
const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const past = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.filter(x => x && typeof x.score === 'number') : []; } catch { return []; } };
const store = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); return true; } catch { return false; } };
const draw = (title, ...nodes) => { clearInterval(ticker); stopSpeech(); main.replaceChildren(...nodes); document.title = title ? `${title} · Interview Pal` : 'Interview Pal: practise before the real one'; scrollTo(0, 0); };
const canSpeak = 'speechSynthesis' in window;
function stopSpeech() { if (canSpeak) speechSynthesis.cancel(); }
function say(text) { stopSpeech(); const u = new SpeechSynthesisUtterance(text.replace(/`/g, '')); u.lang = 'en'; u.onstart = () => pal.talk(60000); u.onend = u.onerror = () => pal.talk(0); speechSynthesis.speak(u); }

async function ai(fields) {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 30000);
  try { const r = await fetch(APPS_SCRIPT_WEB_APP_URL, { method: 'POST', body: new URLSearchParams(fields), signal: stop.signal }); if (!r.ok) throw new Error(); const d = await r.json(); if (!d || d.error) throw new Error(); return d; } finally { clearTimeout(timer); }
}

/* ---------- pages ---------- */
function home() {
  const sample = shuffle([...Object.values(BEHAVIOURAL).flat().map(q => q[1]), ...Object.values(DESIGN).flat().map(q => q[1])]), bubble = h('p', { className: 'bubble' }, sample[0]);
  const scene = h('div', { className: 'scene' }, bubble); pal.mount(scene);
  draw('', h('section', { className: 'hero' }, h('div', { className: 'pitch' }, h('h1', null, 'Practise before the real one.'), h('p', null, 'Sit across from Pal, answer out loud or in writing, and find out what you still need to learn.'), h('a', { className: 'btn', href: '#rounds', on: { click: e => { e.preventDefault(); document.getElementById('rounds').scrollIntoView(); } } }, 'Choose a round')), scene),
    h('section', { className: 'rounds', id: 'rounds' }, h('h2', null, 'Which round is next?'), h('div', { className: 'cards' }, Object.entries(ROUNDS).map(([id, r]) => h('a', { className: 'card ' + id, href: '#' + id }, h('span', { className: 'art', html: `<svg viewBox="0 0 100 90" aria-hidden="true">${r.art}</svg>` }), h('strong', null, r.name), h('span', null, r.about))))));
  pal.talk(1800); let i = 0; if (!matchMedia('(prefers-reduced-motion: reduce)').matches) ticker = setInterval(() => { if (document.hidden) return; bubble.textContent = sample[++i % sample.length]; bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop'); pal.talk(1800); }, 5000);
}
function setup(id) {
  const r = ROUNDS[id], topics = Object.keys(r.data); let topic = topics[0], level = 'easy';
  const choice = (name, items, now, set) => h('div', { className: 'choices', role: 'radiogroup', 'aria-label': name }, items.map(x => { const input = h('input', { type: 'radio', name, value: x, checked: x === now, on: { change: () => { set(x); count(); } } }); return h('label', null, input, h('span', null, x[0].toUpperCase() + x.slice(1))); }));
  const note = h('p', { className: 'note' }), count = () => { const n = pick(id, topic, level).length; note.textContent = `${n} questions${id === 'technical' ? '' : ', take your time'}.${id === 'coding' && topic === 'Python' ? ' Python loads the first time you run code, which can take a few seconds.' : ''}`; };
  const fresh = AI && id === 'technical' ? h('label', { className: 'check' }, h('input', { type: 'checkbox', id: 'fresh' }), ' Ask AI for new questions') : null;
  draw(r.name, h('section', { className: 'setup' }, h('a', { href: '#home' }, 'Back to all rounds'), h('h1', null, r.name + ' round'), h('p', null, r.about), h('h2', null, id === 'coding' ? 'Language' : 'Topic'), choice('topic', topics, topic, x => { topic = x; }), h('h2', null, 'Level'), choice('level', LEVELS, level, x => { level = x; }), fresh, note, h('button', { className: 'btn', on: { click: () => begin(id, topic, level, !!fresh?.querySelector('input').checked) } }, 'Start the round'))); count();
}
const pick = (id, topic, level) => { const all = ROUNDS[id].data[topic]; return level === 'mixed' ? LEVELS.slice(0, 3).flatMap(l => shuffle(all.filter(q => q[0] === l)).slice(0, id === 'technical' ? 2 : 1)) : shuffle(all.filter(q => q[0] === level)); };
function begin(id, topic, level, fresh) { session = { id, topic, level, fresh, list: pick(id, topic, level), at: 0, log: [], asked: [], t0: Date.now() }; location.hash === '#play' ? play() : location.hash = '#play'; }

async function play() {
  if (!session) { location.replace('#home'); return; }
  const s = session; if (s.at >= s.list.length) return finish();
  let q = s.list[s.at], fromAI = false, notice = '';
  if (s.fresh) {
    draw('Thinking', h('section', { className: 'loading' }, h('div', { className: 'dots', role: 'status' }, 'Pal is thinking of a question'))); 
    try {
      const d = await ai({ type: 'generateQuestion', language: s.topic, difficulty: s.level === 'mixed' ? q[0] : s.level, excludeQuestions: JSON.stringify(s.asked) });
      const o = d.options, c = d.correctAnswerIndex; if (typeof d.question !== 'string' || !Array.isArray(o) || o.length !== 4 || o.some(x => typeof x !== 'string') || !(c >= 0 && c < 4)) throw new Error();
      s.asked.push(d.question); q = [q[0], d.question, [o[c], ...o.filter((_, i) => i !== c)], '']; fromAI = true;
    } catch { notice = 'AI is not answering, so this is a built-in question.'; }
    if (session !== s || location.hash !== '#play') return;
  }
  const started = Date.now(), text = s.id === 'coding' ? q[3] : q[1], time = h('span', { className: 'time', 'aria-hidden': 'true' }, '0:00');
  const bubble = h('div', { className: 'bubble' }, h('p', { id: 'question', tabIndex: -1 }, rich(text))), desk = h('div', { className: 'scene small' }, bubble); pal.mount(desk);
  if (canSpeak) bubble.append(h('button', { className: 'link', type: 'button', on: { click: () => say(text) } }, 'Read it aloud'));
  const area = h('div', { className: 'answer' });
  draw(`Question ${s.at + 1}`, h('section', { className: 'play' }, h('div', { className: 'bar' }, h('span', null, `${s.topic}, question ${s.at + 1} of ${s.list.length}`), time, h('button', { className: 'link', type: 'button', on: { click: () => { if (s.log.length) finish(); else location.hash = '#home'; } } }, 'End the round')), h('div', { className: 'track' }, h('i', { style: `width:${s.at / s.list.length * 100}%` })), desk, area));
  if (notice) area.append(h('p', { className: 'note' }, notice)); pal.talk(Math.min(4000, text.length * 35));
  ticker = setInterval(() => { time.textContent = clock((Date.now() - started) / 1000); }, 1000);
  const done = score => { s.log.push({ q: text, score, secs: Math.round((Date.now() - started) / 1000) }); clearInterval(ticker); };
  const next = () => h('button', { className: 'btn', on: { click: () => { s.at++; play(); } } }, s.at + 1 < s.list.length ? 'Next question' : 'See how it went');
  ({ technical: options, behavioural: written, design: written, coding })[s.id](s, q, area, done, next, fromAI);
  document.getElementById('question').focus({ preventScroll: true });
}

function options(s, q, area, done, next, fromAI) {
  const items = shuffle(q[2].map((t, i) => [t, i === 0])); let over = false;
  const list = h('div', { className: 'options' }, items.map(([t, right], i) => h('button', { type: 'button', on: { click: e => choose(e.currentTarget, t, right) } }, h('b', null, String(i + 1)), h('span', null, rich(t)))));
  area.append(list);
  const key = e => { if (!area.isConnected) return removeEventListener('keydown', key); const n = +e.key; if (!over && n >= 1 && n <= 4 && !e.ctrlKey && !e.metaKey && !e.altKey) list.children[n - 1].click(); }; addEventListener('keydown', key);
  function choose(button, text, right) {
    if (over) return; over = true; [...list.children].forEach((b, i) => { b.disabled = true; if (items[i][1]) { b.classList.add('right'); b.append(h('em', null, 'Correct answer')); } }); if (!right) { button.classList.add('wrong'); button.append(h('em', null, 'Your answer')); }
    pal.react(right); done(right ? 1 : 0); const why = h('p', null, rich(q[3] || (right ? 'That is right.' : 'Not this time.'))), go = next();
    area.append(h('div', { className: 'result', role: 'status' }, h('strong', null, right ? 'Right.' : 'Not quite.'), why), go); go.focus({ preventScroll: true }); go.scrollIntoView({ block: 'nearest' });
    if (fromAI) ai({ type: 'evaluateAnswer', question: q[1], options: JSON.stringify(q[2]), correctAnswerIndex: 0, userAnswerIndex: q[2].indexOf(text), language: s.topic, difficulty: q[0] }).then(d => { if (d.feedbackText) why.textContent = d.feedbackText; }).catch(() => {});
  }
}

function written(s, q, area, done, next) {
  const box = h('textarea', { id: 'text', rows: 10, maxLength: 6000, placeholder: s.id === 'design' ? 'Start with who uses it and what it must do…' : 'Start with where and when it happened…' }), err = h('p', { className: 'error', role: 'alert' });
  const submit = h('button', { className: 'btn', on: { click: check } }, 'Check my answer');
  area.append(h('label', { htmlFor: 'text' }, 'Your answer'), box, err, submit);
  function check() {
    const text = box.value.trim(), words = text ? text.split(/\s+/).length : 0; if (words < 15) { err.textContent = 'Write at least a few sentences first.'; box.focus(); return; }
    err.textContent = ''; submit.remove(); box.readOnly = true;
    const points = s.id === 'design' ? q[2].map(p => [p, '']) : STAR, tips = [];
    if (s.id === 'behavioural') {
      const i = (text.match(/\b(I|my|me)\b/gi) || []).length, we = (text.match(/\b(we|our|us)\b/gi) || []).length;
      tips.push(words < 80 ? `${words} words. Aim for 120 to 250, about two minutes of speaking.` : words > 300 ? `${words} words. Try to cut it to 250, about two minutes of speaking.` : `${words} words, a good length for speaking.`);
      if (we > i) tips.push(`You wrote “we” or “our” ${we} times and “I” or “my” ${i} times. Say what you did yourself.`); if (!/\d/.test(text)) tips.push('There is no number in your answer. A count, a date or a percentage makes the result easier to believe.');
    } else tips.push(`${words} words.`, 'In a real interview, also say what you would leave out and why.');
    const boxes = points.map(([a, b], i) => h('label', { className: 'check' }, h('input', { type: 'checkbox', value: i }), h('span', null, h('b', null, a), b ? ' ' + b : ''))), go = h('button', { className: 'btn', on: { click: () => { const n = boxes.filter(b => b.firstChild.checked).length; pal.react(n > points.length / 2); done(n / points.length); s.at++; play(); } } }, 'Save and go on');
    const panel = h('div', { className: 'result' }, h('strong', null, s.id === 'design' ? 'Which of these did you cover?' : 'Check your story'), h('p', null, 'Tick only what is really in your answer. This is your own mark.'), ...boxes, h('ul', null, tips.map(t => h('li', null, t))));
    area.append(panel, go); panel.scrollIntoView({ block: 'nearest' });
    if (AI) { const b = h('button', { className: 'btn line', type: 'button', on: { click: async () => { b.disabled = true; b.textContent = 'Reading your answer'; try { const d = await ai({ type: 'reviewText', question: q[1], answer: text, round: s.id }); b.replaceWith(h('div', { className: 'result' }, h('strong', null, 'AI feedback'), h('p', null, String(d.feedbackText)))); } catch { b.disabled = false; b.textContent = 'AI did not answer. Try again'; } } } }, 'Ask AI for feedback'); go.before(b); }
  }
}

function coding(s, q, area, done, next) {
  const [, name, args, , tests] = q, js = s.topic === 'JavaScript';
  const box = h('textarea', { id: 'code', rows: 12, spellcheck: false, className: 'code', value: js ? `function ${name}(${args.join(', ')}) {\n  \n}` : `def ${name}(${args.join(', ')}):\n    pass` }), out = h('div', { className: 'tests', role: 'status' }), show = v => JSON.stringify(v) ?? 'nothing';
  box.addEventListener('keydown', e => { if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); box.setRangeText(js ? '  ' : '    ', box.selectionStart, box.selectionEnd, 'end'); } });
  const run = h('button', { className: 'btn', on: { click: go } }, 'Run the tests'), skip = h('button', { className: 'btn line', on: { click: () => { done(best); s.at++; play(); } } }, 'Skip this one'); let best = 0;
  area.append(h('p', { className: 'example' }, 'Example: ', h('code', null, `${name}(${tests[0][0].map(show).join(', ')})`), ' gives ', h('code', null, show(tests[0][1]))), h('label', { htmlFor: 'code' }, 'Your code'), box, h('div', { className: 'row' }, run, skip), out);
  async function go() {
    run.disabled = true; run.textContent = 'Running'; let r; try { r = await runner.run(s.topic, box.value, name, tests, () => { run.textContent = 'Loading Python'; }); } catch (e) { r = { error: e.message }; }
    if (!area.isConnected) return; run.disabled = false; run.textContent = 'Run the tests';
    if (r.error) { out.replaceChildren(h('p', { className: 'error' }, r.error)); pal.react(false); return; }
    const rows = tests.map(([a, want], i) => { const got = r.results[i], ok = !got.error && show(got.value) === show(want); return [ok, h('li', { className: ok ? 'ok' : 'bad' }, h('b', null, ok ? 'Pass' : 'Fail'), h('span', null, h('code', null, `${name}(${a.map(show).join(', ')})`), ok ? '' : got.error ? ` stopped: ${got.error}` : [` gave ${show(got.value)}, expected ${show(want)}`]))]; });
    const good = rows.filter(x => x[0]).length; best = Math.max(best, good / tests.length); pal.react(good === tests.length);
    out.replaceChildren(h('strong', null, `${good} of ${tests.length} tests pass`), h('ul', null, rows.map(x => x[1])), r.logs?.length ? h('pre', null, r.logs.join('\n')) : '');
    if (good === tests.length && skip.isConnected) { done(1); run.remove(); box.readOnly = true; const n = next(); skip.replaceWith(n); n.focus(); } 
  }
}

function finish() {
  const s = session; if (!s) return; session = null; const score = Math.round(s.log.reduce((a, x) => a + x.score, 0) / s.log.length * 100), secs = s.log.reduce((a, x) => a + x.secs, 0);
  const all = past(); all.unshift({ round: s.id, topic: s.topic, level: s.level, score, n: s.log.length, when: Date.now() }); const saved = store(all.slice(0, 50));
  const scene = h('div', { className: 'scene small' }, h('div', { className: 'bubble' }, h('p', null, score >= 80 ? 'Strong round. Try a harder level next.' : score >= 50 ? 'A good base. Read the ones you missed once more.' : 'Everyone starts here. Go through the answers and try again.'))); pal.mount(scene);
  draw('Your result', h('section', { className: 'play' }, h('div', { className: 'bar' }, h('span', null, `${ROUNDS[s.id].name}: ${s.topic}, ${s.level}`)), scene, h('div', { className: 'answer' }, h('h1', { className: 'score', tabIndex: -1 }, score + '%'), h('p', null, `${s.log.length} answered in ${clock(secs)}.${saved ? '' : ' This browser does not allow saving, so the result will not be kept.'}`), h('ul', { className: 'log' }, s.log.map(x => h('li', null, h('i', { className: 'meter', style: `--v:${x.score * 100}%` }), h('span', null, rich(x.q)), h('b', null, Math.round(x.score * 100) + '%')))), h('div', { className: 'row' }, h('button', { className: 'btn', on: { click: () => begin(s.id, s.topic, s.level, s.fresh) } }, 'Do this round again'), h('a', { className: 'btn line', href: '#home' }, 'Choose another')))));
  if (location.hash === '#play') history.replaceState(null, '', '#result'); pal.talk(2500); pal.react(score >= 50);
}
function historyPage() {
  const all = past(), clear = h('button', { className: 'btn line', on: { click: () => { if (confirm('Delete all past rounds from this browser?')) { store([]); historyPage(); } } } }, 'Delete all');
  draw('Past rounds', h('section', { className: 'setup' }, h('h1', null, 'Past rounds'), all.length ? [h('ul', { className: 'log' }, all.map(x => h('li', null, h('i', { className: 'meter', style: `--v:${Math.max(0, Math.min(100, x.score))}%` }), h('span', null, `${ROUNDS[x.round]?.name || 'Round'}: ${x.topic}, ${x.level}`, h('small', null, new Date(x.when).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }))), h('b', null, x.score + '%')))), clear] : [h('p', null, 'You have not finished a round yet.'), h('a', { className: 'btn', href: '#home' }, 'Choose a round')]));
}
function route() { const id = location.hash.slice(1); if (id === 'result') return; if (id !== 'play') session = null; ROUNDS[id] ? setup(id) : id === 'play' ? play() : id === 'history' ? historyPage() : home(); main.focus({ preventScroll: true }); }
addEventListener('hashchange', route); if (location.hash === '#result') history.replaceState(null, '', '#home'); route();
