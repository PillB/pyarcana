/**
 * Retry a failed JavaScript chunk load before giving up, and never reload into the browser's
 * offline page.
 *
 * Why not webpack-retry-chunk-load-plugin (used until 25 Dec 2026): it retries with a cache-busting
 * query (`chunk.js?cb=…`), but the Next.js App Router wraps the chunk-URL function with
 * `encodeURIPath` (next/dist/client/app-webpack.js), so the `?` reaches the server as `%3F`, part
 * of the file name. Every retry was a 404 and every failure ended in its last-resort reload; when
 * the learner was offline, that reload replaced the course with the browser's offline page.
 *
 * This runtime retries the same URL (a dropped connection is not cached, so the same URL works)
 * with a growing delay, and while `navigator.onLine` is false it waits for the `online` event
 * instead of spending retries. Only after the retries fail while online does it reload, which is
 * the fix for version skew (an old page asking for a chunk a newer deploy renamed).
 */

export interface ChunkRetryOptions {
  maxRetries: number
  baseDelayMs: number
  /** The runtime global to wrap; only tests change it. */
  ensureChunk?: string
}

/** JavaScript appended to the webpack runtime. */
export function chunkRetryRuntime({ maxRetries, baseDelayMs, ensureChunk = '__webpack_require__.e' }: ChunkRetryOptions): string {
  return `
(function () {
  if (typeof ${ensureChunk} !== 'function') return;
  var load = ${ensureChunk};
  function offline() { return typeof navigator !== 'undefined' && navigator.onLine === false; }
  function whenOnline() {
    if (!offline()) return Promise.resolve();
    return new Promise(function (resolve) { window.addEventListener('online', function () { resolve(); }, { once: true }); });
  }
  function delay(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }
  function attempt(chunkId, failures, error) {
    if (failures > ${maxRetries}) {
      if (!offline() && typeof window !== 'undefined' && window.location) window.location.reload();
      throw error;
    }
    return whenOnline()
      .then(function () { return delay(${baseDelayMs} * failures); })
      .then(function () { return load(chunkId); })
      .catch(function (next) { return attempt(chunkId, failures + 1, next); });
  }
  ${ensureChunk} = function (chunkId) {
    return load(chunkId).catch(function (error) { return attempt(chunkId, 1, error); });
  };
})();
`
}

// Typed structurally: Next bundles its own webpack, so importing webpack's types here would pin a
// second copy.
interface CompilerLike {
  hooks: {
    thisCompilation: {
      tap(name: string, fn: (compilation: {
        mainTemplate: { hooks: { localVars: { tap(opts: { name: string; stage: number }, fn: (source: string) => string): void } } }
      }) => void): void
    }
  }
}

export class ChunkRetryPlugin {
  private readonly options: ChunkRetryOptions

  constructor(options: Partial<ChunkRetryOptions> = {}) {
    this.options = { maxRetries: options.maxRetries ?? 3, baseDelayMs: options.baseDelayMs ?? 500 }
  }

  apply(compiler: CompilerLike) {
    compiler.hooks.thisCompilation.tap('ChunkRetryPlugin', (compilation) => {
      compilation.mainTemplate.hooks.localVars.tap({ name: 'ChunkRetryPlugin', stage: 1 }, (source) =>
        source + chunkRetryRuntime(this.options)
      )
    })
  }
}
