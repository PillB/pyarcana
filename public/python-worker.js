/*
 * The course's Python runtime, off the page's main thread (src/lib/python-runner.ts drives it).
 *
 * Pyodide used to run on the main thread, so `while True: pass` froze the whole tab: no click,
 * scroll or Stop could reach it (live test 2026-12-25, A1). In a worker, a run that never ends
 * is ended by terminating the worker, which the page can always do.
 *
 * Messages in:  {type:'init', indexURL, integrity}  {type:'run', id, code, packages}
 * Messages out: {type:'ready'} {type:'load-error', message}
 *               {type:'status', id, stage:'packages'|'started'}
 *               {type:'line', id, stream:'stdout'|'stderr', text}  {type:'done', id, error?}
 *
 * Integrity: the page used to load pyodide.js with Subresource Integrity. importScripts takes no
 * integrity, so the worker first fetches the same URL with fetch's `integrity` option, which
 * rejects on a mismatch, and only then imports it; the browser serves the import from the copy
 * that fetch just verified when its cache allows (trade-off stated in the PR: the check and the
 * import are two requests).
 */
let pyodide = null
let currentId = null

function post(message) {
  self.postMessage(message)
}

async function init(message) {
  try {
    const url = `${message.indexURL}pyodide.js`
    const checked = await fetch(url, { integrity: message.integrity, mode: 'cors', credentials: 'omit' })
    if (!checked.ok) throw new Error(`pyodide.js answered HTTP ${checked.status}`)
    importScripts(url)
    pyodide = await self.loadPyodide({ indexURL: message.indexURL })
    pyodide.setStdout({ batched: (text) => post({ type: 'line', id: currentId, stream: 'stdout', text }) })
    pyodide.setStderr({ batched: (text) => post({ type: 'line', id: currentId, stream: 'stderr', text }) })
    post({ type: 'ready' })
  } catch (err) {
    post({ type: 'load-error', message: String((err && err.message) || err) })
  }
}

async function run(message) {
  currentId = message.id
  try {
    if (message.packages && message.packages.length > 0) {
      post({ type: 'status', id: message.id, stage: 'packages' })
      await pyodide.loadPackage(message.packages)
    }
    post({ type: 'status', id: message.id, stage: 'started' })
    await pyodide.runPythonAsync(message.code)
    post({ type: 'done', id: message.id })
  } catch (err) {
    post({ type: 'done', id: message.id, error: String((err && err.message) || err) })
  }
}

self.onmessage = (event) => {
  const message = event.data || {}
  if (message.type === 'init') init(message)
  else if (message.type === 'run') run(message)
}
