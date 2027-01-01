/* Runs the code people write against test cases, inside a worker, so a mistake or an endless loop cannot freeze the page. */
const runner = (() => {
  const JS = `onmessage = ({ data: { code, name, tests } }) => {
    const logs = []; console.log = (...a) => { if (logs.length < 50) logs.push(a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ')); };
    let fn; try { fn = new Function(code + '\\n;return typeof ' + name + ' === "function" ? ' + name + ' : null')(); } catch (e) { return postMessage({ error: String(e) }); }
    if (!fn) return postMessage({ error: 'Keep the function named ' + name + '.' });
    postMessage({ logs, results: tests.map(([args]) => { try { const v = fn(...structuredClone(args)); return { value: v === undefined ? null : JSON.parse(JSON.stringify(v)) }; } catch (e) { return { error: String(e) }; } }) });
  };`;
  const PY = `importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');
  const ready = loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/' });
  ready.then(() => postMessage({ ready: true }), e => postMessage({ failed: String(e) }));
  onmessage = async ({ data: { code, name, tests } }) => {
    const py = await ready; const logs = []; py.setStdout({ batched: s => { if (logs.length < 50) logs.push(s); } });
    const scope = py.globals.get('dict')(); scope.set('_code', code); scope.set('_name', name); scope.set('_tests', JSON.stringify(tests));
    try {
      const out = py.runPython(\`
import json, traceback
def _short():
    return traceback.format_exc().strip().splitlines()[-1]
def _go():
    env = {'__name__': '__main__'}
    try:
        exec(compile(_code, 'answer.py', 'exec'), env)
    except BaseException:
        return {'error': _short()}
    fn = env.get(_name)
    if not callable(fn):
        return {'error': 'Keep the function named ' + _name + '.'}
    results = []
    for args, _ in json.loads(_tests):
        try:
            results.append({'value': json.loads(json.dumps(fn(*args)))})
        except BaseException:
            results.append({'error': _short()})
    return {'results': results}
json.dumps(_go())\`, { globals: scope });
      postMessage({ ...JSON.parse(out), logs });
    } catch (e) { postMessage({ error: String(e).slice(0, 300) }); }
  };`;
  const start = src => new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
  let py = null, pyReady = null;
  const loadPython = () => pyReady ||= new Promise((ok, no) => {
    py = start(PY); const timer = setTimeout(() => stop('Python took too long to load. Check your connection and try again.'), 90000);
    const stop = m => { clearTimeout(timer); py?.terminate(); py = pyReady = null; no(new Error(m)); };
    py.onmessage = e => { if (e.data.ready) { clearTimeout(timer); ok(); } else if (e.data.failed) stop('Python could not be loaded. Check your connection and try again.'); };
    py.onerror = () => stop('Python could not be loaded. Check your connection and try again.');
  });
  const ask = (worker, job, ms, done) => new Promise(ok => {
    const timer = setTimeout(() => { worker.terminate(); done(true); ok({ error: 'Stopped after 5 seconds. Look for a loop that never ends.' }); }, ms);
    worker.onerror = e => { clearTimeout(timer); done(true); ok({ error: e.message || 'The code could not run.' }); };
    worker.onmessage = e => { clearTimeout(timer); done(false); ok(e.data); }; worker.postMessage(job);
  });
  return {
    async run(language, code, name, tests, onLoad) {
      const job = { code, name, tests };
      if (language === 'JavaScript') { const w = start(JS); return ask(w, job, 5000, () => w.terminate()); }
      onLoad?.(); await loadPython(); return ask(py, job, 5000, dead => { if (dead) { py?.terminate(); py = pyReady = null; } });
    },
  };
})();
